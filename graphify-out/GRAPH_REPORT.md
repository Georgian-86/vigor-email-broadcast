# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 243 files · ~134,644 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1590 nodes · 4691 edges · 77 communities (65 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 93 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fa916d31`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- sidebar.tsx
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- import-flow.tsx
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- connect/route.ts
- campaign-controls.tsx
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- withService
- review-step.tsx
- signature.ts
- new/page.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- oauth-callback.int.test.ts
- buildMime
- parse.ts
- pg
- vitest
- mx.ts
- oauth-store.ts
- schedule.int.test.ts
- schedule-step.tsx
- suppressions.ts
- campaign.spec.ts
- disposable-email-domains
- db.ts
- tick.int.test.ts
- require.ts
- client.test.ts
- admin.spec.ts
- tick.ts
- cn
- Button
- (app)/page.tsx
- mailboxes.ts
- db/server.ts
- limits.test.ts
- types.ts
- signature-policy.ts
- mailboxes/actions.ts
- dailyCap
- oauth.ts
- prepare
- preview.ts
- TemplateForm
- tick/route.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- preview.int.test.ts
- Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)
- inventory.tsx
- @radix-ui/react-alert-dialog
- result-copy.ts
- InternalStream
- geist
- @supabase/supabase-js@^2.120.0
- zod@^4.6.7
- token.ts
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 65 edges
2. `Button` - 64 edges
3. `vitest` - 56 edges
4. `withService()` - 54 edges
5. `next` - 48 edges
6. `UiInventory()` - 47 edges
7. `Callout()` - 45 edges
8. `requireUser()` - 44 edges
9. `react` - 44 edges
10. `lucide-react` - 43 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (77 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.16
Nodes (16): ALWAYS_OPEN, assertTimezone(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), MAILBOX_HARD_CAP (+8 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.14
Nodes (20): @radix-ui/react-dialog, QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+12 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+21 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (29): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+21 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "import-flow.tsx"
Cohesion: 0.16
Nodes (18): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+10 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.07
Nodes (76): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+68 more)

### Community 18 - "connect/route.ts"
Cohesion: 0.13
Nodes (19): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, currentUser() (+11 more)

### Community 19 - "campaign-controls.tsx"
Cohesion: 0.36
Nodes (9): RemoveSuppressionButton(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants, dialogPanel (+1 more)

### Community 20 - "client.ts"
Cohesion: 0.13
Nodes (19): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, NotAllowedMailbox, oauthErrorOf() (+11 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+31 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.17
Nodes (8): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, ROLE_LOCAL_PARTS, suggestMapping(), HEADERS, ROWS

### Community 26 - "withService"
Cohesion: 0.24
Nodes (12): testMailbox(), audit(), auditWith(), withService(), recordMailboxError(), CampaignAccessError, commitImport(), CommitResult (+4 more)

### Community 27 - "review-step.tsx"
Cohesion: 0.36
Nodes (8): capNote(), ReviewStep(), Row(), dayList(), formatLocalDay(), tzLabel(), gapBounds(), isAlwaysOpen()

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (23): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), READONLY_SCOPE (+15 more)

### Community 29 - "new/page.tsx"
Cohesion: 0.05
Nodes (89): Task 11: Templates & campaign builder UI, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction() (+81 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "oauth-callback.int.test.ts"
Cohesion: 0.10
Nodes (26): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+18 more)

### Community 33 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "pg"
Cohesion: 0.09
Nodes (14): pool, pool, FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle() (+6 more)

### Community 36 - "vitest"
Cohesion: 0.11
Nodes (13): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE, dir, HEADERS (+5 more)

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.19
Nodes (12): ForbiddenError, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken() (+4 more)

### Community 39 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 40 - "schedule-step.tsx"
Cohesion: 0.24
Nodes (14): next(), CHOICES, ScheduleStep(), next(), StartForm(), submit(), TemplateStep(), next() (+6 more)

### Community 41 - "suppressions.ts"
Cohesion: 0.15
Nodes (24): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+16 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "disposable-email-domains"
Cohesion: 0.14
Nodes (8): date-fns@^4.4.0, disposable-email-domains@^1.0.62, tailwind-merge@^3.7.3, engines, node, date-fns, disposable-email-domains, tailwind-merge

### Community 44 - "db.ts"
Cohesion: 0.09
Nodes (22): SignatureDeps, D, TPL, seed(), mailbox(), ENV, assertTestDatabaseUrl(), CampaignWithMessage (+14 more)

### Community 45 - "tick.int.test.ts"
Cohesion: 0.11
Nodes (9): TickDeps, Sender, ENV, ALL_DAYS, Call, deps(), ENV, fakeSender() (+1 more)

### Community 46 - "require.ts"
Cohesion: 0.06
Nodes (43): AppLayout(), GET(), POST(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+35 more)

### Community 47 - "client.test.ts"
Cohesion: 0.12
Nodes (11): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+3 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.13
Nodes (17): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver(), Env (+9 more)

### Community 50 - "cn"
Cohesion: 0.09
Nodes (34): react, ReconnectToImport(), SignatureSection(), contactLabel(), PreviewContact, TemplatePreview(), TemplatePreviewProps, EmailPreview() (+26 more)

### Community 51 - "Button"
Cohesion: 0.12
Nodes (30): class-variance-authority, lucide-react, next, Checkbox(), ModeStep(), OPTIONS, ScheduleButton(), WizardFooter() (+22 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.22
Nodes (11): ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, NoMailboxCard(), metadata, OverviewPage(), Stat() (+3 more)

### Community 53 - "mailboxes.ts"
Cohesion: 0.17
Nodes (13): Rulings, Task 4: Engine + tick route + Test connection, addMailbox(), AUTH_MODES, Env, readable(), STATUSES, TestMailboxDeps (+5 more)

### Community 54 - "db/server.ts"
Cohesion: 0.19
Nodes (9): ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+1 more)

### Community 55 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "types.ts"
Cohesion: 0.13
Nodes (16): AddMailboxInput, MailboxRow, AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep (+8 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (43): parse5@^7.3.0, parse5, SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, cleanHref(), CleanSignature (+35 more)

### Community 58 - "mailboxes/actions.ts"
Cohesion: 0.22
Nodes (12): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), TestMailboxButton() (+4 more)

### Community 59 - "dailyCap"
Cohesion: 0.20
Nodes (12): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), nextWindowStart(), pad() (+4 more)

### Community 60 - "oauth.ts"
Cohesion: 0.11
Nodes (23): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+15 more)

