# Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development (or superpowers:executing-plans). Checkbox steps. TDD. Run `code-reviewer` after each task. Graph rule: `graphify-out/graph.json` exists — use `graphify def/callers/callees/outline NAME` or `graphify query "<q>"` before grep or raw reads; read raw files only at the lines it points to. Run `graphify update .` after code changes.

**Goal:** A rep (first: the admin golu@vigorlaunchpad.com) connects their *own* Workspace mailbox with Google OAuth (`gmail.send`), and the existing engine sends from it under every existing cap, pacing, suppression and at-most-once rule, without domain-wide delegation (DWD). DWD stays the primary, documented mode and is unchanged.

**Architecture:** `mailboxes.auth_mode ('dwd'|'oauth')`. OAuth mailboxes hold one AES-256-GCM-encrypted refresh token in `private.mailbox_oauth_tokens` (schema not granted to `anon`/`authenticated`; RLS on, no policies). App-owned routes `POST /api/gmail/connect` → Google → `GET /api/gmail/callback` (state + PKCE, `access_type=offline`, `prompt=consent`, `login_hint`, `hd`). The tick route loads auth mode + ciphertext per mailbox; `senderFromEnv` dispatches DWD vs OAuth. The OAuth sender refreshes the access token **explicitly, before** the Gmail call, with no retries, then sends with a static access token (client cannot auto-refresh/retry). Refresh failures are `GmailAuthError` (nothing sent): `invalid_grant`-class → mailbox `oauth_status='needs_reconnect'`, message released, tick continues.

**Spec:** `docs/01-PRD.md` R2 (amended below), R6; `docs/02-architecture.md` §1, §3, §4 (R16/R17 table), §6, §7 (amended by Task 7).

> **Amendment (user decision 2026-12-06): Ruling 3 lifted** (and Ruling 2 widened). OAuth mailboxes support Draft mode. Scopes are now exactly `openid email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose`; connect requires both Gmail scopes (`scope_missing` otherwise). `draft_unsupported_oauth` no longer exists: the OAuth sender's `createDraft` calls `users.drafts.create` under the same at-most-once rules as send (token in closure, NO_RETRY, `GmailSendError`, never retried). A mailbox connected before `gmail.compose` was requested gets `needs_reconnect` (`insufficient_scope`) on its first draft-mode message, which is released to `queued`; its send-mode messages keep working. Text below describing send-only behaviour is historical. See `.superpowers/sdd/2026-12-06-gmail-oauth-connect/task-8-brief.md`.

## Rulings

