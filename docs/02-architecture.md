# Vigor Outreach — Technical Architecture

Implements [`01-PRD.md`](./01-PRD.md). Decisions here are binding for all phase plans unless this doc is updated.

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 15 (App Router) + TypeScript (strict)** on **Vercel** | One codebase for UI, API routes and the sending engine; Node runtime for `googleapis`. |
| UI | Tailwind CSS + shadcn/ui, TanStack Table, react-hook-form + zod | Fast to build internal tooling; accessible primitives. |
| DB / Auth / Files | **Supabase**: Postgres 15, Auth (Google provider), Storage, `pg_cron` + `pg_net` | Managed, RLS for per-rep isolation, cron without a server. |
| DB access | `pg` (node-postgres) via `DATABASE_URL`; `withUser()` sets `role authenticated` + JWT claims per transaction so **RLS is enforced like PostgREST**; supabase-js only for Auth session + Storage. SQL migrations in `supabase/migrations` | Real transactions for `SKIP LOCKED`; testable against plain Postgres. |
| Gmail | `googleapis` (Gmail v1) with a **service account + domain-wide delegation**, or per-user OAuth `gmail.send` + `gmail.compose` + `gmail.readonly` | DWD: admin onboards once; no per-rep tokens to expire. OAuth: interim path until DWD is granted; a rep connects their own mailbox with one click (send, Gmail drafts, and inbox read for reply/bounce sync). |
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
| `mailboxes` | `email unique`, `owner_id → profiles`, `status ('warming'\|'active'\|'paused')`, `warmup_started_on date`, `max_daily int check ≤ 100`, `min_gap_s int default 90`, `max_gap_s int default 300`, `next_send_at timestamptz`, `paused_reason text`, `auth_mode ('dwd'\|'oauth') default 'dwd'`, `oauth_status ('connected'\|'needs_reconnect') null`, `oauth_error text null` (OAuth error code only), `oauth_connected_at timestamptz`, `last_synced_at`, `sync_error` (code only), `sync_lease_until`, `breaker_reset_at` (0009) | Only addresses here may send. Connecting OAuth never creates a row; an admin registers it first. |
| `private.mailbox_oauth_tokens` | `mailbox_id pk → mailboxes on delete cascade`, `google_sub`, `refresh_token_enc` (AES-256-GCM envelope), `scopes text[]`, `connected_by → profiles`, `connected_at`, `updated_at` | Schema `private`; RLS on with zero policies; reached only through `withService` in `src/lib/gmail/oauth-store.ts`. Never exposed to `anon`/`authenticated` or the Data API. |
| `contacts` | `email unique`, `first_name`, `last_name`, `company`, `domain`, `custom jsonb`, `status ('new'\|'contacted'\|'replied'\|'bounced'\|'unsubscribed')`, `last_contacted_at`, `last_contacted_by → profiles` | **Team-wide registry** = dedupe source. |
| `suppressions` | `kind ('email'\|'domain')`, `value`, `reason ('unsubscribe'\|'bounce'\|'complaint'\|'manual'\|'client'\|'competitor')`, `created_by`; `unique(kind, value)` | Checked at import *and* again right before every send. |
| `templates` | `owner_id`, `name`, `subject`, `body_text`, `body_html null` | |
| `campaigns` | `owner_id`, `mailbox_id`, `name`, `mode ('draft'\|'send')`, `status ('draft'\|'scheduled'\|'running'\|'paused'\|'completed'\|'cancelled')`, `timezone`, `window_start time`, `window_end time`, `send_days int[]` (ISO 1–7), `start_at timestamptz` | |
| `campaign_steps` | `campaign_id`, `step_no 0..3`, `template_id`, `delay_days int` | step 0 = first touch. |
| `attachments` | `campaign_id`, `storage_path unique` (`<campaign_id>/<uuid>`), `filename`, `mime`, `size_bytes` | Private Storage bucket `attachments` (10 MB, PDF/PNG/JPEG/DOCX; 0011). ≤ 3 files and ≤ 10 MB per campaign. Rows only change while the campaign is a draft, and only through the app: reps can read but not write them (0012), with check constraints on path shape, size and type. A campaign can never return to `draft` (trigger, 0012). |
| `campaign_contacts` | `campaign_id`, `contact_id`, `vars jsonb`, `status ('active'\|'replied'\|'bounced'\|'unsubscribed'\|'completed'\|'skipped')`, `gmail_thread_id`, `unique(campaign_id, contact_id)` | |
| `messages` | `campaign_contact_id`, `step_no`, `mailbox_id`, `due_at`, `status ('queued'\|'sending'\|'sent'\|'drafted'\|'failed'\|'cancelled'\|'unknown')`, `gmail_message_id`, `gmail_thread_id`, `rfc822_message_id`, `subject`, `sent_at`, `error`, `claimed_at` | One row per (contact, step). |
| `events` | `type`, `actor_id null`, `entity`, `entity_id`, `payload jsonb` | Audit log (R14) + metrics source. Insert-only. |
| `sync_processed` | `(mailbox_id, gmail_message_id) pk`, `kind`, `processed_at` | Sync idempotency (0009): an inbound Gmail message is acted on once. Service role only; pruned after 30 days. `messages.bounced_at` (0009) feeds the breaker. |