### Community 61 - "prepare"
Cohesion: 0.22
Nodes (11): Tick (every minute), Task 9: Pacing — caps, warm-up, windows, gaps, canSend(), isWithinWindow(), prepare(), cancel(), defer(), fail() (+3 more)

### Community 62 - "preview.ts"
Cohesion: 0.20
Nodes (12): classifyRow(), DISPOSABLE, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview(), clean() (+4 more)

### Community 63 - "TemplateForm"
Cohesion: 0.08
Nodes (38): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, Draft, htmlToText(), kb(), TemplateForm(), duplicate() (+30 more)

### Community 64 - "tick/route.ts"
Cohesion: 0.23
Nodes (10): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, emptyResult() (+2 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 67 - "Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)"
Cohesion: 0.33
Nodes (5): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)

### Community 68 - "inventory.tsx"
Cohesion: 0.18
Nodes (29): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+21 more)

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 75 - "token.ts"
Cohesion: 0.09
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

## Knowledge Gaps
- **7 isolated node(s):** `RFC-7636`, `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 587 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `devDependencies`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `signature.ts`, `oauth-callback.int.test.ts`, `buildMime`, `mx.ts`, `oauth-store.ts`, `schedule.int.test.ts`, `db.ts`, `tick.int.test.ts`, `require.ts`, `client.test.ts`, `cn`, `Button`, `(app)/page.tsx`, `mailboxes.ts`, `db/server.ts`, `limits.test.ts`, `signature-policy.ts`, `dailyCap`, `oauth.ts`, `prepare`, `TemplateForm`, `preview.int.test.ts`, `inventory.tsx`, `result-copy.ts`, `token.ts`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-7636`, `RFC-5322`, `RFC-5322` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `sidebar.tsx`, `dependencies`, `devDependencies`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `review-step.tsx`, `signature.ts`, `new/page.tsx`, `oauth-callback.int.test.ts`, `schedule-step.tsx`, `suppressions.ts`, `require.ts`, `cn`, `(app)/page.tsx`, `limits.test.ts`, `mailboxes/actions.ts`, `TemplateForm`, `inventory.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `oauth-callback.int.test.ts`, `dependencies`, `devDependencies`, `oauth-store.ts`, `schedule.int.test.ts`, `vitest`, `suppressions.ts`, `campaign.spec.ts`, `db.ts`, `tick.int.test.ts`, `admin.spec.ts`, `tick.ts`, `db/server.ts`, `withService`, `signature.ts`, `new/page.tsx`, `TemplateForm`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._