1. **Flow** — Ruling: app-owned OAuth routes, not Supabase `provider_refresh_token` — Supabase only hands the provider refresh token once at sign-in, would force Gmail consent on every rep's sign-in, never refreshes it, and couples sending to the auth provider — cost if wrong: one extra route pair (~150 lines); nothing to undo.
2. **Scope** — Ruling: request exactly `openid email https://www.googleapis.com/auth/gmail.send`; OAuth mailboxes are **send-only** this iteration — `drafts.create` needs `gmail.compose` (a restricted scope that can also read/modify drafts); YAGNI for a self-test — cost if wrong: a rep wanting draft mode on OAuth must reconnect once after we add `gmail.compose`.
3. **Draft mode on OAuth mailboxes** — Ruling: refused at campaign set-up (`setCampaignMode`/builder) and fail-closed in the engine on the claimed message: `failed 'draft_unsupported_oauth'` before any Gmail call (same pattern as `attachments_unsupported_phase1`) — cost if wrong: none; it can only under-send.
4. **Who connects what** — Ruling: only the signed-in owner of an existing `mailboxes` row may connect it, and only when the id_token (verified with `OAuth2Client.verifyIdToken`, audience = our client ID) has `email_verified=true`, `hd = ALLOWED_DOMAIN`, `email = mailboxes.email = profiles.email` of the session user. Admins still create mailbox rows (Admin → Add mailbox, new field *Auth: DWD / Connect Gmail*); connecting never creates a row — keeps "only admin-registered addresses may send" (R2) intact — cost if wrong: one extra admin click per rep.
5. **Warm-up** — Ruling: the callback sets `warmup_started_on = current_date` when `status='warming'` and the mailbox has **no** message in `sent|drafted|sending|unknown`; reconnects never touch it. Ramp [20,40,70,100] and `max_daily ≤ 100` unchanged (`dailyCap` untouched) — an OAuth mailbox can never have sent before its first connect, so day 1 = 20 — cost if wrong: ramp starts a few days late (safe direction).
6. **Storage** — Ruling: new table `private.mailbox_oauth_tokens(mailbox_id pk → mailboxes on delete cascade, google_sub text, refresh_token_enc text, scopes text[], connected_by → profiles, connected_at, updated_at)`; non-secret state on `mailboxes`: `auth_mode text not null default 'dwd' check in ('dwd','oauth')`, `oauth_status text null check in ('connected','needs_reconnect')`, `oauth_error text null` (OAuth error code only), `oauth_connected_at timestamptz`. `revoke all on schema private from public, anon, authenticated`; RLS enabled, zero policies. Reps cannot write `mailboxes` (admin-only policy), so they cannot flip `oauth_status` — cost if wrong: a migration.
7. **Encryption** — Ruling: AES-256-GCM, key `GMAIL_TOKEN_ENC_KEY` (base64, exactly 32 bytes, Production only, Vercel *sensitive*), envelope `v1.<iv b64url 12B>.<ct b64url>.<tag b64url 16B>`, AAD = `mailbox_id + ":" + email` (ciphertext cannot be moved between rows). One key now; the `v1` prefix is the version hook. Rotation = set new key + every OAuth user reconnects (one click) — no keyring (YAGNI) — cost if wrong: add a `v2` keyring later; envelopes already versioned.
8. **Refresh** — Ruling: per-send explicit refresh (`fetch` POST to `https://oauth2.googleapis.com/token`, 10 s timeout, no retry), access token kept only in the `Sender` closure (one send per mailbox per tick), never stored or logged. Gmail is called with `new google.auth.OAuth2()` holding **only** `access_token` (no refresh token → googleapis cannot refresh-and-retry on 401) plus `NO_RETRY` — preserves at-most-once — cost if wrong: ≤100 extra token calls/mailbox/day (negligible).
9. **Error classification** (extends R16/R17; all thrown before `messages.send`, so never `unknown`):
   - token endpoint returns OAuth error `invalid_grant`, `admin_policy_enforced`, `invalid_scope`, or granted scopes lack `gmail.send`, or decrypt/auth-tag failure → `GmailAuthError(code, mailboxScoped=true)` → message released to `queued` (attempt unchanged), `mailboxes.oauth_status='needs_reconnect'`, `oauth_error=code`, event `mailbox.needs_reconnect`, **tick continues** with other mailboxes.
   - `invalid_client` / `unauthorized_client`, token endpoint 5xx/network/timeout → `GmailAuthError(code, mailboxScoped=false)` → existing behaviour: release + **abort `auth`**.
   - missing `GOOGLE_OAUTH_CLIENT_ID/SECRET` or `GMAIL_TOKEN_ENC_KEY` malformed → `GmailConfigError` → existing release + abort `config`.
   - Gmail call errors → unchanged `classifySendError` (5xx/no status → `unknown`, never retried).
   — cost if wrong: a mis-scoped code aborts a tick (safe) or parks one mailbox (safe, visible).
