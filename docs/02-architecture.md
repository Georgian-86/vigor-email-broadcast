# Vigor Outreach — Technical Architecture

Implements [`01-PRD.md`](./01-PRD.md). Decisions here are binding for all phase plans unless this doc is updated.

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 15 (App Router) + TypeScript (strict)** on **Vercel** | One codebase for UI, API routes and the sending engine; Node runtime for `googleapis`. |
| UI | Tailwind CSS + shadcn/ui, TanStack Table, react-hook-form + zod | Fast to build internal tooling; accessible primitives. |
| DB / Auth / Files | **Supabase**: Postgres 15, Auth (Google provider), Storage, `pg_cron` + `pg_net` | Managed, RLS for per-rep isolation, cron without a server. |
| DB access | `pg` (node-postgres) via `DATABASE_URL`; `withUser()` sets `role authenticated` + JWT claims per transaction so **RLS is enforced like PostgREST**; supabase-js only for Auth session + Storage. SQL migrations in `supabase/migrations` | Real transactions for `SKIP LOCKED`; testable against plain Postgres. |
| Gmail | `googleapis` (Gmail v1) with a **service account + domain-wide delegation** | Admin onboards once; no per-rep OAuth tokens to expire. |
| MIME | `nodemailer/lib/mail-composer` → base64url `raw` | Correct multipart/alternative + attachments + custom headers. |
| Sheets | `papaparse` (CSV), `exceljs` (XLSX). Legacy `.xls` rejected with "save as .xlsx or .csv" | npm `xlsx` 0.18.x has unpatched CVEs. |
| Validation | `zod`, `disposable-email-domains`, Node `dns/promises.resolveMx` | |
| Time | `date-fns` + `date-fns-tz` | Sending windows in campaign timezone. |
| Tests | **Vitest** (unit + integration against local Supabase), **Playwright** (e2e smoke) | |
| CI | GitHub Actions: typecheck, lint, vitest, `supabase db lint` | |

## 2. System overview

```
 Rep / Admin browser
        │  (Google sign-in, @company domain only)
        ▼
 ┌──────────────────────────── Vercel: Next.js ─────────────────────────────┐
 │ UI pages ── Server Actions ──► lib/* (template, import, pacing, mime)    │
 │ /api/engine/tick   (every 1 min)  ── claim due msgs ─► Gmail send/draft  │
 │ /api/engine/sync   (every 10 min) ── replies, bounces, circuit breaker   │
 │ /u/[token]         (public)       ── one-click unsubscribe (RFC 8058)    │
 └───────────┬───────────────────────────────────────────────┬──────────────┘
             │ supabase-js (service role, server only)        │ googleapis (DWD JWT, subject = rep)
             ▼                                                ▼
 ┌──────── Supabase ────────┐                        ┌── Google Workspace ──┐
 │ Postgres + RLS           │  pg_cron ─► pg_net ───►│ rep mailboxes (Gmail)│
 │ Storage (attachments)    │  POST /api/engine/*    └──────────────────────┘
 │ Auth (Google)            │  with CRON_SECRET
 └──────────────────────────┘
```

**Why pg_cron → HTTP instead of Vercel Cron:** per-minute cadence on any Vercel plan, schedule lives with the data, and Supabase can be inspected/paused with SQL (`cron.unschedule`).

## 3. Data model (Postgres)

All tables have `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`. Emails are stored lower-cased and trimmed.

| Table | Key columns | Notes |
|---|---|---|
| `profiles` | `id = auth.users.id`, `email`, `full_name`, `role ('rep'\|'admin')` | Created on first sign-in by trigger. |
| `mailboxes` | `email unique`, `owner_id → profiles`, `status ('warming'\|'active'\|'paused')`, `warmup_started_on date`, `max_daily int check ≤ 100`, `min_gap_s int default 90`, `max_gap_s int default 300`, `next_send_at timestamptz`, `paused_reason text` | Only addresses here may be impersonated. |
| `contacts` | `email unique`, `first_name`, `last_name`, `company`, `domain`, `custom jsonb`, `status ('new'\|'contacted'\|'replied'\|'bounced'\|'unsubscribed')`, `last_contacted_at`, `last_contacted_by → profiles` | **Team-wide registry** = dedupe source. |
| `suppressions` | `kind ('email'\|'domain')`, `value`, `reason ('unsubscribe'\|'bounce'\|'complaint'\|'manual'\|'client'\|'competitor')`, `created_by`; `unique(kind, value)` | Checked at import *and* again right before every send. |
| `templates` | `owner_id`, `name`, `subject`, `body_text`, `body_html null` | |
| `campaigns` | `owner_id`, `mailbox_id`, `name`, `mode ('draft'\|'send')`, `status ('draft'\|'scheduled'\|'running'\|'paused'\|'completed'\|'cancelled')`, `timezone`, `window_start time`, `window_end time`, `send_days int[]` (ISO 1–7), `start_at timestamptz` | |
| `campaign_steps` | `campaign_id`, `step_no 0..3`, `template_id`, `delay_days int` | step 0 = first touch. |
| `attachments` | `campaign_id`, `storage_path`, `filename`, `mime`, `size_bytes` | Bucket `attachments` (private). |
| `campaign_contacts` | `campaign_id`, `contact_id`, `vars jsonb`, `status ('active'\|'replied'\|'bounced'\|'unsubscribed'\|'completed'\|'skipped')`, `gmail_thread_id`, `unique(campaign_id, contact_id)` | |
| `messages` | `campaign_contact_id`, `step_no`, `mailbox_id`, `due_at`, `status ('queued'\|'sending'\|'sent'\|'drafted'\|'failed'\|'cancelled'\|'unknown')`, `gmail_message_id`, `gmail_thread_id`, `rfc822_message_id`, `subject`, `sent_at`, `error`, `claimed_at` | One row per (contact, step). |
| `events` | `type`, `actor_id null`, `entity`, `entity_id`, `payload jsonb` | Audit log (R14) + metrics source. Insert-only. |

