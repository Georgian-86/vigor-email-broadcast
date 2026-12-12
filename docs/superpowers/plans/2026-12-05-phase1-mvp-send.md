# Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A rep can sign in, upload a CSV/XLSX, write a templated email, choose draft-or-send, schedule it, and the engine delivers it from their Gmail at a safe pace with one-click unsubscribe.

**Architecture:** Next.js (App Router) on Vercel; Supabase Postgres/Auth/Storage; pure, unit-tested `src/lib/*` modules; `pg_cron` → `/api/engine/tick` every minute claims at most one due message per mailbox and sends it through the Gmail API with a domain-wide-delegated service account.

**Tech Stack:** Next.js 15, TypeScript strict, Tailwind + shadcn/ui, Supabase (CLI, supabase-js, pg_cron, pg_net), googleapis, nodemailer MailComposer, papaparse, SheetJS (CDN), zod, date-fns-tz, Vitest, Playwright.

**Design:** `docs/03-design-system.md` (binding for all UI in Tasks 5.5, 6, 11, 12).

**Spec:** `docs/01-PRD.md` (requirements R1–R3, R5, R6, R8, R9 a/b/d/e, R10, R14) and `docs/02-architecture.md` (binding design). Phase 2 (R4 dedupe UI, R7, R9c breaker + ramp UI, R11, R12) and Phase 3 (R13, P1) get their own plans.

## Global Constraints

- Node 22 LTS (Node 20 is EOL since 2026-04-30); TypeScript `strict: true`; no `any` in `src/lib`.
- Emails stored `trim().toLowerCase()`.
- Hard per-mailbox max **100/day**; `DOMAIN_DAILY_CAP` default **500**; warm-up `RAMP = [20, 40, 70, 100]` by week.
- Random gap between sends per mailbox: **90–300 s** default. *Superseded 2026-12-12 (Task 11): gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12).*
- Every outgoing message carries `List-Unsubscribe` (mailto + https) and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, a plain-text part, an opt-out line, and `COMPANY_POSTAL_ADDRESS`.
- No tracking pixels, no link rewriting — ever.
- Gmail scopes exactly: `gmail.compose`, `gmail.readonly`.
- Delivery is **at-most-once**: never auto-retry a message that may have reached Gmail.
- `SENDING_ENABLED=false` → engine logs instead of calling Gmail (default in local & preview).
- Import limits: ≤ 5 MB, ≤ 5,000 rows, `.csv/.xlsx/.xls`.
- Every state change writes an `events` row via `audit()`.

## Review Focus

1. **Excel quirks** — XLSX with leading blank rows, merged header cells, BOM-prefixed CSV, `;`-delimited CSV, emails with `mailto:` prefix or trailing spaces → should still import correctly (tests in Task 5).
2. **Name casing/whitespace** — `"  JOHN "` as first name → greeting renders `John`, not `  JOHN ` (Task 4 `titleCaseName`).
3. **Window across midnight / DST** — campaign tz `America/New_York` on DST change day; window 09:30–17:30 must use local wall-clock (Task 9).
4. **Crash mid-send** — row stuck in `sending` must become `unknown`, never re-sent (Task 10).
5. **Unsubscribe arriving while a message is queued** — the suppression re-check at send time must cancel it (Task 10).

---