10. **Not connected** — Ruling: `senderFromEnv` throws new `MailboxNotConnected` for `auth_mode='oauth'` with no token or `oauth_status<>'connected'`; `prepare` maps it to new `SkipReason 'not_connected'` **before** claiming (queued messages wait, nothing lost) — cost if wrong: none.
11. **Disconnect** — Ruling: owner or admin; best-effort `POST https://oauth2.googleapis.com/revoke` with the refresh token, then delete the token row and set `oauth_status=null` in one transaction (DB delete happens even if revoke fails). Note: revocation drops the user's whole grant to this OAuth client (shared with sign-in); the Supabase session is unaffected, next sign-in re-consents — cost if wrong: user re-consents at next sign-in.
12. **OAuth client** — Ruling: reuse the existing Web client (same GCP project, consent screen *Internal*); add redirect URI `https://vigor-outreach.vercel.app/api/gmail/callback` (plus `http://localhost:3000/api/gmail/callback` for dev). `redirect_uri` is always built from `APP_BASE_URL`, never from the request host. No preview redirect URIs: previews are dry-run anyway — cost if wrong: separate client later; no data migration.
13. **Production gate** — Ruling: `liveSendingEnabled` unchanged; OAuth mailboxes get the dry-run sender off-production exactly like DWD. Connect/callback work in any env with the env vars, but `GMAIL_TOKEN_ENC_KEY` and the OAuth secret are Production-only, so Preview cannot store tokens — cost if wrong: none.
14. **State/PKCE** — Ruling: `__Host-gmail_oauth` cookie (HttpOnly, Secure, SameSite=Lax, Path=/, Max-Age=600) holding `{state, code_verifier, uid}`; callback requires a session, `uid` match, constant-time state match, deletes the cookie on every outcome; S256 challenge. Login-CSRF is harmless because the granted email must equal the session email — cost if wrong: none.

## Global Constraints

- All CLAUDE.md invariants hold. Specifically: OAuth messages go through the same `prepare` → `buildMime` path (List-Unsubscribe + List-Unsubscribe-Post, plain text, postal address); no tracking; suppression/cooldown re-check unchanged; caps/gaps/ramp untouched (no new code path computes caps); at-most-once: refresh happens before the send and the send client cannot retry; `SENDING_ENABLED`/`VERCEL_ENV` gate unchanged.
- DWD scopes stay exactly `gmail.compose`, `gmail.readonly`. OAuth scopes exactly `openid email gmail.send`.
- Tokens, codes, id_tokens and ciphertext are never logged, audited, returned to the browser, or put in error messages. Logs/events carry error **names/OAuth codes** only.
- `private.mailbox_oauth_tokens` is touched only through `withService`; never via `withUser`/supabase-js.
- Phase 2 note: reply/bounce sync needs `gmail.readonly`; OAuth mailboxes will need a re-consent with that scope or DWD. Out of scope here.

## Review Focus

1. **Refresh-then-send separation** — prove no code path can retry `messages.send` (no refresh token on the send client; `NO_RETRY`), and every refresh failure is `GmailAuthError`/`GmailConfigError`, never `GmailSendError`/unexpected → `unknown`.
2. **Callback identity checks** — email from verified id_token only (not query/user input); `hd`, `email_verified`, session email, mailbox ownership, `gmail.send` granted, `refresh_token` present.
3. **Token invisibility** — `authenticated`/`anon` cannot see schema `private` (int test), no select of `refresh_token_enc` outside `src/lib/gmail/oauth-store.ts`.
4. **Mailbox-scoped vs app-scoped auth errors** — one broken OAuth mailbox must not stop others; a broken client secret must stop everything.
5. **Warm-up reset rule** — first connect resets, reconnect does not.

---

### Task 1: Migration 0008 — auth mode, OAuth status, private token table

**Files:** Create `supabase/migrations/0008_gmail_oauth.sql`, `tests/db/gmail-oauth.int.test.ts`; modify `tests/helpers/db.ts` (resetDb also drops/recreates schema `private`), `src/lib/db/types.ts` (`MailboxAuthMode`, new mailbox fields).

**Interfaces:** columns/table per Rulings 6, 10; `check (auth_mode = 'oauth' or oauth_status is null)`; `revoke all on schema private from public, anon, authenticated; revoke all on all tables in schema private from public, anon, authenticated`; `alter table private.mailbox_oauth_tokens enable row level security` (no policies).

**Tests (int):**
- `authenticated cannot select private.mailbox_oauth_tokens` — `withUser(rep)` and `withUser(admin)` both reject with `42501` (permission denied for schema private).
- `anon has no usage on schema private` — `has_schema_privilege('anon','private','usage') = false`.
- `rep cannot set oauth_status on own mailbox` — update as rep affects 0 rows / RLS error.
- `oauth_status requires auth_mode oauth` — insert dwd row with `oauth_status='connected'` → check violation.
- `deleting mailbox cascades token row`.

### Task 2: Token crypto

**Files:** Create `src/lib/gmail/token-crypto.ts`, `tests/gmail/token-crypto.test.ts`.