**Key SQL functions (security definer, service role only):**
- `claim_next_message(p_mailbox uuid) returns messages` — `UPDATE messages SET status='sending', claimed_at=now() WHERE id = (SELECT id FROM messages WHERE mailbox_id=p_mailbox AND status='queued' AND due_at<=now() AND <campaign status IN ('scheduled','running')> ORDER BY due_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`. Only messages of `scheduled`/`running` campaigns are claimable, so pausing or cancelling a campaign stops sending (R4). Returns an all-null row when nothing is claimable (callers check `id`).
- `sent_today(p_mailbox uuid, p_tz text) returns int`, `domain_sent_today(p_tz text) returns int` — count every message that may have reached Gmail: `sent`/`drafted` by `sent_at`, plus `sending`/`unknown` by `claimed_at` (migration 0005). The engine passes `'UTC'`: caps use UTC days.
- `mark_stale_sending_unknown(p_minutes int default 10) returns int` — crash recovery (see §4).

**RLS:** reps read/write their own `templates`, `campaigns`, children; read-only on `contacts` (needed for dedupe display) and own `mailboxes`; admins everything. Engine routes use the service role and never run in the browser.

## 4. Sending engine

### Tick (every minute)
`pg_cron` job `engine-tick` (migration 0004, guarded so it only runs where `pg_cron`, `pg_net` and Vault exist) POSTs to `/api/engine/tick` with `Authorization: Bearer <cron_secret>`; the route compares SHA-256 digests in constant time (missing `CRON_SECRET` → 500, wrong bearer → 401) and returns a PII-free `TickResult`. `cron.job_run_details` only shows the request was queued; `net._http_response` has the HTTP status.

Config (`ALLOWED_DOMAIN`, https `APP_BASE_URL`, `COMPANY_POSTAL_ADDRESS`, `UNSUBSCRIBE_SECRET`) is validated before anything is claimed. If `SENDING_ENABLED ≠ 'true'` while `VERCEL_ENV = 'production'`, the tick aborts (`config`) before claiming anything (R24). Then:

0. **T0:** `mark_stale_sending_unknown(10)` in its own transaction.
1. For each mailbox (`next_send_at` nulls first; paused ones skipped; no new mailbox started after 40 s), **T1, one transaction:**
   1. `SELECT … FROM mailboxes … FOR UPDATE SKIP LOCKED` — the row lock serialises overlapping ticks on a mailbox (a locked row is skipped). `claim_next_message` alone only stops one *message* being claimed twice.
   2. `pg_advisory_xact_lock(hashtext('domain_cap'))` — serialises the domain-cap check across mailboxes and ticks (transaction-scoped, so safe behind the pooler).
   3. Resolve the sender (`NotAllowedMailbox` → skip the mailbox; `SendingDisabled` → abort the tick).
   4. `canSend`: `sent_today ≥ dailyCap(mailbox)`, `domain_sent_today ≥ DOMAIN_DAILY_CAP (≤ 500)`, or `now < next_send_at` → skip without touching any message.
   5. `claim_next_message` → checks on the claimed message: `step_no > 0` → `failed 'step_unsupported_phase1'`; campaign cancelled/completed → `cancelled`; campaign paused/draft → release; **suppression re-check** (`suppressionCandidates`: the address and every parent domain) or contact `unsubscribed`/`bounced`/`replied` or campaign_contact not `active` → `cancelled`; **cooldown backstop** (R22): `contacts.last_contacted_at` within `COOLDOWN_DAYS` (90), or another campaign_contact of the same contact has a `sending`/`sent`/`drafted`/`unknown` message claimed or sent within 90 days → `cancelled 'cooldown'` (serialised across mailboxes by the domain-cap lock); outside the window/day → release with `due_at` = next window start; blank owner `full_name` → release + `mailbox.config_error`.
   6. In live mode (S1/S2): an OAuth mailbox whose stored scopes lack `gmail.readonly` is parked `needs_reconnect` (`read_scope_missing`); a mailbox whose `last_synced_at` is older than 60 min is skipped (`sync_stale`), because the breaker would be blind. (These gates run before the claim.)
   7. Render subject/text/html (spintax seed = message id; any missing/invalid placeholder → `failed`; in the **html** body substituted values are HTML-escaped so contact data can never inject markup such as a remote image, while the template's own markup is kept) and build the MIME (`Message-ID: <message id@ALLOWED_DOMAIN>`; `buildMime` adds List-Unsubscribe, the opt-out line and the postal address). A `MimeError` → `failed`. If the campaign has attachments, their rows are loaded; past 20 s of tick time the message is released (`deferred 'attachment_deadline'`) rather than started.
   8. Reserve the gap — `mailboxes.next_send_at = now + uniform(max(min_gap_s, 90), max_gap_s)` — store `rfc822_message_id`, `subject`, `claimed_at`, and **commit `sending`**.
2. **Attachments (A5), no transaction open:** download every file from Storage (one shared 15 s timeout, request aborted on timeout), check each against its row (exact `size_bytes`, magic bytes for its type), and rebuild the MIME with them. Any failure here happens before Gmail is called: `attempt+1`, back to `queued` with `due_at = now + 5 min`, or `failed 'attachment_unavailable'` on the 3rd attempt (`message.retry` / `message.failed` carry a code, never a filename).
3. Gmail `messages.send` (mode `send`) or `drafts.create` (mode `draft`) **with no transaction open**. With attachments the MIME goes through the media-upload endpoint as `message/rfc822` (the JSON body is capped at a few MB).
4. **T2:** record the outcome (updates guarded by `status IN ('sending','unknown')`, so a late success still wins over the sweeper). On success: `sent`/`drafted` + `sent_at` + Gmail ids, `campaign_contacts.gmail_thread_id`, `contacts.status 'new'→'contacted'` and `last_contacted_*` (drafts too), campaign `scheduled → running`, `events` row. **Dry run (R24):** the `Sender` exposes `dryRun`; a dry-run send is still recorded as `sent`/`drafted` with `dry_run: true` in the event, but `contacts.status`, `last_contacted_*` and `campaign_contacts.gmail_thread_id` are left untouched so dry runs never poison team dedupe.

At most **one message per mailbox per tick**, so pacing is bounded by both the gap and the 1-minute tick. Drafts follow the same path and consume cap and gap.

**Delivery semantics: at-most-once.** A row left in `sending` for > 10 min (crash before or after the Gmail call, or a failed T2) is moved to `unknown`, keeps counting toward caps, and is surfaced to the admin — never auto-retried, because a duplicate cold email is worse than a missed one. Checks before the Gmail call (render, suppression, MIME) → `failed`/`cancelled` with a reason. Gmail errors (R16):

| Gmail result | Message | Tick |
|---|---|---|
| 429, or 403 `rateLimitExceeded`/`userRateLimitExceeded`/`dailyLimitExceeded` (rejected before acceptance) | `attempt+1`; back to `queued` with `due_at = now + 5 min`, or `failed 'gmail_rate_limited'` on the 3rd attempt; `next_send_at ≥ now + 5 min` | continues |
| 5xx, no status, socket error/timeout, any unexpected error (may have been accepted) | `unknown`, `error 'gmail_ambiguous:<code>'`, never retried | **aborts** |
| other 4xx | `failed`, `error 'gmail_<status>:<reason>'` | DWD: aborts on 401 and non-rate 403. OAuth mailbox: 401/403 parks that mailbox (`needs_reconnect`, `gmail_<status>`) and the tick continues |
| `GmailConfigError` (thrown before any network call) | released to `queued`, `attempt` unchanged, `engine.config_error` | **aborts** (`config`) |
| OAuth mailbox, mailbox-scoped `GmailAuthError`: refresh returned `invalid_grant`, `admin_policy_enforced` or `invalid_scope`, `gmail.send` not granted (or, for a draft, `gmail.compose` not granted), or the stored token failed to decrypt. Thrown before `messages.send` / `drafts.create`, so never `unknown` | released to `queued`, `attempt` unchanged; `mailboxes.oauth_status='needs_reconnect'`, `oauth_error=<code>`; event `mailbox.needs_reconnect` | **continues** with other mailboxes |
| OAuth mailbox not connected (`auth_mode='oauth'` with no token, or `oauth_status<>'connected'`) | not claimed: `prepare` returns skip reason `not_connected`; queued messages wait | continues |
| Draft-mode message on an OAuth mailbox connected before `gmail.compose` was requested (stored `scopes` lack it) | checked in `prepare` before any Gmail call: released to `queued`, `attempt` unchanged; `oauth_status='needs_reconnect'`, `oauth_error='insufficient_scope'` (guarded on `oauth_connected_at`); event `mailbox.needs_reconnect`. Send-mode messages on such a mailbox are unaffected until it is parked | continues |
| `GmailAuthError`: OAuth token exchange failed (`response.data.error` is a string such as `invalid_grant`/`unauthorized_client`/`access_denied`/`invalid_client`, or the request was to `oauth2.googleapis.com/token`): broken delegation or suspended user; the Gmail request was never made | released to `queued`, `attempt` unchanged, `engine.auth_error {oauth_error}` | **aborts** (`auth`) |

**Follow-ups are not enqueued yet.** Reply/bounce sync now exists, but the tick still fails any claimed `step_no > 0` message closed (`step_unsupported_phase1`); enqueueing step N with `due_at = sent_at + delay_days`, threaded via `In-Reply-To`/`threadId`, is the next piece of work. The threading data it needs is already recorded. Gmail drafts of a contact who later unsubscribes are still not deleted automatically.

### Sync (every 10 minutes) — Phase 2
`pg_cron` job `engine-sync` (`3-59/10 * * * *`, migration 0010) POSTs to `/api/engine/sync` (same CRON_SECRET check). The route runs **in production only**, independent of `SENDING_ENABLED` (S11); elsewhere it returns `{skipped:'not_production'}`. `src/lib/sync/sync.ts`:

- **Order and lease.** Mailboxes (paused ones too) are taken errored-last, then stalest-first, each under a 5-minute lease (`sync_lease_until`, released only by its holder). No new mailbox after 45 s; the deadline and a budget of 100 `messages.get` calls also stop work *inside* a mailbox.
- **Window (S3).** `messages.list q=... after:<last_synced_at − 1 h>` (first run: 7 days back). Gmail lists newest first, so a list cut off at 2 000 refs would miss the oldest messages: the window is halved from its old end (`before:`) until all three lists fit, down to 3 hours, and the cursor (`last_synced_at`) moves only to the window's end, so a crowded mailbox catches up over several runs. If even 3 hours does not fit (`sync_error='list_truncated'`), or the get budget or deadline is hit, the run is *incomplete* and the cursor does not move. Every Gmail read has a 10 s timeout.
- **Pass (a) bounces** — `from:(mailer-daemon OR postmaster)`, `format=raw`. Status `5.x.x` = hard, `4.x.x` = soft. Match (S6): our `Message-ID <uuid@ALLOWED_DOMAIN>`, then the Gmail thread, then the recipient (30 days); each tier keeps only rows whose contact is a failed recipient and falls through when none is. Hard: `messages.bounced_at`, suppression `bounce`, contact `bounced` (unless unsubscribed), campaign_contacts `bounced`, queued steps cancelled.
- **Pass (b) mailto unsubscribes** — `subject:unsubscribe -from:me`, metadata only. Honoured (suppression, contact `unsubscribed`, queued cancelled) only from a contact this mailbox emailed, and only outside threads we started (those are replies; pass (c) owns them).
- **Pass (c) replies** — inbound messages in threads this mailbox started, `format=full`. Skipped: postmaster senders (pass (a)), our own mailbox and colleagues on `ALLOWED_DOMAIN` (claimed `ignored`). In-thread `multipart/report` from a named sender (Exchange NDRs) is parsed as a bounce. Auto-replies (`Auto-Submitted` ≠ `no`, `X-Autoreply`, `X-Autorespond`, `Precedence: auto_reply|bulk|junk`, out-of-office subjects) are recorded only. A human reply → campaign_contacts `replied`, queued steps cancelled, contact `replied` (precedence unsubscribed > bounced > replied > contacted > new). Keywords (S8) are read only from the prospect's own words (quotes, signature `-- `, list footers and our opt-out line removed): "unsubscribe", "remove me", "stop emailing" → unsubscribe; "not interested" → flagged only. A reply relayed by a list (`List-Id` / `List-Unsubscribe` present) is never acted on by keyword.
- **Idempotency (S9).** Every inbound message is claimed in `sync_processed` in the same transaction as its effects.
- **Circuit breaker (R9c, S10)** — evaluated after every mailbox attempt, whatever its outcome. Trips at ≥ 3 bounces in the last 50 `sent` (until 50 sends exist: every bounce since the reset) **or** > 3 % bounces over 7 days with ≥ 30 `sent` (`unknown`/`drafted` are not in the denominator). Trip → `status='paused'`, `paused_reason='breaker:3_of_50'|'breaker:rate_7d'`, event `mailbox.breaker_tripped`. An admin resumes with a written reason (audited `mailbox.status_changed`); resuming from a breaker pause sets `breaker_reset_at = now()` so old bounces stop counting.
- **Errors.** Codes only in `sync_error` and logs. OAuth mailbox 401/403 or token failure → parked `needs_reconnect`. Under delegation a Gmail 401/403 is that mailbox's (e.g. suspended user); only a token-endpoint error (broken delegation) aborts the run.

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
- **Per-user OAuth tokens (interim path).** Scopes are exactly `openid email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose https://www.googleapis.com/auth/gmail.readonly`; connect refuses (`scope_missing`, nothing stored) unless all three Gmail scopes were granted, since Google's granular consent lets the user untick either. `gmail.compose` (drafts) is a Restricted scope: fine while the consent screen is Internal, Google verification if it ever becomes External. The granted scopes are stored with the token. Only the signed-in owner of an admin-registered mailbox can connect it, and only when the verified id_token has `email_verified`, `hd = ALLOWED_DOMAIN` and an email equal to the mailbox and the session user. The refresh token is encrypted with AES-256-GCM (`GMAIL_TOKEN_ENC_KEY`, 32 bytes, Production only, Vercel *sensitive*), envelope `v1.<iv>.<ct>.<tag>`, with `mailbox_id:email` as authenticated data so ciphertext cannot be moved between rows. It sits in `private.mailbox_oauth_tokens`, which `anon` and `authenticated` cannot see; only `oauth-store.ts` selects it. Each send or draft refreshes explicitly just before `messages.send` / `drafts.create` (10 s timeout, no retry); the access token lives only in that call's closure, and the Gmail client holds no refresh token, so neither is ever retried (both are at-most-once; errors after the refresh are always `GmailSendError`). Tokens, codes and ciphertext are never logged, audited or shown; events carry error codes only. Disconnect revokes at Google (best effort) and always deletes the stored token. **Rotation = set a new key and every OAuth user reconnects (one click).** Reply and bounce sync needs `gmail.readonly`: it is now part of the connect scopes, and connect refuses unless send, compose **and** readonly were all granted. In live mode an OAuth mailbox connected without readonly is parked (`read_scope_missing`) until its rep reconnects.
- Engine routes require `Authorization: Bearer ${CRON_SECRET}`; constant-time compare.
- Supabase service-role key server-only; browser uses anon key + RLS.
- Sign-in restricted to `ALLOWED_DOMAIN` by checking the Google `hd` claim in the auth callback (and Workspace OAuth consent screen set to *Internal*).
- Uploads: size/type limits enforced server-side; sheets parsed server-side.
- Attachments: the browser uploads to a one-time signed URL for a server-chosen path `<campaign_id>/<uuid>`; bytes never pass through a Vercel function. `confirmAttachment` re-reads the object with the service role, checks the real size and magic bytes (DOCX: a safe ZIP containing `word/document.xml` and no macros), re-checks count/total under the campaign row lock, writes the row as the app (reps have no write grant on `attachments`), and on failure deletes the object unless a row already uses it. Ownership is checked before any Storage read. The tick re-checks size and magic bytes before sending. The bucket has no `storage.objects` policies: `anon`/`authenticated` can neither read nor list it. Scheduling a campaign with attachments requires an explicit acknowledgement of the deliverability risk (server-enforced, audited).
- Migration 0009 revokes the default Data API grants on future tables, sequences and functions: every later migration grants what a new object needs explicitly (a function called through `withUser` needs `grant execute … to authenticated`).

## 7. Deployment & one-time setup

**Environments:** `local` (Supabase CLI + `next dev`), `preview` (Vercel preview + Supabase branch, **sending disabled**: `SENDING_ENABLED=false` makes the engine log instead of call Gmail), `production`.

**Env vars:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_SA_KEY_B64`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GMAIL_TOKEN_ENC_KEY`, `ALLOWED_DOMAIN`, `CRON_SECRET`, `UNSUBSCRIBE_SECRET`, `APP_BASE_URL`, `COMPANY_POSTAL_ADDRESS`, `SENDING_ENABLED`, `DOMAIN_DAILY_CAP=500`.

**Per-user OAuth (Connect my Gmail):** `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` are the existing Web OAuth client used for sign-in; `GMAIL_TOKEN_ENC_KEY` is `openssl rand -base64 32`. All three are Production only (Preview cannot store tokens; previews are dry-run anyway). Add the authorised redirect URI `https://vigor-outreach.vercel.app/api/gmail/callback` (and `http://localhost:3000/api/gmail/callback` for local work) next to the Supabase one, and add `gmail.send`, `gmail.compose` and `gmail.readonly` to the consent screen's scopes (consent screen stays *Internal*). The redirect URI is always built from `APP_BASE_URL`, never from the request host. Procedure: `docs/runbook.md` section 11.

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
