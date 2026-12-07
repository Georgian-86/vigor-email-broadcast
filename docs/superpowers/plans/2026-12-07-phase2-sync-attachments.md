# Vigor Outreach — Phase 2a: reply & bounce sync, circuit breaker, attachments

Implements PRD R12, R9c, R10 (reply side) and R7. Follow-up sequences (R11) are **not** in this plan: they build on the sync shipped here. Decisions come from the architect-advisor memo of 2026-12-07; where the memo was silent the rulings below are marked *(controller)*.

## Rulings

- **S1 Read scope required.** `gmail.readonly` joins the connect scopes; connect stores nothing unless send, compose and readonly were all granted. In live mode (`liveSendingEnabled`) the tick parks an OAuth mailbox whose stored scopes lack readonly (`needs_reconnect`, `oauth_error='read_scope_missing'`) and skips it. Sending blind without bounce detection is the risk R9c exists to prevent.
- **S2 Freshness gate.** In live mode the tick skips (`sync_stale`) any mailbox whose `last_synced_at` is null or older than 60 min, so a silently broken sync cannot switch the breaker off.
- **S3 Sync = `messages.list` with `q`**, not the history API. Cursor `after:` = `last_synced_at − 1 h`, clamped to ≥ now − 7 d (7 d on first run). `last_synced_at` only advances after a mailbox is fully processed.
- **S4 Three passes per mailbox, bounces first:** (a) `from:(mailer-daemon OR postmaster)` fetched `format=raw`; (b) `subject:unsubscribe -from:me` (metadata) — From must be a contact this mailbox emailed → unsubscribe; (c) `-from:me -in:sent -in:drafts` — only ids whose threadId matches one of this mailbox's sent/drafted `messages.gmail_thread_id` are fetched (`format=full`). No From-address fallback for replies.
- **S5 Auto-replies** (`Auto-Submitted` ≠ `no`, `X-Autoreply`, `X-Autorespond`, `Precedence: auto_reply|bulk|junk` (not `list`: Google Group replies carry it), subject prefixes "Automatic reply", "Out of Office", "Autoreply", "Auto:") are recorded as processed, no state change. Messages from mailer-daemon/postmaster never count as replies.
- **S6 Bounces:** `Status: 5.x.x` in the delivery-status part = hard; `4.x.x` = soft (event only). Fallback without a Status line: `X-Failed-Recipients` + subject containing "Failure" = hard, "Delay" = soft; else event `bounce.unparsed`. Match order: embedded `Message-ID: <uuid@ALLOWED_DOMAIN>` → same threadId → failed recipient sent to by this mailbox within 30 d. The failed recipient must equal the matched message's contact email.
- **S7 Status precedence** unsubscribed > bounced > replied > contacted > new; no write lowers a status. (Resolves backlog Task 8 M2: `unsubscribe()` may overwrite `bounced`, a bounce never overwrites `unsubscribed`.)
- **S8 R10 keywords** (first 4 KB of the reply's text): "unsubscribe", "remove me", "stop emailing" → `unsubscribe(email, 'reply')`; "not interested" → event `reply.flagged` only.
- **S9 Idempotency:** `sync_processed (mailbox_id, gmail_message_id)` pk; one transaction per inbound message; `insert … on conflict do nothing returning` gates the effects. Rows older than 30 d pruned. Overlapping runs excluded by a 5-min lease on `mailboxes.sync_lease_until` (conditional UPDATE, never session locks). Sync only cancels `queued` messages, never `sending`.
- **S10 Breaker** (after each mailbox's sync): denominator = `status='sent'` with `sent_at > coalesce(breaker_reset_at,'-infinity')` (`unknown` and `drafted` excluded: diluting fails open); numerator = `bounced_at` set on any message of the mailbox in the same window. Trip on ≥ 3 bounces among the last 50 sends, or ≥ 30 sends in 7 d with bounce rate > 3 %. Trip → `status='paused'`, `paused_reason='breaker:3_of_50'|'breaker:rate_7d'`, event `mailbox.breaker_tripped`. Admin unpause needs a reason, is audited and sets `breaker_reset_at=now()`.
- **S11 Sync route** `/api/engine/sync`, same CRON_SECRET check (shared helper), cron `3-59/10 * * * *` (migration 0010, guarded like 0004). Runs only when `VERCEL_ENV='production'`, independent of `SENDING_ENABLED`; elsewhere returns `{skipped:'not_production'}`. Stalest mailbox first, no new mailbox after 45 s, ≤ 100 `messages.get` per mailbox per run. A 401/403 on a read parks the OAuth mailbox (`needs_reconnect`); errors otherwise recorded in `mailboxes.sync_error` (code only).
- **A1 Upload never passes through Vercel.** `requestAttachmentUpload` (campaign `draft`, owner, ≤ 3 files, ≤ 10 MB total, PDF/PNG/JPG/DOCX by declared type and extension) returns a Storage signed upload URL for `<campaign_id>/<uuid>`; `confirmAttachment` downloads the object with the service role, checks real size and magic bytes (`%PDF-`, PNG signature, `FFD8FF`, DOCX = safe ZIP containing `word/document.xml`), and inserts the row under `campaigns … for update`, re-checking count and total. Any failure deletes the object.
- **A2 Bucket `attachments`**, private, 10 MB `file_size_limit`, allowed mime types; created by a guarded migration (skipped on plain Postgres). No storage policies for `authenticated`.
- **A3 Warning only, no "send as link"** (departs from PRD R7: a hosted link is a public surface and counts toward the 2-link lint). Scheduling a campaign with attachments requires the rep to acknowledge that attachments on a first touch reduce inbox placement. Attachments freeze once scheduled.
- **A4 Send time:** download after T1 commits, before the Gmail call (never inside the domain-cap lock), 15 s timeout, size must equal `size_bytes` and the magic bytes must still match the type. Download/size/MIME failure is pre-Gmail: release to `queued`, `due_at = now + 5 min`, `attempt + 1`, `failed 'attachment_unavailable'` on the 3rd attempt; the tick continues. *(controller)* A campaign with attachments is not started after 20 s of tick wall time (released, `deferred 'attachment_deadline'`) so the 60 s function limit is not hit mid-send.
- **A5 Gmail upload:** messages with attachments go through multipart media upload (`message/rfc822`, never resumable, no retry); others keep `raw`.
- **P1 Pre-fixes:** OAuth-mailbox non-rate 401/403 send rejections park the mailbox instead of aborting the tick; `alter default privileges` revokes Data API grants on future tables; attachment filename (no CR/LF, ≤ 100 chars) and content-type allowlist in `buildMime`.

## Global constraints

CLAUDE.md invariants hold. Logs and events carry ids and codes only — never addresses, subjects or bodies. `sync_processed` stores no subjects or addresses. Tests inject a fake `MailboxReader` and an in-memory `AttachmentStore`; nothing in tests touches Google or Storage.

## Tasks

### Task 0: Pre-fixes (P1, S7)
`record()` rejected 401/403 on an OAuth mailbox → `parkForReconnect(code 'gmail_401'|'gmail_403')`, tick continues. `buildMime` attachment checks. Status precedence in `unsubscribe` documented and tested.

### Task 1: Migration 0009
`sync_processed`; `mailboxes.last_synced_at, sync_error, sync_lease_until, breaker_reset_at`; `messages.bounced_at` + partial index; `alter default privileges … revoke`. RLS on, zero policies, revoked from anon/authenticated.

### Task 2: Read scope + parking + freshness gate (S1, S2)
`READ_SCOPE` in `CONNECT_SCOPES`; connect requires it; tick parks/skips in live mode; Overview card copy for `read_scope_missing`.

### Task 3: MailboxReader + pure classifiers (S4–S6, S8)
`src/lib/gmail/reader.ts` (OAuth + DWD readers, `list`, `get`); `src/lib/sync/classify.ts`: `isAutoReply`, `parseBounce` (raw DSN), `replyKeyword`. Fixture-driven unit tests.

### Task 4: Sync apply (S3, S4, S7, S9)
`src/lib/sync/sync.ts` `runSync(deps)`; `unsubscribeWith(c, …)` refactor; integration tests for reply, auto-reply, hard/soft bounce, mailto unsubscribe, idempotency, lease, cursor.

### Task 5: Breaker + unpause (S10)
`src/lib/engine/breaker.ts`; admin unpause requires a reason and resets the window.

### Task 6: Sync route + cron 0010 (S11)

### Task 7: Bucket + upload/confirm/remove actions (A1, A2)
`src/lib/attachments/{store,validate,actions}.ts`; migration 0011 bucket.

### Task 8: Wizard upload UI + schedule acknowledgement (A3)

### Task 9: Tick attachments + media upload (A4, A5)
Remove `attachments_unsupported_phase1` here and in `scheduleCampaign`.

### Task 10: Docs
Architecture §3/§4/§6/§7, PRD R2/R7 notes, runbook (consent screen readonly, reconnect, cron 0010, bucket), backlog.

## Review focus
At-most-once (nothing past T1 retried; attachment release only before Gmail), fail-closed parsing (unparsed bounce = no action), no PII in events, lease correctness, breaker never fails open.

## Manual-only verification
Real Gmail DSN shapes from googlemail.com and Outlook, real auto-replies, consent screen listing readonly, reconnect flow, Storage signed upload from the browser, a 9 MB DOCX media upload.