**Interfaces:** `encryptToken(plain: string, aad: string, env?: Env): string`; `decryptToken(envelope: string, aad: string, env?: Env): string`; `class TokenDecryptError extends Error` (fixed message, no input echo). Missing/short key → `GmailConfigError('GMAIL_TOKEN_ENC_KEY must be base64 of 32 bytes')`.

**Tests (unit):** `round-trips with same aad`; `fresh iv per call (two encryptions differ)`; `wrong aad → TokenDecryptError`; `tampered ct/tag → TokenDecryptError`; `wrong key → TokenDecryptError`; `unknown version prefix → TokenDecryptError`; `key of 31 or 33 bytes → GmailConfigError`; `error messages never contain plaintext or envelope`.

### Task 3: OAuth sender + error classification in `client.ts`

**Files:** Create `src/lib/gmail/oauth.ts` (token refresh, revoke, auth URL, code exchange, id_token verify); modify `src/lib/gmail/client.ts`; extend `tests/gmail/client.test.ts`; create `tests/gmail/oauth.test.ts`.

**Interfaces:**
- `type MailboxAuth = { mode: 'dwd' } | { mode: 'oauth'; mailboxId: string; status: 'connected' | 'needs_reconnect' | null; refreshTokenEnc: string | null }`
- `class MailboxNotConnected extends Error`
- `GmailAuthError` gains `readonly mailboxScoped: boolean` (default `false`; DWD unchanged).
- `refreshAccessToken(refreshToken: string, env: Env, fetchImpl?: typeof fetch): Promise<{ accessToken: string; scopes: string[] }>` — throws only `GmailAuthError`/`GmailConfigError`.
- `oauthSenderFor(mailboxEmail: string, allowed: Set<string>, auth: Extract<MailboxAuth,{mode:'oauth'}>, env?: Env, fetchImpl?): Sender` — allowlist + `SENDING_ENABLED` checks first (same as DWD), `MailboxNotConnected` if no token/not connected; `createDraft` throws `GmailConfigError('draft_unsupported_oauth')` (defence in depth; engine blocks earlier).
- `senderFromEnv(mailboxEmail, allowed, env?, auth: MailboxAuth = { mode: 'dwd' }): Sender` — dry-run unless `liveSendingEnabled(env)`; then dispatch by `auth.mode`.
- `revokeToken(refreshToken: string, fetchImpl?): Promise<void>` (best-effort, never throws).

**Tests (unit, mocked fetch/googleapis):** `invalid_grant → GmailAuthError mailboxScoped=true`; `admin_policy_enforced → mailboxScoped=true`; `granted scopes without gmail.send → GmailAuthError('insufficient_scope', true)`; `TokenDecryptError → GmailAuthError('token_undecryptable', true)`; `invalid_client → mailboxScoped=false`; `token endpoint 503 / network error / timeout → GmailAuthError('token_endpoint', false)`; `refresh failure means messages.send never called`; `send client has no refresh_token and is called with NO_RETRY`; `Gmail 500 after successful refresh → GmailSendError (ambiguous path unchanged)`; `senderFromEnv returns dry-run for oauth outside production`; `oauth mailbox not in allowed → NotAllowedMailbox before any decrypt`; `not connected → MailboxNotConnected`; `access token never appears in thrown error message/cause`.

### Task 4: Engine + tick route + Test connection

**Files:** modify `src/app/api/engine/tick/route.ts`, `src/lib/engine/tick.ts`, `src/lib/admin/mailboxes.ts`; extend `tests/engine/tick.int.test.ts`, `tests/admin/actions.int.test.ts`.

