# Vigor Outreach — Technical Architecture

Implements [`01-PRD.md`](./01-PRD.md). Decisions here are binding for all phase plans unless this doc is updated.

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 15 (App Router) + TypeScript (strict)** on **Vercel** | One codebase for UI, API routes and the sending engine; Node runtime for `googleapis`. |
| UI | Tailwind CSS + shadcn/ui, TanStack Table, react-hook-form + zod | Fast to build internal tooling; accessible primitives. |
| DB / Auth / Files | **Supabase**: Postgres 15, Auth (Google provider), Storage, `pg_cron` + `pg_net` | Managed, RLS for per-rep isolation, cron without a server. |
| DB access | `pg` (node-postgres) via `DATABASE_URL`; `withUser()` sets `role authenticated` + JWT claims per transaction so **RLS is enforced like PostgREST**; supabase-js only for Auth session + Storage. SQL migrations in `supabase/migrations` | Real transactions for `SKIP LOCKED`; testable against plain Postgres. |
| Gmail | `googleapis` (Gmail v1) with a **service account + domain-wide delegation**, or per-user OAuth `gmail.send` + `gmail.compose` (+ optional `gmail.readonly`) | DWD: admin onboards once; no per-rep tokens to expire. OAuth: interim path until DWD is granted; a rep connects their own mailbox with one click (send and Gmail drafts; read access is optional and used only to import the Gmail signature). |
| MIME | `nodemailer/lib/mail-composer` → base64url `raw` (no attachments) or an `rfc822` buffer sent as a Gmail media upload (`uploadType=multipart`, `message/rfc822`) when the message has attachments | Correct multipart/alternative + attachments + custom headers; the media upload avoids base64url-inflating a large message a second time inside JSON. A message over 25,000,000 bytes encoded (at or below Gmail's 25 MB in either unit; the full 17 MB attachment budget encodes to about 24.42 million) is refused before any Gmail call (`mime_invalid`). |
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
 │ /api/engine/tick   (every 5 s)    ── claim due msgs ─► Gmail send/draft  │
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
| `mailboxes` | `email unique`, `owner_id → profiles`, `status ('warming'\|'active'\|'paused')`, `warmup_started_on date`, `max_daily int check ≤ 100`, `min_gap_s int default 25`, `max_gap_s int default 30 check ≤ 300`, `next_send_at timestamptz`, `paused_reason text`, `auth_mode ('dwd'\|'oauth') default 'dwd'` (the admin form and `addMailbox` default to `oauth` since Task 11; an admin can switch it on the row while the mailbox is not connected), `oauth_status ('connected'\|'needs_reconnect') null`, `oauth_error text null` (OAuth error code only), `oauth_connected_at timestamptz`, `signature_html text null` (cleaned, ≤ 10 KB, DB check), `signature_text text null`, `signature_synced_at timestamptz null`, `signature_enabled boolean default false` | Only addresses here may send. Connecting OAuth never creates a row; an admin registers it first. Admin-writable under RLS; the four `signature_*` columns are written only by server actions (`src/lib/gmail/signature.ts`) that check the actor owns the mailbox or is an admin and touch nothing else (migration 0009). |
| `private.mailbox_oauth_tokens` | `mailbox_id pk → mailboxes on delete cascade`, `google_sub`, `refresh_token_enc` (AES-256-GCM envelope), `scopes text[]`, `connected_by → profiles`, `connected_at`, `updated_at` | Schema `private`; RLS on with zero policies; reached only through `withService` in `src/lib/gmail/oauth-store.ts`. Never exposed to `anon`/`authenticated` or the Data API. |
| `contacts` | `email unique`, `first_name`, `last_name`, `company`, `domain`, `custom jsonb`, `status ('new'\|'contacted'\|'replied'\|'bounced'\|'unsubscribed')`, `last_contacted_at`, `last_contacted_by → profiles` | **Team-wide registry** = dedupe source. |
| `suppressions` | `kind ('email'\|'domain')`, `value`, `reason ('unsubscribe'\|'bounce'\|'complaint'\|'manual'\|'client'\|'competitor')`, `created_by`; `unique(kind, value)` | Checked at import *and* again right before every send. |
| `templates` | `owner_id`, `name`, `subject`, `body_text`, `body_html null` | |
| `campaigns` | `owner_id`, `mailbox_id`, `name`, `mode ('draft'\|'send')`, `status ('draft'\|'scheduled'\|'running'\|'paused'\|'completed'\|'cancelled')`, `timezone`, `window_start time`, `window_end time`, `send_days int[]` (ISO 1–7), `start_at timestamptz` | |
| `campaign_steps` | `campaign_id`, `step_no 0..4`, `template_id`, `delay_days int` (0013: step 0 has `delay_days = 0`; follow-ups 1..30) | step 0 = first touch; 1..4 = follow-ups, written contiguously with strictly increasing delays by `setFollowupSteps` (`src/lib/campaign/followups.ts`; refuses draft mode, cancelled/completed campaigns, other owners' templates and templates with attachments). Trigger `campaign_steps_guard` (0013, security definer, locks the campaign row): step 0 changes only while the campaign is `draft`; a follow-up needs `mode='send'`, a campaign not cancelled/completed and a template without attachments (and `template_attachments_guard` refuses files on a template used as a follow-up). Switching a draft to draft mode drops its follow-ups. Removing a follow-up cancels its queued messages (`step_removed`). |
| `attachments` | `campaign_id`, `storage_path`, `filename`, `mime`, `size_bytes` | **Unused** phase-1 table, left in place; the engine ignores it since Task 14. |
| `attachment_blobs` (0012) | `sha256 text pk` (64 hex), `size_bytes` (1..15 MB), `mime` (pdf/png/jpeg/docx), `created_at` | One row per verified file in bucket `attachments` (private) at `blobs/<sha256>`. Written only by the service role (finalize); authenticated users can read. `created_at` is touched on every re-finalize so the GC never deletes a blob that is being linked. |
| `template_attachments` (0012) | `template_id → templates on delete cascade`, `blob_sha256 → attachment_blobs`, `filename` (1..120 chars, no control chars, quotes, `/` or `\\`), `position`, `created_at`; `unique(template_id, blob_sha256)` | Attachments belong to the template. RLS: template owner or admin. Trigger `template_attachments_guard` (security definer) locks the template row and refuses with `template_locked` while a `scheduled`/`running`/`paused` campaign uses the template, and enforces ≤ 3 files / ≤ 17 MB total (`attachments_too_many` / `attachments_too_large`). `duplicateTemplate` copies the rows. |
| `campaign_contacts` | `campaign_id`, `contact_id`, `vars jsonb`, `status ('active'\|'replied'\|'bounced'\|'unsubscribed'\|'completed'\|'skipped')`, `gmail_thread_id`, `round int default 1 check ≥ 1`, `unique(campaign_id, contact_id, round)` (0011), `unknown_ack_at timestamptz null` (0011: the rep confirmed, in the wizard, that the contact's latest `unknown` email may already have been delivered; `scheduleCampaign` copies it to `messages.recent_contact_ack_at`) | A campaign is reusable (Task 13): re-adding a contact inserts the next round, with its own message(s) and thread; existing rows are never touched. Every path that links a contact (`addContactsToCampaign`, the wizard's `setCampaignContacts`, a draft `commitImport`, and `scheduleCampaign` again at schedule time as service role) goes through one classifier, `classifyCandidates` (`src/lib/campaign/candidates.ts`): it refuses suppressed (address or parent domain), `unsubscribed`/`bounced`, role addresses, contacts queued or sending in another campaign, and contacts whose latest *attempted* message (`sending`/`sent`/`drafted`/`unknown`, by `coalesce(claimed_at, created_at)`) is `unknown` without an acknowledgement given at or after that message was claimed (an older acknowledgement never covers a newer `unknown`; ticking the box again sets `unknown_ack_at` to now). At schedule time refused rows are marked `skipped` by `campaign_contacts.id`. |
| `messages` | `campaign_contact_id`, `step_no`, `mailbox_id`, `due_at`, `status ('queued'\|'sending'\|'sent'\|'drafted'\|'failed'\|'cancelled'\|'unknown')`, `gmail_message_id`, `gmail_thread_id`, `rfc822_message_id`, `subject`, `sent_at`, `error`, `claimed_at`, `body_text text null` (the rendered plain-text part exactly as sent: body, signature, opt-out line, postal address; written by the tick in the T1 transaction that commits `sending`, on every path; cleared after 30 days by the daily `purge-message-bodies` pg_cron job → `purge_message_bodies()`), `recent_contact_ack_at timestamptz null` (set when a rep acknowledged re-adding a contact whose latest message was `unknown`), `reply_checked_at timestamptz null` (0013: follow-ups only; when the engine last found the thread free of replies), `step_no 0..4` | One row per (campaign_contact round, step). Recently-contacted lookup (`src/lib/campaign/recent.ts`, 14 days): statuses `sent`, `drafted` ("drafted in Gmail") and `unknown` ("may have been delivered"), timed by `coalesce(sent_at, claimed_at, created_at)`; never `queued`/`sending`/`failed`/`cancelled`. Any number of contacts, looked up in batches of 2000. |
| `events` | `type`, `actor_id null`, `entity`, `entity_id`, `payload jsonb` | Audit log (R14) + metrics source. Insert-only. |

**Key SQL functions (security definer, service role only):**
- `claim_next_message(p_mailbox uuid) returns messages` — `UPDATE messages SET status='sending', claimed_at=now() WHERE id = (SELECT id FROM messages WHERE mailbox_id=p_mailbox AND status='queued' AND due_at<=now() AND <campaign status IN ('scheduled','running')> ORDER BY (step_no > 0) DESC, due_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *` (0013: due follow-ups are claimed before first touches). Only messages of `scheduled`/`running` campaigns are claimable, so pausing or cancelling a campaign stops sending (R4). Returns an all-null row when nothing is claimable (callers check `id`).
- `sent_today(p_mailbox uuid, p_tz text) returns int`, `domain_sent_today(p_tz text) returns int` — count every message that may have reached Gmail: `sent`/`drafted` by `sent_at`, plus `sending`/`unknown` by `claimed_at` (migration 0005). The engine passes `'UTC'`: caps use UTC days.
- `mark_stale_sending_unknown(p_minutes int default 10) returns int` — crash recovery (see §4).
- `enqueue_due_followups(p_limit int default 500) returns int` (0013) — the follow-up materialiser, run every minute by the pg_cron job `enqueue-followups`. For each `active` campaign_contacts row of a `scheduled`/`running` send-mode campaign, with no newer round of that contact in the campaign, on a DWD mailbox or an OAuth mailbox whose grant includes `gmail.readonly`, whose highest-step message is `sent` and whose step 0 is `sent`, it inserts the next step (the lowest `campaign_steps.step_no` above it) once due: `due_at = max(step 0 sent_at + delay_days·24 h, previous step's sent_at + 24 h)`. Any other latest status (`queued`, `sending`, `unknown`, `failed`, `cancelled`, `drafted`) holds or ends the chain. `on conflict (campaign_contact_id, step_no) do nothing`, so concurrent runs are safe; event `message.enqueued` (ids, step, due time). Window and send days are left to the tick's existing `defer("window")`.

**RLS:** reps read/write their own `templates`, `campaigns`, children; read-only on `contacts` (needed for dedupe display) and own `mailboxes`; admins everything. Engine routes use the service role and never run in the browser.

**RLS exception (owner-approved, Task 13):** the recently-contacted warning is deliberately team-wide. `recentContacts` runs as the service role so a rep sees, for a contact they selected, who on the team emailed it in the last 14 days, from which mailbox and campaign, the subject and the plain-text part as sent (purged after 30 days). The browser payload (`toRecentView`, `src/lib/campaign/recent-view.ts`) carries no message, sender or owner ids; the campaign is a link only when the viewer owns it or is an admin, otherwise its name is plain text. The caller must be authenticated; the lookup is read-only.

## 4. Sending engine

### Tick (every 5 s since 0010; idle ticks exit after one cheap query)
`pg_cron` job `engine-tick` (migration 0004, guarded so it only runs where `pg_cron`, `pg_net` and Vault exist) POSTs to `/api/engine/tick` with `Authorization: Bearer <cron_secret>`; the route compares SHA-256 digests in constant time (missing `CRON_SECRET` → 500, wrong bearer → 401) and returns a PII-free `TickResult`. `cron.job_run_details` only shows the request was queued; `net._http_response` has the HTTP status.

Config (`ALLOWED_DOMAIN`, https `APP_BASE_URL`, `UNSUBSCRIBE_SECRET`; `COMPANY_POSTAL_ADDRESS` is no longer required since 2026-12-13) is validated before anything is claimed. If `SENDING_ENABLED ≠ 'true'` while `VERCEL_ENV = 'production'`, the tick aborts (`config`) before claiming anything (R24). Then:

0. **T0:** `mark_stale_sending_unknown(10)` in its own transaction.
1. For each mailbox (`next_send_at` nulls first; paused ones skipped; no new mailbox started after 40 s), **T1, one transaction:**
   1. `SELECT … FROM mailboxes … FOR UPDATE SKIP LOCKED` — the row lock serialises overlapping ticks on a mailbox (a locked row is skipped). `claim_next_message` alone only stops one *message* being claimed twice.
   2. `pg_advisory_xact_lock(hashtext('domain_cap'))` — serialises the domain-cap check across mailboxes and ticks (transaction-scoped, so safe behind the pooler).
   3. Resolve the sender (`NotAllowedMailbox` → skip the mailbox; `SendingDisabled` → abort the tick).
   4. `canSend`: `sent_today ≥ dailyCap(mailbox)`, `domain_sent_today ≥ DOMAIN_DAILY_CAP (≤ 500)`, or `now < next_send_at` → skip without touching any message.
   5. `claim_next_message` → checks on the claimed message: `step_no > 0` → `failed 'step_unsupported_phase1'`; campaign cancelled/completed → `cancelled`; campaign paused/draft → release; **suppression re-check** (`suppressionCandidates`: the address and every parent domain) or contact `unsubscribed`/`bounced`/`replied` or campaign_contact not `active` → `cancelled`; **race guard** (Task 13, replaces the 90-day cooldown backstop): another message to the same contact from a *different* campaign_contacts row, in `sending`/`sent`/`drafted`/`unknown`, that was claimed or sent *after this message was created* → `cancelled 'race_duplicate'` (catches two reps adding the same person at the same time; a deliberate resend was created after the earlier send, so it goes out); **unknown backstop**: when this message's `recent_contact_ack_at` is null or older than the claim of the contact's latest attempted message from another campaign_contacts row is `unknown` and was claimed before this message was created → `cancelled 'unknown_unacked'` (a later cancelled or failed message does not hide it). No per-recipient floor; caps unchanged (serialised across mailboxes by the domain-cap lock); outside the window/day → release with `due_at` = next window start; blank owner `full_name` → release + `mailbox.config_error`.
   5a. **Attachments (Task 14):** after every check above, the template's `template_attachments` are read. When there are any: at most one message with attachments per tick (a second one is released, `attachments_busy`); if less than 35 s (the 30 s send timeout + 5 s for building the MIME and committing) remains after the 10 s token refresh and the 10 s T2 margin, the message is released unsent, so the worst case ends 5 s before `maxDuration`; if a file is not in the local cache, T1 is **rolled back** (nothing claimed), the mailbox is reserved in its own short transaction (`next_send_at = now + warm budget`, so an overlapping tick skips it as `gap` instead of downloading the same files), the files are fetched with no transaction or lock open (≤ 20 s), and T1 runs again once (its own reservation does not count as a gap; it is given back if nothing is sent). If the object is **missing** from Storage (object-level only: `NoSuchKey` or "Object not found") or its **hash does not match**, that message is `failed 'attachment_unavailable'` (safe: no Gmail call was made), shown on the campaign page, and the cache refuses that blob without downloading it again for 5 minutes (mismatch) or 60 s (missing, as it may be restored). A **transient** failure (timeout, 5xx, reset, "Bucket not found", a bare 404 from a wrong URL, or a download whose length differs from `attachment_blobs.size_bytes`) parks the mailbox for 5 minutes and audits `mailbox.attachments_unavailable` (error name only); no message changes state.
   6. Render subject/text/html (spintax seed = message id; any missing/invalid placeholder → `failed`; in the **html** body substituted values are HTML-escaped so contact data can never inject markup such as a remote image, while the template's own markup is kept) and build the MIME (`Message-ID: <message id@ALLOWED_DOMAIN>`; `buildMime` adds List-Unsubscribe, the opt-out line and the postal address). A `MimeError` → `failed`.
   7. Reserve the gap — `mailboxes.next_send_at = now + uniform(max(min_gap_s, 25), max_gap_s)` (defaults 25–30 s; re-reserved from completion time in T2) — store `rfc822_message_id`, `subject`, `claimed_at`, and **commit `sending`**.
2. Gmail `messages.send` (mode `send`) or `drafts.create` (mode `draft`) **with no transaction open**. With attachments the MIME is sent as a media upload (`media: { mimeType: 'message/rfc822', body }`, one multipart POST to `/upload/gmail/v1/…`, `uploadType=multipart`), `NO_RETRY`, 30 s timeout; without attachments it is the unchanged base64url `raw` call (20 s).
3. **T2:** record the outcome (updates guarded by `status IN ('sending','unknown')`, so a late success still wins over the sweeper). On success: `sent`/`drafted` + `sent_at` + Gmail ids, `campaign_contacts.gmail_thread_id`, `contacts.status 'new'→'contacted'` and `last_contacted_*` (drafts too), campaign `scheduled → running`, `events` row. **Dry run (R24):** the `Sender` exposes `dryRun`; a dry-run send is still recorded as `sent`/`drafted` with `dry_run: true` in the event, but `contacts.status`, `last_contacted_*` and `campaign_contacts.gmail_thread_id` are left untouched so dry runs never poison team dedupe.

At most **one message per mailbox per tick**, so pacing is bounded by both the gap and the tick (every 5 s since migration 0010; `* * * * *` on pg_cron < 1.5): gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12). The route first runs one cheap query (`hasDueWork`) and returns `{ idle: true }` before any token, lock or Gmail work when nothing is due. Overlapping ticks are safe per mailbox: the row lock (`skip locked`), a skip while any message of the mailbox is `sending`, and `next_send_at`, which T2 re-reserves from completion time (`greatest(next_send_at, now + gap)`) after a send or an ambiguous outcome. `messages.send` / `drafts.create` time out at 20 s (no retry; a timeout is ambiguous → `unknown`). Drafts follow the same path and consume cap and gap.

**Delivery semantics: at-most-once.** A row left in `sending` for > 10 min (crash before or after the Gmail call, or a failed T2) is moved to `unknown`, keeps counting toward caps, and is surfaced to the admin — never auto-retried, because a duplicate cold email is worse than a missed one. Checks before the Gmail call (render, suppression, MIME) → `failed`/`cancelled` with a reason. Gmail errors (R16):

| Gmail result | Message | Tick |
|---|---|---|
| 429, or 403 `rateLimitExceeded`/`userRateLimitExceeded`/`dailyLimitExceeded` (rejected before acceptance) | `attempt+1`; back to `queued` with `due_at = now + 5 min`, or `failed 'gmail_rate_limited'` on the 3rd attempt; `next_send_at ≥ now + 5 min` | continues |
| 5xx, no status, socket error/timeout, any unexpected error (may have been accepted) | `unknown`, `error 'gmail_ambiguous:<code>'`, never retried | **aborts** |
| other 4xx | `failed`, `error 'gmail_<status>:<reason>'` | aborts on 401 and non-rate 403 |
| `GmailConfigError` (thrown before any network call) | released to `queued`, `attempt` unchanged, `engine.config_error` | **aborts** (`config`) |
| OAuth mailbox, mailbox-scoped `GmailAuthError`: refresh returned `invalid_grant`, `admin_policy_enforced` or `invalid_scope`, `gmail.send` not granted (or, for a draft, `gmail.compose` not granted), or the stored token failed to decrypt. Thrown before `messages.send` / `drafts.create`, so never `unknown` | released to `queued`, `attempt` unchanged; `mailboxes.oauth_status='needs_reconnect'`, `oauth_error=<code>`; event `mailbox.needs_reconnect` | **continues** with other mailboxes |
| OAuth mailbox not connected (`auth_mode='oauth'` with no token, or `oauth_status<>'connected'`) | not claimed: `prepare` returns skip reason `not_connected`; queued messages wait | continues |
| Draft-mode message on an OAuth mailbox connected before `gmail.compose` was requested (stored `scopes` lack it) | checked in `prepare` before any Gmail call: released to `queued`, `attempt` unchanged; `oauth_status='needs_reconnect'`, `oauth_error='insufficient_scope'` (guarded on `oauth_connected_at`); event `mailbox.needs_reconnect`. Send-mode messages on such a mailbox are unaffected until it is parked | continues |
| OAuth mailbox whose grant lacks `gmail.readonly` (connected before it was requested, or unticked on Google's screen) | nothing: sending and drafts are unaffected, never `needs_reconnect`. Only signature import is unavailable; the My Gmail card offers "Reconnect to import your signature". Signature fetch errors (`sendAs.get`, no retry) are returned as fixed codes and never touch the mailbox's OAuth state | continues |
| `GmailAuthError`: OAuth token exchange failed (`response.data.error` is a string such as `invalid_grant`/`unauthorized_client`/`access_denied`/`invalid_client`, or the request was to `oauth2.googleapis.com/token`): broken delegation or suspended user; the Gmail request was never made | released to `queued`, `attempt` unchanged, `engine.auth_error {oauth_error}` | **aborts** (`auth`) |

**Follow-ups (owner request 2026-12-13, in progress).** `enqueue_due_followups()` (above) queues each next follow-up when it is due. Until the engine's follow-up path (reply check before claim, threading, `Re:` subject) lands, the tick still fails any claimed `step_no > 0` message closed (`step_unsupported_phase1`), which ends that chain; no UI creates follow-up steps yet.

**Circuit breaker:** Phase 2 (needs bounce sync). Phase 1 has only the stateless aborts above. Unsubscribe requests sent to the `mailto:` in List-Unsubscribe (mail sent before 2026-12-13 only) land in the rep's inbox and are honoured by hand until Phase 2 sync; Gmail drafts of a contact who later unsubscribes are not deleted until Phase 2.

### Attachments: upload, cache, GC (Task 14, migration 0012)
- **Upload:** the editor asks a server action for a signed upload URL to `attachments/pending/<templateId>/<uuid>` (finalize accepts only the path issued for that template) (limits checked first: 3 files, 15 MB each, 17 MB total), PUTs the file straight to Storage with progress, then calls finalize. **Finalize** streams the object once through SHA-256 and a magic-byte sniff (PDF, PNG, JPEG, DOCX: a zip read through its central directory, which must list `[Content_Types].xml` and `word/document.xml`, no `vbaProject.bin`, and every local entry; a zip that merely stores a docx is refused), refuses anything else or over 15 MB, sanitises the filename (basename, no control, format (`\p{Cf}`, e.g. bidi overrides) or C1 characters, no quotes, ≤ 120 chars, extension matching the sniffed type), upserts `attachment_blobs`, moves the pending object → `blobs/<sha256>` (or deletes the pending copy when the blob already exists) and inserts `template_attachments` as the user (RLS + guard trigger). `src/lib/attachments/upload.ts`.
- **Cache:** `/tmp/vigor-att/<sha256>`, 200 MB LRU (`src/lib/attachments/cache.ts`); every read, hit or miss, re-verifies the SHA-256; writes are atomic (temp file + rename); `.tmp-*` files older than 10 minutes (a killed download) are deleted, and eviction also runs on hits, at most once a minute. The tick warms it before taking any lock (see 5a). Route `maxDuration = 90` (`TICK_MAX_DURATION_S` in `src/lib/engine/tick.ts`, repeated as a literal in the route because Next.js needs one; a test pins them; needs the Vercel Pro plan; pg_cron `engine-tick` timeout 90 s). Storage is reached through `supabaseStore` (`src/lib/attachments/store.ts`), pinned by a contract test that runs the real storage-js client against a fake Storage REST server (`tests/attachments/supabase-store.test.ts`); the browser's PUT to the signed URL (`signedUploadRequest`) sends what `uploadToSignedUrl` sends for a raw body.
- **GC:** `/api/engine/gc` (bearer `CRON_SECRET`, pg_cron `attachments-gc` daily at 04:41 UTC) deletes `pending/` objects older than 24 h and unreferenced blobs older than 24 h (rows locked `for update skip locked`, storage object removed, then the row). `src/lib/attachments/gc.ts`.

### Sync (every 10 minutes) — Phase 2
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
| **Pattern** | One-at-a-time, gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12); pg_cron tick every 5 s; spintax so no two bodies are byte-identical. | Engine + template engine. |
| **List hygiene** | Syntax, MX, role, disposable checks; team dedupe; suppression re-checked at send time. | Import + engine. |
| **Content** | Plain-text-first (multipart with minimal HTML), ≤ 2 links, no shorteners, no images, no tracking pixels, lint for spam phrases; attachment warning on first touch. The signature logo (remote, static, allowlisted host) is the only image exception; it is not tracking — the same URL for every recipient. Templates still ban images. | Template lint. |
| **Signature** | The rep's own Gmail signature, imported (never typed here) and **cleaned, not rejected** — the one exception to the template HTML policy (R26/R27, which stays unchanged): `src/lib/gmail/signature-policy.ts` keeps the template allow-list of tags, drops active/embedded content, allows `href` on `<a>` (https/mailto/tel only; anything else becomes text). **Logo exception (Task 12):** at most 2 `<img>` (extras dropped) whose `src` is https with no userinfo, port or `#` fragment, no `/proxy/` or `/meips/` path (Gmail's image proxies) and no `{{`, `}}` or `{a|b}` syntax, on `lh<n>[-xx].googleusercontent.com`, `ci<n>.googleusercontent.com` under `/mail-sig/` only, `*.ggpht.com` or the company domain (the mailbox address's domain, i.e. `ALLOWED_DOMAIN`, and its subdomains), with only integer `width`/`height` 16–600, plain-text `alt`, and inline width/height/display (block or inline-block)/border — no `srcset`, `data-*` or anything else. **Table layout:** `cellpadding`, `cellspacing`, `border`, `width`, `align`, `valign` on table/tbody/tr/td. `style` keeps color/font-* plus width, max-width, height, padding*, margin*, border* (not border-image), vertical-align, text-align, line-height, background-color, border-collapse; still banned: any `url(`, `expression`, `@import`, `\`, `!important`, `position`, `display` other than on an img, zero sizes, tiny fonts; sizes are capped (height/line-height 600px, width/max-width 1000px or 100%) and vertical-align takes keywords only. padding/margin values must each be px in 0–100 (or bare 0), and the cumulative left/top offset down the tree stays ≤ 200px; nesting deeper than 20 elements is unwrapped (text kept). Colours are parsed to RGBA (hex 3/4/6/8, rgb/rgba and hsl/hsla in comma or space syntax, common names): a `background-color` is kept only when it parses and is opaque (`inherit`, `currentcolor`, `initial`, `unset` and anything unparseable are dropped) and when the text on it (its own colour, else the inherited one, default `#222`) has at least 2:1 contrast, and a text `color` only when its contrast against the effective background (nearest kept background, else white) is at least 2:1. Strips `utm_*`, unwraps `google.com/url?q=` redirects, flags (does not block) links whose text names another domain, and refuses anything over 10 KB cleaned. A plain-text rendering is stored beside it. Off until the rep switches on "Add to my emails"; never passed through the template renderer, spintax or placeholders; its links count toward the ≤ 2 link lint of templates previewed/scheduled with that mailbox. Fetched at connect (best effort) and on "Refresh signature" only, never per send. Migration 0009's "no images" comment is superseded by Task 12 (allowlisted logo images only); the applied migration is left unchanged. | Import + MIME builder. |
| **Consent** | **Superseded 2026-12-13 (owner decision, Primary-tab placement):** no `List-Unsubscribe` / `List-Unsubscribe-Post` headers, no opt-out line, no postal address footer; company details live in the rep's signature. The owner accepted the CAN-SPAM / GDPR exposure. Unsubscribe links in already-sent mail keep working: `/u/[token]` and `UNSUBSCRIBE_SECRET` are unchanged. Suppression is unchanged and still re-checked right before each send. | `/u/[token]`, engine. |

**MIME ordering (buildMime owns it):** body → a `-- ` line → the enabled signature; nothing follows it (the compliance footer was removed 2026-12-13). The text part gets `signature_text` and is the same whether or not an HTML part is sent. When the enabled signature has non-empty cleaned `signature_html`, there is always an HTML part: an HTML template keeps its body; a plain-text template's body is HTML-escaped (blank lines → `<p>`, single newlines → `<br>`, no auto-linking of URLs), then `-- ` and the signature HTML (logo, table layout). With the signature off or without HTML, a plain-text template stays text-only. The in-app preview (`email-preview.tsx`, `sentHtml`) shows that HTML version and lets the sandboxed frame load only the signature images' exact URLs (`img-src` origin + path); images in the template part of the preview are not rendered. The tick passes the signature only when `signature_enabled` and `signature_text` is non-empty, and re-cleans the stored HTML at send time. Draft mode uses the same MIME, so the rep must not add the signature again in Gmail.
| **Feedback loop** | Bounce & reply detection; circuit breaker; Postmaster Tools spam rate (P1). | Sync job. |

Unsubscribe token = `base64url(email) + "." + HMAC_SHA256(UNSUBSCRIBE_SECRET, email)` truncated to 32 hex chars — stateless, unforgeable.

## 6. Security

- **Service-account key is the crown jewel** (DWD can act as any user for the granted scopes). Grant **only** `https://www.googleapis.com/auth/gmail.compose` and `https://www.googleapis.com/auth/gmail.readonly`. Key lives only in Vercel env `GOOGLE_SA_KEY_B64` (server-side), never in Supabase or the repo. App refuses any `subject` not in `mailboxes`. Rotate every 90 days. *Hardening (P1):* replace the key with Vercel OIDC → GCP Workload Identity Federation.
- **Per-user OAuth tokens (interim path).** Scopes are exactly `openid email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose https://www.googleapis.com/auth/gmail.readonly`; connect refuses (`scope_missing`, nothing stored) unless both `gmail.send` and `gmail.compose` were granted, since Google's granular consent lets the user untick either. `gmail.readonly` is **optional**: it is used now only to read the mailbox's own `users.settings.sendAs` signature, and later for reply/bounce sync (Phase 2); a grant without it connects and sends normally (no `needs_reconnect`), and only signature import is unavailable until the rep reconnects. At connect, when readonly was granted, the exchange's access token is used once for a best-effort signature import (never stored; failure ignored). `gmail.compose` and `gmail.readonly` are Restricted scopes: fine while the consent screen is Internal, Google verification if it ever becomes External. The granted scopes are stored with the token. Only the signed-in owner of an admin-registered mailbox can connect it, and only when the verified id_token has `email_verified`, `hd = ALLOWED_DOMAIN` and an email equal to the mailbox and the session user. The refresh token is encrypted with AES-256-GCM (`GMAIL_TOKEN_ENC_KEY`, 32 bytes, Production only, Vercel *sensitive*), envelope `v1.<iv>.<ct>.<tag>`, with `mailbox_id:email` as authenticated data so ciphertext cannot be moved between rows. It sits in `private.mailbox_oauth_tokens`, which `anon` and `authenticated` cannot see; only `oauth-store.ts` selects it. Each send or draft refreshes explicitly just before `messages.send` / `drafts.create` (10 s timeout, no retry); the access token lives only in that call's closure, and the Gmail client holds no refresh token, so neither is ever retried (both are at-most-once; errors after the refresh are always `GmailSendError`). Tokens, codes and ciphertext are never logged, audited or shown; events carry error codes only. Disconnect revokes at Google (best effort) and always deletes the stored token. **Rotation = set a new key and every OAuth user reconnects (one click).** Reply and bounce sync (Phase 2) needs `gmail.readonly`: mailboxes connected before it was requested need one reconnect (the same one that enables signature import), or move to DWD. DWD is unchanged: the service account already holds `gmail.readonly`, no new scope.
- Engine routes require `Authorization: Bearer ${CRON_SECRET}`; constant-time compare.
- Supabase service-role key server-only; browser uses anon key + RLS.
- Sign-in restricted to `ALLOWED_DOMAIN` by checking the Google `hd` claim in the auth callback (and Workspace OAuth consent screen set to *Internal*).
- Uploads: size/type limits enforced server-side; sheets parsed server-side; attachments in a private bucket (`attachments`), uploaded through short-lived signed upload URLs, verified by content (magic bytes + SHA-256) at finalize, and read with the service role only by the tick (cache warm) and the GC. Files are never served back to the browser.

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
    api/engine/tick/route.ts   api/engine/sync/route.ts   api/engine/gc/route.ts
    u/[token]/route.ts         auth/callback/route.ts
  lib/
    template/   render.ts spintax.ts lint.ts
    import/     parse.ts normalize.ts classify.ts mx.ts
    gmail/      client.ts mime.ts
    attachments/ limits.ts sniff.ts filename.ts store.ts cache.ts upload.ts gc.ts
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