**Key SQL functions (security definer, service role only):**
- `claim_next_message(p_mailbox uuid) returns messages` — `UPDATE messages SET status='sending', claimed_at=now() WHERE id = (SELECT id FROM messages WHERE mailbox_id=p_mailbox AND status='queued' AND due_at<=now() ORDER BY due_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`.
- `sent_today(p_mailbox uuid, p_tz text) returns int`, `domain_sent_today(p_tz text) returns int`.

**RLS:** reps read/write their own `templates`, `campaigns`, children; read-only on `contacts` (needed for dedupe display) and own `mailboxes`; admins everything. Engine routes use the service role and never run in the browser.

## 4. Sending engine

### Tick (every minute)
For each mailbox with `status != 'paused'`:
1. Skip if `now < next_send_at`.
2. Skip if outside the campaign window/day (checked per claimed message's campaign; if outside, release it back to `queued` with `due_at` = next window start).
3. Skip if `sent_today ≥ dailyCap(mailbox, today)` or `domain_sent_today ≥ DOMAIN_DAILY_CAP (500)`.
4. `claim_next_message` → **re-check suppression** → render → build MIME → Gmail `messages.send` (mode `send`) or `drafts.create` (mode `draft`).
5. Persist `sent`/`drafted` + Gmail ids, write `events`, set `contacts.last_contacted_*`, set `mailboxes.next_send_at = now + uniform(min_gap_s, max_gap_s)`; enqueue the next step's message with `due_at = sent_at + delay_days`.

At most **one message per mailbox per tick**, so pacing is bounded by both the gap and the 1-minute tick.

**Delivery semantics: at-most-once.** A row left in `sending` for > 10 min (crash mid-send) is moved to `unknown` and surfaced to the admin — never auto-retried, because a duplicate cold email is worse than a missed one. Transient Gmail errors *before* the API call is made (render, suppression) → `failed` with reason; HTTP 429/5xx from Gmail → back to `queued`, `due_at += 5 min`, max 3 attempts.

### Sync (every 10 minutes)
Per mailbox:
- **Replies:** `messages.list q="in:inbox -from:me newer_than:2d"` → for each threadId that matches an active `campaign_contacts.gmail_thread_id`, fetch metadata; if not auto-generated (`Auto-Submitted` ≠ `no`, `X-Autoreply`, `Precedence: auto_reply|bulk`, subject "Out of Office"/"Automatic reply") → mark `replied`, cancel queued steps, `contacts.status='replied'`.
- **Bounces:** `q="from:mailer-daemon newer_than:2d"` → read `X-Failed-Recipients` (fallback: parse body) → mark `bounced`, add suppression `bounce`, cancel queued steps, feed circuit breaker.
- **Circuit breaker:** trip if ≥ 3 hard bounces in last 50 sends **or** bounce rate > 3 % over 7 days with ≥ 30 sends → `mailboxes.status='paused'`, `paused_reason`, `events` row, admin notified.

### Daily cap & warm-up
```
RAMP = [20, 40, 70, 100]            # per week since warmup_started_on
dailyCap = min(max_daily, RAMP[min(weeks, 3)])  # status 'active' skips the ramp
```

## 5. Deliverability ("spam reducer") — layers

| Layer | Control | Where |
|---|---|---|
| **Authentication** | SPF includes `_spf.google.com`; DKIM 2048-bit enabled in Admin console; DMARC `p=none` → `quarantine` after 30 clean days, `rua` reporting. | DNS — see §7 checklist. |
| **Identity** | Real person, real mailbox, real signature, sent via Gmail itself (Google's IPs, aligned DKIM). | DWD sending. |
| **Volume** | Warm-up ramp, ≤ 100/rep/day, ≤ 500/domain/day, weekday business-hours window. | Engine §4. |
| **Pattern** | One-at-a-time, 90–300 s random gaps; spintax so no two bodies are byte-identical. | Engine + template engine. |
| **List hygiene** | Syntax, MX, role, disposable checks; team dedupe; suppression re-checked at send time. | Import + engine. |
| **Content** | Plain-text-first (multipart with minimal HTML), ≤ 2 links, no shorteners, no images, no tracking pixels, lint for spam phrases; attachment warning on first touch. | Template lint. |
| **Consent** | `List-Unsubscribe: <mailto:…>, <https://…/u/TOKEN>` + `List-Unsubscribe-Post: List-Unsubscribe=One-Click`; plain-text opt-out line; postal address. | MIME builder + `/u/[token]`. |
| **Feedback loop** | Bounce & reply detection; circuit breaker; Postmaster Tools spam rate (P1). | Sync job. |

Unsubscribe token = `base64url(email) + "." + HMAC_SHA256(UNSUBSCRIBE_SECRET, email)` truncated to 32 hex chars — stateless, unforgeable.

## 6. Security

- **Service-account key is the crown jewel** (DWD can act as any user for the granted scopes). Grant **only** `https://www.googleapis.com/auth/gmail.compose` and `https://www.googleapis.com/auth/gmail.readonly`. Key lives only in Vercel env `GOOGLE_SA_KEY_B64` (server-side), never in Supabase or the repo. App refuses any `subject` not in `mailboxes`. Rotate every 90 days. *Hardening (P1):* replace the key with Vercel OIDC → GCP Workload Identity Federation.
- Engine routes require `Authorization: Bearer ${CRON_SECRET}`; constant-time compare.
- Supabase service-role key server-only; browser uses anon key + RLS.
- Sign-in restricted to `ALLOWED_DOMAIN` by checking the Google `hd` claim in the auth callback (and Workspace OAuth consent screen set to *Internal*).
- Uploads: size/type limits enforced server-side; sheets parsed server-side; attachments in a private bucket, read with the service role only during send.

## 7. Deployment & one-time setup

**Environments:** `local` (Supabase CLI + `next dev`), `preview` (Vercel preview + Supabase branch, **sending disabled**: `SENDING_ENABLED=false` makes the engine log instead of call Gmail), `production`.

**Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_SA_KEY_B64`, `ALLOWED_DOMAIN`, `CRON_SECRET`, `UNSUBSCRIBE_SECRET`, `APP_BASE_URL`, `COMPANY_POSTAL_ADDRESS`, `SENDING_ENABLED`, `DOMAIN_DAILY_CAP=500`.

**Google Workspace admin checklist (blocking, PRD Q1/Q2):**
1. GCP project → enable Gmail API → create service account → create JSON key.
2. Admin console → Security → API controls → Domain-wide delegation → add the SA client ID with the two scopes above.
3. Admin console → Apps → Gmail → Authenticate email → generate **2048-bit DKIM**, publish TXT, *Start authentication*.
4. DNS: `v=spf1 include:_spf.google.com ~all` (merge with any existing SPF — one record only).
5. DNS: `_dmarc` → `v=DMARC1; p=none; rua=mailto:dmarc@<domain>; adkim=s; aspf=s` → move to `p=quarantine` after 30 days of clean reports.
6. Register the domain in **Google Postmaster Tools**.
7. OAuth consent screen (for Supabase Google sign-in) → *Internal*.
8. Verify with a send to mail-tester.com and Gmail "Show original" → SPF/DKIM/DMARC all `PASS`.

**Release:** push to `main` → Vercel production deploy; migrations applied with `supabase db push` in CI after tests pass; `pg_cron` jobs created by migration, pointing at `APP_BASE_URL` stored in Supabase Vault.

## 8. Code layout

```
src/
  app/                       # routes (UI + api)
    (app)/campaigns/…  (app)/contacts/…  (app)/templates/…  (app)/admin/…
    api/engine/tick/route.ts   api/engine/sync/route.ts
    u/[token]/route.ts         auth/callback/route.ts
  lib/
    template/   render.ts spintax.ts lint.ts
    import/     parse.ts normalize.ts classify.ts mx.ts
    gmail/      client.ts mime.ts
    engine/     pacing.ts tick.ts sync.ts breaker.ts
    unsubscribe/ token.ts
    db/         server.ts browser.ts types.ts
    audit.ts
supabase/migrations/*.sql
tests/ (mirrors src/lib) · e2e/
```

## 9. How we build it with Claude Code (Opus as advisor)

| Role | Model | Used for |
|---|---|---|
| **Advisor / architect** (`.claude/agents/architect-advisor.md`) | Opus | Phase plans, schema & engine design, any decision that changes this doc, debugging stuck problems. |
| **Reviewer** (`.claude/agents/code-reviewer.md`) | Opus | Review after each task and whole-branch review before merge — focus on deliverability, idempotency, security. |
| **Implementer** (main session / subagents) | Sonnet | Executing plan tasks with TDD. |
| **Mechanical** (`.claude/agents/mechanical.md`) | Haiku | Scaffolding, renames, boilerplate UI, type regeneration. |

Recommended main-session setting: `/model opusplan` (Opus while planning, Sonnet while executing). **Graphify** keeps token use down: after code exists, run `/graphify .` once; the project `CLAUDE.md` makes every session query the graph before reading files, and `graphify update .` refreshes it after changes (AST-only, no API cost).