**Interfaces:**
- Route: one `withService` query `mailboxes m left join private.mailbox_oauth_tokens t` → `Map<email, MailboxAuth>`; `senderFor: (email) => senderFromEnv(email, allowed, process.env, auths.get(email))`.
- `SkipReason` += `'not_connected'`; `prepare` maps `MailboxNotConnected` → skip before claim. `MailboxRow` += `auth_mode`; on claimed message, `auth_mode='oauth' && campaign.mode='draft'` → `failed 'draft_unsupported_oauth'`.
- `record` case `auth`: if `outcome.mailboxScoped` → release message (attempt unchanged), `update mailboxes set oauth_status='needs_reconnect', oauth_error=$code`, audit `mailbox.needs_reconnect {oauth_error}`, return `undefined` (continue); else unchanged (abort `auth`). `Outcome.auth` gains `mailboxScoped`.
- `testMailbox` uses the same `MailboxAuth` loading + `senderFromEnv`-style dispatch; `readable()` adds: `MailboxNotConnected` → "This mailbox is not connected. The owner must click Connect Gmail."; mailbox-scoped `GmailAuthError` → "Google no longer accepts this mailbox's connection (<code>). The owner must reconnect Gmail."; mailbox-scoped auth error in a test also sets `needs_reconnect`.

**Tests (int):** `oauth mailbox without token is skipped not_connected and its message stays queued`; `mailbox-scoped auth error releases message (attempt unchanged), sets needs_reconnect, and the next mailbox still sends in the same tick`; `app-scoped auth error aborts tick 'auth'`; `needs_reconnect mailbox skipped next tick`; `draft campaign on oauth mailbox → failed draft_unsupported_oauth, sender never called`; `oauth send still counts toward sent_today/domain cap and sets next_send_at gap`; `suppressed contact on oauth mailbox → cancelled, sender never called`; `DWD path unchanged (existing tests green)`.

### Task 5: Connect / callback / disconnect

**Files:** Create `src/app/api/gmail/connect/route.ts` (POST), `src/app/api/gmail/callback/route.ts` (GET), `src/app/api/gmail/disconnect/route.ts` (POST) or a server action, `src/lib/gmail/oauth-store.ts`; tests `tests/gmail/oauth-callback.int.test.ts`, extend `tests/gmail/oauth.test.ts`.

**Interfaces:**
- `buildAuthUrl({ state, codeChallenge, loginHint, env }): string` — `client_id`, `redirect_uri = APP_BASE_URL + '/api/gmail/callback'`, `response_type=code`, scopes (Ruling 2), `access_type=offline`, `prompt=consent`, `login_hint`, `hd=ALLOWED_DOMAIN`, `code_challenge_method=S256`.
- `completeConnect(session: AuthUser, params: { code: string; state: string; cookie: string }, deps: { exchange, verifyIdToken, now }): Promise<'connected' | ConnectError>` where `ConnectError = 'state' | 'denied' | 'not_allowed_domain' | 'email_mismatch' | 'no_mailbox' | 'scope_missing' | 'no_refresh_token' | 'config'`.
- `oauth-store.ts`: `saveConnection(c, mailboxId, email, refreshToken, sub, scopes, actorId)` (encrypt, upsert token, `auth_mode='oauth'`, `oauth_status='connected'`, `oauth_error=null`, `oauth_connected_at=now()`, warm-up rule (Ruling 5), audit `mailbox.gmail_connected` with no address/token) — single transaction; `loadAuths(c): Map<string, MailboxAuth>`; `disconnect(c, mailboxId, actor)` → returns the plaintext refresh token for revoke, deletes row, audits `mailbox.gmail_disconnected`.
- Callback redirects to `/?gmail=<result>` (no token data in URL).

**Tests (unit):** `auth URL contains offline, consent, S256, login_hint, hd, exact scopes, redirect from APP_BASE_URL not request host`.
**Tests (int, mocked Google):** `state mismatch → 'state', nothing stored`; `missing/expired cookie → 'state'`; `cookie uid ≠ session uid → 'state'`; `Google error=access_denied → 'denied'`; `id_token hd other domain → not_allowed_domain`; `email_verified false → email_mismatch`; `id_token email ≠ session email → email_mismatch`; `no admin-registered mailbox for that email → no_mailbox`; `mailbox owned by someone else → no_mailbox`; `granted scope lacks gmail.send → scope_missing`; `no refresh_token → no_refresh_token`; `success stores ciphertext ≠ plaintext and decrypts with aad`; `first connect resets warmup_started_on to today; reconnect after a sent message does not`; `reconnect clears needs_reconnect`; `disconnect deletes token, oauth_status null, revoke called; revoke failure still deletes`; `rep cannot disconnect another rep's mailbox; admin can`; `no events payload contains token, code or address`.

### Task 6: UI