### Task 1: Project scaffold, CI, Supabase init

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `.env.example`, `.github/workflows/ci.yml`, `supabase/config.toml`, `tests/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `typecheck`, `lint`, `test`, `test:e2e`; path alias `@/* → src/*`.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`; `npx shadcn@latest init -d`; add vitest, @vitest/coverage-v8, zod, @supabase/supabase-js, @supabase/ssr, googleapis, nodemailer, @types/nodemailer, papaparse, @types/papaparse, date-fns, date-fns-tz, disposable-email-domains; `npm i https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`.
- [ ] **Step 2:** Write `tests/smoke.test.ts`: `expect(1 + 1).toBe(2)`; run `npm test` → PASS.
- [ ] **Step 3:** `.env.example` lists every var in architecture §7 with `SENDING_ENABLED=false`, `DOMAIN_DAILY_CAP=500`.
- [ ] **Step 4:** CI workflow on push/PR: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`.
- [ ] **Step 5:** `npx supabase init`. Run `npm run build` → succeeds.
- [ ] **Step 6:** Commit `chore: scaffold next.js app, vitest, CI, supabase`.

### Task 2: Database schema, RLS, SQL functions

**Files:**
- Create: `supabase/migrations/0001_core.sql`, `supabase/migrations/0002_rls.sql`, `supabase/migrations/0003_engine_fns.sql`, `supabase/seed.sql`, `src/lib/db/types.ts` (generated), `src/lib/db/server.ts`, `src/lib/db/browser.ts`, `tests/db/engine-fns.int.test.ts`

**Interfaces:**
- Produces: all tables/enums in architecture §3; `claim_next_message(p_mailbox uuid) returns messages`; `sent_today(p_mailbox uuid, p_tz text) returns int` (counts `sent` + `drafted` since local midnight); `domain_sent_today(p_tz text) returns int`; `mark_stale_sending_unknown(p_minutes int default 10) returns int`; trigger `handle_new_user` inserting `profiles(role='rep')`.
- `createServiceClient(): SupabaseClient<Database>` (server only), `createServerClient()` (cookie session), `createBrowserClient()`.

- [ ] **Step 1: Write failing integration tests** (`*.int.test.ts`, run against `supabase start`):
  - `claim_next_message returns the oldest due queued row and sets status 'sending'`
  - `two concurrent claims on the same mailbox never return the same row` (Promise.all of 2 calls with 1 queued row → exactly one non-null)
  - `claim_next_message ignores rows with due_at in the future`
  - `mark_stale_sending_unknown moves rows claimed > 10 min ago to 'unknown'` (expect return `1`)
  - `mailboxes.max_daily check rejects 101`
  - `suppressions unique(kind, value) rejects duplicate`
- [ ] **Step 2:** `npx supabase start && npm run test:int` → FAIL (relations missing).
- [ ] **Step 3:** Write migrations per architecture §3. RLS per §3 (reps own rows via `owner_id = auth.uid()`; admin via `exists(select 1 from profiles where id=auth.uid() and role='admin')`). Engine functions `security definer`, `revoke execute … from anon, authenticated`.
- [ ] **Step 4:** `npx supabase db reset && npm run test:int` → PASS. `npx supabase gen types typescript --local > src/lib/db/types.ts`.
- [ ] **Step 5:** Commit `feat(db): core schema, RLS, engine claim functions`.

### Task 3: Auth — Google sign-in restricted to company domain

**Files:**
- Create: `src/lib/auth/domain.ts`, `src/app/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/middleware.ts`, `src/lib/auth/require.ts`, `tests/auth/domain.test.ts`

**Interfaces:**
- Produces: `isAllowedUser(claims: { email?: string; hd?: string }, allowedDomain: string): boolean`; `requireUser(): Promise<{ id: string; email: string; role: 'rep'|'admin' }>`; `requireAdmin()` (throws 403).

- [ ] **Step 1: Tests:** `isAllowedUser({email:'a@vigor.com', hd:'vigor.com'}, 'vigor.com') === true`; `hd` missing → `false`; `email:'a@vigor.com.evil.io', hd:'vigor.com.evil.io'` → `false`; uppercase `'A@VIGOR.COM'`, `hd:'VIGOR.COM'` → `true`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (compare `hd` exactly and email suffix `@${domain}`). Callback exchanges code, checks `isAllowedUser` against `user.user_metadata.custom_claims.hd`/`identities[0].identity_data.hd`; on failure signs out and redirects `/login?error=domain`. Middleware redirects unauthenticated users to `/login`, except `/u/*`, `/api/engine/*`, `/auth/*`.
- [ ] **Step 4:** Tests PASS; manual: non-domain Google account sees "Use your Vigor Google account".
- [ ] **Step 5:** Commit `feat(auth): domain-restricted Google sign-in`.

### Task 4: Template engine — placeholders, fallbacks, spintax, lint

**Files:**
- Create: `src/lib/template/render.ts`, `src/lib/template/spintax.ts`, `src/lib/template/lint.ts`, `tests/template/*.test.ts`

**Interfaces:**
- Produces:
  - `extractPlaceholders(tpl: string): string[]` (field names, deduped, without fallbacks)
  - `renderTemplate(tpl: string, vars: Record<string,string|undefined>, opts: { seed: string }): { output: string; missing: string[] }`
  - `expandSpintax(text: string, rng: () => number): string`
  - `seededRng(seed: string): () => number` (deterministic, so preview == sent for same message id)
  - `titleCaseName(s: string): string`
  - `lintTemplate(subject: string, body: string): LintIssue[]` where `LintIssue = { code: 'too_many_links'|'url_shortener'|'image'|'all_caps'|'spam_phrase'|'missing_placeholder_fallback'; severity: 'warn'|'error'; message: string }`

- [ ] **Step 1: Tests:**
  - `renderTemplate('Hi {{first_name}}', {first_name:'Asha'})` → `{output:'Hi Asha', missing:[]}`
  - `renderTemplate('Hi {{first_name|there}}', {first_name:''})` → `'Hi there'`, missing `[]`
  - `renderTemplate('Hi {{first_name}}', {})` → missing `['first_name']`
  - `{{ company }}` (spaces) resolves; keys case-insensitive (`{{Company}}` ↔ `company`)
  - `expandSpintax('{Hi|Hello} {a|{b|c}}', rng)` returns one of the valid combos; nested supported; `'{{x}}'` placeholders untouched by spintax
  - same seed → same output; different seeds over 50 runs → ≥ 2 distinct outputs
  - `titleCaseName('  JOHN ')==='John'`, `titleCaseName("o'neil")==="O'Neil"`, `titleCaseName('mary-jane')==='Mary-Jane'`
  - lint: 3 links → `too_many_links` warn; `bit.ly/x` → `url_shortener` warn; `<img` → `image` warn; `FREE!!!` / `100% guaranteed` → `spam_phrase` warn
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; render order: spintax first (seeded) then placeholders; `first_name`/`last_name` values pass through `titleCaseName`. Spam phrase list in `lint.ts` as a const array (~40 phrases).
- [ ] **Step 4:** PASS. **Step 5:** Commit `feat(template): placeholders, fallbacks, spintax, lint`.

### Task 5: Import — parse, normalise, classify

**Files:**
- Create: `src/lib/import/parse.ts`, `src/lib/import/normalize.ts`, `src/lib/import/classify.ts`, `src/lib/import/mx.ts`, `tests/import/*.test.ts`, `tests/fixtures/{basic.csv,semicolon.csv,bom.csv,leading-blank.xlsx,merged-header.xlsx}`

**Interfaces:**
- Produces:
  - `parseSheet(buf: Buffer, filename: string): { headers: string[]; rows: Record<string,string>[] }` — throws `ImportError('too_large'|'too_many_rows'|'unsupported_type'|'no_header')`
  - `suggestMapping(headers: string[]): Partial<Record<'email'|'first_name'|'last_name'|'company', string>>` (matches `email`, `e-mail`, `Email Address`, `First Name`, `Company Name`, `Organisation`…)
  - `normalizeEmail(raw: string): string | null` (strips `mailto:`, `<>`, whitespace; lower-case; returns null if invalid)
  - `classifyRow(email: string): 'ok'|'invalid'|'role'|'disposable'`
  - `checkMx(domains: string[], resolver?: (d: string) => Promise<unknown[]>): Promise<Map<string, boolean>>` (concurrency 10, 3 s timeout each, cache per call)

- [ ] **Step 1: Tests:** each fixture parses to the same 3 rows with correct headers; BOM stripped from first header; `;` delimiter auto-detected; leading blank rows skipped; 5,001-row CSV → `too_many_rows`; `.pdf` → `unsupported_type`; `normalizeEmail(' Mailto:John@ACME.com ')==='john@acme.com'`; `normalizeEmail('john@')===null`; `classifyRow('info@acme.com')==='role'`; `classifyRow('x@mailinator.com')==='disposable'`; `checkMx` with fake resolver rejecting `nomx.test` → map has `false` for it.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (papaparse `delimiter: ''` auto, `skipEmptyLines: 'greedy'`; SheetJS `sheet_to_json(ws, {header:1, defval:''})` then first non-empty row = header).
- [ ] **Step 4:** PASS. **Step 5:** Commit `feat(import): csv/xlsx parsing, normalisation, classification, MX`.

### Task 5.5: Design system tokens, UI primitives, app shell

**Files:**
- Create: `src/app/globals.css` (replace), `src/app/fonts.ts`, `src/components/ui/{button,input,textarea,select,field,badge,status-badge,table,stat,meter,stepper,tabs,dialog,alert-dialog,toast,tooltip,dropzone,empty-state,skeleton,callout}.tsx`, `src/components/shell/{app-shell,sidebar,quota-card,page-header,theme-toggle}.tsx`, `src/app/(app)/layout.tsx`, `src/app/(app)/page.tsx` (Overview placeholder with real empty state), `tests/design/contrast.test.ts`, `tests/design/tokens.test.ts`, `e2e/visual.spec.ts`
- Modify: `src/app/layout.tsx`, `src/app/login/page.tsx`, `src/app/login/login-button.tsx` (restyle to the system)

**Interfaces:**
- Consumes: `requireUser()` (Task 3) for the shell's user menu and role-gated Admin nav; `sent_today(mailbox, tz)` + `dailyCap` are NOT available yet, so `QuotaCard` takes props `{ sent: number; cap: number; status: 'warming'|'active'|'paused' } | null` and renders "No mailbox connected" when null.
- Produces: every component in `docs/03-design-system.md` §3 inventory, exported from `src/components/ui/<name>.tsx`; `AppShell({ user, quota, children })`; `PageHeader({ title, description?, actions? })`; `StatusBadge({ kind: 'message'|'campaign'; status })`; tokens as CSS vars + Tailwind v4 `@theme inline` names (`bg-bg`, `bg-surface-1..3`, `text-text`, `text-muted`, `text-faint`, `border-border`, `bg-accent`, `text-accent-text`, …).

- [ ] **Step 1: Failing tests:** `contrast.test.ts` parses `globals.css` token values for both themes and asserts every pair in design §2.1 meets 4.5:1 (text) / 3:1 (border-strong, focus ring vs bg); `tokens.test.ts` greps `src/components` and `src/app` for `#[0-9a-fA-F]{3,6}` and arbitrary Tailwind values (`-\[`) and expects none.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement tokens (dark default via `:root`, light via `[data-theme=light]`, `next-themes` NOT required — a tiny cookie-based toggle), fonts via `geist` package, Radix primitives (`@radix-ui/react-{dialog,alert-dialog,tabs,select,tooltip,toast}`), CVA variants, all states from §3. Shell per §2.4 with logo rule from §2.1.
- [ ] **Step 4:** Tests PASS; `npm run build` passes; Playwright `e2e/visual.spec.ts` (dev auth bypass, `SENDING_ENABLED=false`) captures login, shell+Overview empty state at 1440×900 and 390×844 in dark and light into `e2e/__screenshots__/`.
- [ ] **Step 5:** Commit `feat(ui): design tokens, primitives, app shell`.

### Task 6: Contacts import flow + suppression check (UI + server action)

**Files:**
- Create: `src/app/(app)/contacts/import/page.tsx`, `src/app/(app)/contacts/import/actions.ts`, `src/lib/import/preview.ts`, `src/lib/audit.ts`, `tests/import/preview.int.test.ts`

**Interfaces:**
- Consumes: Task 2 tables, Task 5 functions.
- Produces: `audit(type: string, entity: string, entityId: string, payload?: object, actorId?: string): Promise<void>`; `buildImportPreview(rows, mapping, ownerId): Promise<ImportPreview>` where `ImportPreview = { new: Row[]; alreadyContacted: (Row & { by: string; at: string })[]; suppressed: (Row & { reason: string })[]; invalid: (Row & { reason: 'invalid'|'role'|'disposable'|'no_mx'|'duplicate_in_file' })[] }`; server action `confirmImport(previewId, campaignId?)` upserting `contacts` (never overwriting another rep's `last_contacted_*`).

- [ ] **Step 1: Int tests:** suppressed email → in `suppressed`; suppressed **domain** `acme.com` suppresses `x@acme.com`; contact with `last_contacted_at` 10 days ago by another rep → `alreadyContacted` with that rep's name; 200 days ago → `new` (cooldown 90); duplicate row in file → second copy `duplicate_in_file`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement preview + UI: upload → column-mapping step (prefilled by `suggestMapping`) → 4-tab summary with counts → confirm. Write `events('contacts.imported')`.
- [ ] **Step 4:** PASS; manual run with `tests/fixtures/basic.csv`. **Step 5:** Commit `feat(contacts): import flow with dedupe + suppression preview`.

### Task 7: Gmail client + MIME builder

**Files:**
- Create: `src/lib/gmail/mime.ts`, `src/lib/gmail/client.ts`, `tests/gmail/mime.test.ts`, `tests/gmail/client.test.ts`

**Interfaces:**
- Produces:
  - `buildMime(m: OutgoingMail): Promise<string>` → base64url raw, where `OutgoingMail = { from: { name: string; email: string }; to: string; subject: string; text: string; html?: string; unsubscribeUrl: string; unsubscribeMailto: string; inReplyTo?: string; references?: string; messageId: string; attachments?: { filename: string; contentType: string; content: Buffer }[] }`
  - `interface Sender { send(raw: string, threadId?: string): Promise<{ id: string; threadId: string }>; createDraft(raw: string, threadId?: string): Promise<{ id: string; messageId: string; threadId: string }>; }`
  - `gmailSenderFor(mailboxEmail: string, allowed: Set<string>): Sender` — throws `NotAllowedMailbox` if not in `allowed`; uses `google.auth.JWT({ email, key, scopes:[compose, readonly], subject: mailboxEmail })`.
  - `dryRunSender(log: (e: object) => void): Sender` used when `SENDING_ENABLED !== 'true'`.

- [ ] **Step 1: Tests:** decoded MIME contains `List-Unsubscribe: <mailto:…>, <https://…>`, `List-Unsubscribe-Post: List-Unsubscribe=One-Click`, `Message-ID: <…>`, `multipart/alternative` when html given, `In-Reply-To`/`References` when provided, attachment part with filename; no `<img` injected; `gmailSenderFor('x@evil.com', new Set(['a@vigor.com']))` throws `NotAllowedMailbox`; client calls `users.messages.send` with `{ userId:'me', requestBody:{ raw, threadId } }` (googleapis mocked).
- [ ] **Step 2:** FAIL. **Step 3:** Implement with `MailComposer(...).compile().build()`. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(gmail): MIME builder with unsubscribe headers, DWD sender`.

### Task 8: Unsubscribe — token + public endpoint

**Files:**
- Create: `src/lib/unsubscribe/token.ts`, `src/app/u/[token]/route.ts`, `src/app/u/[token]/done/page.tsx`, `tests/unsubscribe/token.test.ts`, `tests/unsubscribe/route.int.test.ts`

**Interfaces:**
- Produces: `makeUnsubToken(email: string, secret: string): string`; `verifyUnsubToken(token: string, secret: string): string | null` (returns email); `unsubscribe(email: string, source: 'one_click'|'link'|'reply'|'manual'): Promise<void>` (insert suppression `unsubscribe`, cancel queued `messages`, set `campaign_contacts`/`contacts` status, audit).

- [ ] **Step 1: Tests:** round-trip returns email; tampered token → `null`; token for other secret → `null`; `POST /u/:token` (body `List-Unsubscribe=One-Click`) → 200 and suppression row exists and queued message for that contact becomes `cancelled`; `GET /u/:token` → renders confirm page with button (no state change on GET, to defeat link-scanners); second POST is idempotent.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (HMAC-SHA256, `timingSafeEqual`). **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(unsubscribe): RFC 8058 one-click endpoint`.

### Task 9: Pacing — caps, warm-up, windows, gaps

**Files:**
- Create: `src/lib/engine/pacing.ts`, `tests/engine/pacing.test.ts`

**Interfaces:**
- Produces:
  - `dailyCap(m: { status: 'warming'|'active'|'paused'; max_daily: number; warmup_started_on: string | null }, today: Date): number` — paused → 0; warming → `min(max_daily, RAMP[min(weeks,3)])`
  - `isWithinWindow(now: Date, c: { timezone: string; window_start: string; window_end: string; send_days: number[] }): boolean`
  - `nextWindowStart(now: Date, c): Date`
  - `nextGapSeconds(min: number, max: number, rng?: () => number): number`
  - `canSend(args: { sentToday: number; cap: number; domainSentToday: number; domainCap: number; now: Date; nextSendAt: Date | null }): { ok: true } | { ok: false; reason: 'cap'|'domain_cap'|'gap' }`

- [ ] **Step 1: Tests:** warming day 0 → 20, day 8 → 40, day 15 → 70, day 30 → 100, `max_daily: 50` day 30 → 50, paused → 0; `isWithinWindow` true at 10:00 NY Tue, false at 18:00 NY, false Saturday, correct on 2026-03-08 (DST) at 09:45 NY; `nextWindowStart` from Fri 18:00 → Mon 09:30 NY; gap always in [90,300]; `canSend` returns `domain_cap` when domain at 500.
- [ ] **Step 2:** FAIL. **Step 3:** Implement with `date-fns-tz` (`toZonedTime`, `fromZonedTime`). **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(engine): pacing, warm-up ramp, sending windows`.

### Task 10: Engine tick (claim → check → render → send → record)

**Files:**
- Create: `src/lib/engine/tick.ts`, `src/app/api/engine/tick/route.ts`, `supabase/migrations/0004_cron.sql`, `tests/engine/tick.int.test.ts`

**Interfaces:**
- Consumes: `claim_next_message`, `sent_today`, `domain_sent_today`, `mark_stale_sending_unknown` (Task 2); `renderTemplate` (4); `buildMime`, `Sender` (7); `makeUnsubToken` (8); pacing (9); `audit` (6).
- Produces: `runTick(deps: { db: SupabaseClient; senderFor: (email: string) => Sender; now: () => Date; rng: () => number }): Promise<TickResult>` where `TickResult = { processed: number; sent: number; drafted: number; skipped: Record<string, number>; failed: number }`. Route: `POST` only, `Authorization: Bearer CRON_SECRET` else 401. Migration schedules `cron.schedule('engine-tick','* * * * *', $$ select net.http_post(url := (select decrypted_secret from vault.decrypted_secrets where name='app_base_url') || '/api/engine/tick', headers := jsonb_build_object('Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='cron_secret'))) $$)`.

- [ ] **Step 1: Int tests** (fake `Sender` recording calls, fixed `now`):
  - one due message, mode `send` → sender.send called once; row `sent` with gmail ids; `mailboxes.next_send_at` in now+[90,300]s; `events` row `message.sent`
  - mode `draft` → `createDraft` called, row `drafted`
  - two due messages same mailbox → only one sent this tick
  - mailbox at cap → nothing sent, `skipped.cap === 1`
  - outside window → message back to `queued`, `due_at` = next window start
  - contact suppressed after queueing → row `cancelled`, sender not called
  - render with missing placeholder → row `failed` (`error` contains field name), sender not called
  - sender throws 429 → row back to `queued`, `due_at` +5 min, attempt incremented; 3rd failure → `failed`
  - stale `sending` row (claimed 11 min ago) → becomes `unknown`, not sent
  - route without bearer → 401
- [ ] **Step 2:** FAIL. **Step 3:** Implement `runTick` per architecture §4; seed for spintax = message id; the `Message-ID` = `<${message.id}@${ALLOWED_DOMAIN}>`; record `rfc822_message_id`.
- [ ] **Step 4:** PASS. **Step 5:** Commit `feat(engine): minute tick with at-most-once delivery`.

### Task 11: Templates & campaign builder UI

**Files:**
- Create: `src/app/(app)/templates/{page.tsx,[id]/page.tsx,actions.ts}`, `src/app/(app)/campaigns/{page.tsx,new/page.tsx,[id]/page.tsx,actions.ts}`, `src/lib/campaign/schedule.ts`, `tests/campaign/schedule.int.test.ts`, `e2e/campaign.spec.ts`

**Interfaces:**
- Consumes: Tasks 4, 6, 9.
- Produces: `scheduleCampaign(campaignId: string): Promise<{ queued: number }>` — validates every selected contact renders with `missing.length === 0` (else throws `UnresolvedPlaceholders` with up to 10 example rows) then inserts step-0 `messages` with `due_at = max(start_at, nextWindowStart)`; `pauseCampaign`, `resumeCampaign`, `cancelCampaign(id)` (cancel → queued messages `cancelled`).

- [ ] **Step 1: Int tests:** schedule with a row missing `company` and no fallback → throws `UnresolvedPlaceholders`; valid → `queued === n` and all `due_at ≥ start_at`; pause → tick skips (status check), resume → tick sends; cancel → all queued `cancelled`; a rep cannot schedule on another rep's mailbox (RLS error).
- [ ] **Step 2:** FAIL. **Step 3:** Build UI: template upload (`.txt/.html/.md`, ≤ 200 KB) or paste; editor with live preview over 3 random contacts and lint panel; campaign wizard: *Contacts → Template → Mode (Draft / Send) → Schedule (date, tz, window, days) → Review* showing today's cap and ETA (`ceil(n / cap)` days).
- [ ] **Step 4:** PASS; `npm run test:e2e` (Playwright, `SENDING_ENABLED=false`) walks the wizard end to end. **Step 5:** Commit `feat(campaigns): template editor and campaign wizard`.

### Task 12: Admin — mailboxes, suppressions, test connection

**Files:**
- Create: `src/app/(app)/admin/mailboxes/{page.tsx,actions.ts}`, `src/app/(app)/admin/suppressions/{page.tsx,actions.ts}`, `tests/admin/actions.int.test.ts`

**Interfaces:**
- Produces: `addMailbox({ email, ownerId, status, warmupStartedOn, maxDaily })`, `testMailbox(id)` (sends "Vigor Outreach connection test" to the owner via the real sender; returns `{ ok, error? }`), `addSuppression({ kind, value, reason })` + CSV bulk upload, `removeSuppression(id)` (admin only, audited).

- [ ] **Step 1: Int tests:** non-admin calling any action → 403; `maxDaily: 120` → validation error; mailbox email outside `ALLOWED_DOMAIN` → rejected; suppression bulk CSV of 3 domains → 3 rows, duplicates ignored.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(admin): mailbox onboarding and suppression list`.

### Task 13: Production deploy & go-live checks

**Files:**
- Create: `docs/runbook.md`

- [ ] **Step 1:** Workspace admin completes architecture §7 checklist (DWD, DKIM, SPF, DMARC, Postmaster, Internal consent screen).
- [ ] **Step 2:** Create Supabase prod project; `supabase db push`; store `app_base_url`, `cron_secret` in Vault; enable Google auth provider.
- [ ] **Step 3:** Vercel project linked to repo; set env vars; production `SENDING_ENABLED=true` only after Step 5.
- [ ] **Step 4:** Verify: `curl -X POST $APP/api/engine/tick` without auth → 401; `select * from cron.job_run_details order by start_time desc limit 5` shows successes.
- [ ] **Step 5:** Pilot: one rep, mailbox `warming`, 5-contact campaign to internal test inboxes (Gmail + Outlook + mail-tester.com). Expected: inbox placement, "Show original" SPF/DKIM/DMARC = PASS, mail-tester ≥ 9/10, unsubscribe link adds suppression.
- [ ] **Step 6:** Write `docs/runbook.md` (pause all sending: `update mailboxes set status='paused'`; rotate SA key; handle `unknown` messages). Commit `docs: production runbook`.

---

## Self-review notes

- PRD coverage (Phase 1 scope): R1→T3, R2→T7/T12, R3→T5/T6, R4 (data path + preview)→T6 (full override UI Phase 2), R5→T4/T11, R6→T7/T10/T11, R8→T9/T10/T11, R9a/b→T9/T10, R9d/e→T7, R10→T8, R14→T6 `audit` used in T8/T10/T11/T12.
- Deferred by design: R7 attachments, R9c breaker, R11 follow-ups, R12 sync, R13 dashboard → Phase 2/3 plans (schema already supports them).