**Files:** modify `src/app/(app)/page.tsx` (card "My Gmail": Not connected / Connected since … / Needs reconnect + Connect/Reconnect/Disconnect buttons, shown only when the user owns an `auth_mode='oauth'` mailbox), `src/app/(app)/admin/mailboxes/page.tsx` + `mailbox-actions.tsx` + `actions.ts` (Auth column; Add mailbox field *Auth: Domain-wide delegation / Connect Gmail (owner)*; admin Disconnect), `src/lib/admin/mailboxes.ts` (`AddMailboxInput.authMode`), `src/app/(app)/campaigns/new/mode-step.tsx` + `src/lib/campaign/draft.ts` (`setCampaignMode` rejects `draft` for OAuth mailbox with "Draft mode needs domain-wide delegation; this mailbox is connected with send-only access."). Follow `docs/03-design-system.md`.

**Tests:** `addMailbox stores authMode oauth`; `setCampaignMode draft on oauth mailbox → validation error`; existing UI tests green.

### Task 7: Docs + env

**Files:** `docs/02-architecture.md` (§1 Gmail row: "DWD, or per-user OAuth `gmail.send` (send-only)"; §3 new columns + `private.mailbox_oauth_tokens`; §4 R16 table rows for mailbox-scoped auth error, `not_connected` skip, `draft_unsupported_oauth`; §6 OAuth token paragraph (encryption, AAD, invisibility, revoke, rotation = reconnect); §7 env vars `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GMAIL_TOKEN_ENC_KEY` and redirect URIs), `docs/01-PRD.md` R2 note ("interim: per-user OAuth until DWD is granted; story 12 stays the target"), `docs/runbook.md` (new section "Connect my Gmail", needs_reconnect handling, key rotation = reconnect, go-live sequence below), `.env.example`.

---

## Go-live-for-testing sequence (after Tasks 1–7 merged to `main`)

Owner tags: **[U]** user (dashboards, secrets), **[C]** controller (Claude).

1. **[C]** **Apply migration 0008 FIRST (before merge/deploy: the code reads the new columns; preview deployments share this DB).** Supabase `vajuyiquzeoldcyfrhal`: list applied migrations; apply pending `0001…0008` in order (`supabase db push` or MCP `apply_migration` — migration text contains no secrets). Before 0004: `select vault.create_secret('https://vigor-outreach.vercel.app','app_base_url')`. Ensure `app_settings.allowed_domain='vigorlaunchpad.com'`. Confirm `cron.job` has `engine-tick` active; Data API `public`/`private` not exposed (runbook Step 2.6).
2. **[C]** Open PR `claude/clever-sagan-a7x8u7` → `main`; CI + `code-reviewer` green; merge. Production deploys from `main` with `SENDING_ENABLED=false`.
3. **[U]** Google Cloud console → the existing Web OAuth client → Authorised redirect URIs add `https://vigor-outreach.vercel.app/api/gmail/callback` (keep the Supabase `…supabase.co/auth/v1/callback`). Confirm Gmail API is enabled in that project and the consent screen is *Internal* (add scope `gmail.send` to the consent screen's scope list).
4. **[U]** Vercel → Production env (Sensitive): `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`. Not in Preview. If the existing client's secret is not viewable (Google shows it once), add a second secret in GCP and use it for `GOOGLE_OAUTH_CLIENT_SECRET`; leave the one Supabase Auth uses alone.
5. **[C]** Vercel Production: `APP_BASE_URL=https://vigor-outreach.vercel.app` (not secret). Confirm `SENDING_ENABLED=false`, `ALLOWED_DOMAIN=vigorlaunchpad.com`, `UNSUBSCRIBE_SECRET`, `COMPANY_POSTAL_ADDRESS`, `DATABASE_URL`, `DATABASE_CA_CERT` present (names only; never decrypt values).
6. **[C]** Secrets without displaying them. Values must never appear in a tool-call argument, MCP SQL text, command line echo, or output (tool inputs are shown and logged). Generate into a 0600 file in the scratchpad and pipe:
   - `umask 077; openssl rand -hex 32 > $SCRATCH/cron_secret; openssl rand -base64 32 > $SCRATCH/token_key`
   - `vercel env add CRON_SECRET production --sensitive < $SCRATCH/cron_secret`; `vercel env add GMAIL_TOKEN_ENC_KEY production --sensitive < $SCRATCH/token_key`
   - Vault (value passed as a psql variable read from the file, never inline): `psql "$DATABASE_URL" -v s="$(cat $SCRATCH/cron_secret)" -c "select vault.create_secret(:'s', 'cron_secret')" -o /dev/null` (or `vault.update_secret` if it exists).
   - `shred -u $SCRATCH/cron_secret $SCRATCH/token_key`. Verify only by name: `select name from vault.decrypted_secrets where name='cron_secret'`.
   - Precondition: Vercel CLI authenticated (`VERCEL_TOKEN`) and a `DATABASE_URL` reachable from the controller. If either is missing, **stop and hand this step to the user** (they generate with `openssl rand` in their own terminal and paste into Vercel + Supabase SQL editor); do not fall back to MCP tools with the literal value.
7. **[U]** Supabase Auth → URL Configuration: Site URL `https://vigor-outreach.vercel.app`; Redirect URLs add `https://vigor-outreach.vercel.app/auth/callback`; remove the old branch-preview Site URL.
8. **[C]** Redeploy Production (env changes need it). Verify: `POST /api/engine/tick` without auth → 401 (before `CRON_SECRET` is set the tick returns 500 `not_configured`; once set, with `SENDING_ENABLED=false`, 200 with `"aborted":"config"`; `net._http_response` shows it each minute, no secret needed to read). Check Vercel Deployment Protection does not cover the production domain (else pg_net gets 401 from Vercel).
9. **[U]** Sign in on the prod domain. **[C]** confirm `profiles.role='admin'` for golu@vigorlaunchpad.com. **[U]** Admin → Mailboxes → Add mailbox: `golu@vigorlaunchpad.com`, owner self, status **Warming**, Auth **Connect Gmail**, max_daily 100. **[U]** Dashboard → **Connect Gmail** → consent. **[C]** verify `oauth_status='connected'`, `warmup_started_on=today`, token row count = 1 (never select the ciphertext). Ensure no other mailbox rows exist and no other campaigns are scheduled.
10. **[U]** Test connection with `SENDING_ENABLED=false` → "dry run". **[U]** set `SENDING_ENABLED=true` (Production) → **[C]** redeploy → **[U]** Test connection → real "connection test" mail in own inbox.
11. **Safe first test [U]:** import 2–3 contacts that are the user's own addresses (e.g. a personal Gmail, an Outlook address, a mail-tester.com address); template with signature; campaign mode **Send** (draft is refused for OAuth), inside the window. Day-1 cap 20; 3 messages ≈ 1–2 min with the gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12). Check: inbox placement, Show original SPF/DKIM/DMARC PASS, List-Unsubscribe shown, plain text + postal address present, one-click unsubscribe adds a suppression row; campaign shows 0 failed / 0 unknown.
12. **[U]** Afterwards set `SENDING_ENABLED=false` + **[C]** redeploy until the next deliberate test (the cron is live every minute). Test contacts are now in the 90-day cooldown (expected).

## Manual-only verification

Real Google consent screen and Workspace policy (`admin_policy_enforced` if admins restrict third-party Gmail access), real refresh after hours/days, `invalid_grant` after the user revokes at myaccount.google.com/permissions (expect `needs_reconnect` and released message), real send + headers/SPF/DKIM/DMARC, Disconnect revokes at Google, tick end-to-end via pg_cron.

## Risks

- Workspace "App access control"/session-length policies can block consent or expire refresh tokens → surfaces as `needs_reconnect`, never as a duplicate.
- Preview deployments sharing the production database could dry-run real queued messages if a tick is triggered there; the cron targets only the Vault `app_base_url` (prod) and Preview has no `CRON_SECRET` — keep it that way.
- DNS (SPF/DKIM 2048/DMARC) is still PRD hard dependency Q2; do step 11 only after `dig` checks pass.
- `GMAIL_TOKEN_ENC_KEY` loss = all OAuth users reconnect (acceptable); leak + DB leak = send-as for connected users until revoked → rotate key, disconnect all, users reconnect.
