# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 244 files · ~141,699 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1624 nodes · 4781 edges · 77 communities (67 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 95 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b0c5dd95`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- email-preview.tsx
- sidebar.tsx
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- mailboxes.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- connect/route.ts
- inventory.tsx
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- withService
- requireUser
- signature.ts
- toast.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- schedule.ts
- GmailConfigError
- parse.ts
- client.test.ts
- make-fixtures.ts
- mx.ts
- oauth-store.ts
- flagLinks
- import.test.ts
- actions.int.test.ts
- campaign.spec.ts
- clsx
- db.ts
- tick.int.test.ts
- require.ts
- geist
- admin.spec.ts
- tick.ts
- oauth-callback.int.test.ts
- Callout
- (app)/page.tsx
- tick/route.ts
- withService
- copy.ts
- GmailSendError
- signature-policy.ts
- cleanSignature
- my-gmail.ts
- connect.ts
- template/queries.ts
- import.test.ts
- TemplateForm
- signature.int.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- convert
- inventory.tsx
- InternalStream
- result-copy.ts
- app/layout.tsx
- unsubscribe.spec.ts
- token.ts
- vitest
- highlight.ts
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 65 edges
2. `Button` - 64 edges
3. `vitest` - 56 edges
4. `withService()` - 55 edges
5. `next` - 48 edges
6. `UiInventory()` - 47 edges
7. `Callout()` - 45 edges
8. `requireUser()` - 44 edges
9. `react` - 44 edges
10. `lucide-react` - 43 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (77 total, 10 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (37): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN, assertTimezone() (+29 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.05
Nodes (49): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+41 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.19
Nodes (15): ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem, NavLink() (+7 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, date-fns@^4.4.0, date-fns-tz@^3.2.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1, parse5@^7.3.0 (+26 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (31): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+23 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "mailboxes.ts"
Cohesion: 0.10
Nodes (26): 3. Data model (Postgres), AddMailboxResult, FORBIDDEN, addMailbox(), AddMailboxInput, AUTH_MODES, changeMailboxAuthMode(), Env (+18 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.06
Nodes (96): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+88 more)

### Community 18 - "connect/route.ts"
Cohesion: 0.09
Nodes (26): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+18 more)

### Community 19 - "inventory.tsx"
Cohesion: 0.08
Nodes (44): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), UiInventory() (+36 more)

### Community 20 - "client.ts"
Cohesion: 0.15
Nodes (15): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), NO_RETRY, NotAllowedMailbox, oauthErrorOf() (+7 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 26 - "withService"
Cohesion: 0.16
Nodes (17): audit(), auditWith(), withService(), parkForReconnect(), prepare(), cancel(), defer(), fail() (+9 more)

### Community 27 - "requireUser"
Cohesion: 0.10
Nodes (30): createDraftAction(), run(), saveContactsAction(), saveModeAction(), saveScheduleAction(), Checkbox(), ContactsStep(), next() (+22 more)

### Community 28 - "signature.ts"
Cohesion: 0.13
Nodes (21): googleapis@^191.0.0, googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), isUuid(), signatureResultCopy() (+13 more)

### Community 29 - "toast.tsx"
Cohesion: 0.25
Nodes (7): class-variance-authority@^0.7.1, class-variance-authority, ToastContext, ToastInput, ToastItem, ToastTone, TONE_ICON

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "schedule.ts"
Cohesion: 0.06
Nodes (73): Task 11: Templates & campaign builder UI, cancelAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), scheduleAction() (+65 more)

### Community 33 - "GmailConfigError"
Cohesion: 0.15
Nodes (17): Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError (+9 more)

### Community 34 - "parse.ts"
Cohesion: 0.21
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, ImportErrorCode, inflateWithinBudget(), MAX_ROWS (+6 more)

### Community 35 - "client.test.ts"
Cohesion: 0.12
Nodes (12): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+4 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.17
Nodes (16): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+8 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "import.test.ts"
Cohesion: 0.17
Nodes (8): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, suggestMapping(), HEADERS, ROWS

### Community 41 - "actions.int.test.ts"
Cohesion: 0.13
Nodes (25): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), AdminValidationError, SuppressionRow (+17 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "clsx"
Cohesion: 0.20
Nodes (6): clsx@^2.1.1, disposable-email-domains@^1.0.62, @radix-ui/react-tooltip@^1.4.2, clsx, disposable-email-domains, @radix-ui/react-tooltip

### Community 44 - "db.ts"
Cohesion: 0.13
Nodes (17): D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN (+9 more)

### Community 45 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (7): ALL_DAYS, Call, deps(), ENV, fakeSender(), senderFor(), seed()

### Community 46 - "require.ts"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.11
Nodes (22): TestMailboxDeps, AbortReason, assertTickConfig(), ClaimedRow, classifySendError(), Config, DEFAULT_DEADLINE_MS, deliver() (+14 more)

### Community 50 - "oauth-callback.int.test.ts"
Cohesion: 0.24
Nodes (7): cookieFor(), deps(), ENV, NOW, params(), q(), tokenRows()

### Community 51 - "Callout"
Cohesion: 0.11
Nodes (27): react, saveTemplateStepAction(), TemplateStep(), next(), Draft, LoginButton(), ERRORS, LoginPage() (+19 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.14
Nodes (28): lucide-react, next, RemoveSuppressionButton(), remove(), OPTIONS, WizardFooter(), DisconnectGmailButton(), AppError() (+20 more)

### Community 53 - "tick/route.ts"
Cohesion: 0.17
Nodes (16): Rulings, Task 4: Engine + tick route + Test connection, authorised(), digest(), dynamic, json(), maxDuration, POST() (+8 more)

### Community 54 - "withService"
Cohesion: 0.12
Nodes (12): pool, pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+4 more)

### Community 55 - "copy.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 56 - "GmailSendError"
Cohesion: 0.22
Nodes (7): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), GmailSendError

### Community 57 - "signature-policy.ts"
Cohesion: 0.09
Nodes (28): cleanImageSrc(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS, GOOGLE_IMAGE_DOMAINS (+20 more)

### Community 58 - "cleanSignature"
Cohesion: 0.28
Nodes (8): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), CO, ok(), okCo()

### Community 59 - "my-gmail.ts"
Cohesion: 0.32
Nodes (7): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, READONLY_SCOPE, CleanSignature, FlaggedLink

### Community 60 - "connect.ts"
Cohesion: 0.11
Nodes (19): RFC-7636, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, decodeCookie(), defaultDeps() (+11 more)

### Community 61 - "template/queries.ts"
Cohesion: 0.22
Nodes (10): Template, myOauthMailboxes(), mailboxDomain(), getTemplate(), PreviewContact, PreviewSignature, Sender, SignatureCols (+2 more)

### Community 62 - "import.test.ts"
Cohesion: 0.15
Nodes (15): INVALID_LABEL, SUPPRESSED_LABEL, classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail() (+7 more)

### Community 63 - "TemplateForm"
Cohesion: 0.09
Nodes (32): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+24 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 67 - "convert"
Cohesion: 0.40
Nodes (5): cleanHref(), convert(), isElement(), isText(), ownBackground()

### Community 68 - "inventory.tsx"
Cohesion: 0.18
Nodes (31): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+23 more)

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 72 - "app/layout.tsx"
Cohesion: 0.12
Nodes (19): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, SidebarProps (+11 more)

### Community 73 - "unsubscribe.spec.ts"
Cohesion: 0.13
Nodes (8): pool, OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 74 - "token.ts"
Cohesion: 0.12
Nodes (21): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+13 more)

### Community 76 - "vitest"
Cohesion: 0.20
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 77 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-7636`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 601 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `inventory.tsx`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `signature.ts`, `schedule.ts`, `GmailConfigError`, `client.test.ts`, `mx.ts`, `oauth-store.ts`, `import.test.ts`, `actions.int.test.ts`, `db.ts`, `tick.int.test.ts`, `require.ts`, `oauth-callback.int.test.ts`, `(app)/page.tsx`, `tick/route.ts`, `withService`, `copy.ts`, `cleanSignature`, `import.test.ts`, `TemplateForm`, `signature.int.test.ts`, `result-copy.ts`, `token.ts`, `highlight.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08527131782945736 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `schedule.ts`, `signature.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `oauth-store.ts`, `unsubscribe.spec.ts`, `campaign.spec.ts`, `actions.int.test.ts`, `db.ts`, `vitest`, `tick.int.test.ts`, `admin.spec.ts`, `tick.ts`, `oauth-callback.int.test.ts`, `withService`, `signature.ts`, `TemplateForm`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.054354178842782 - nodes in this community are weakly interconnected._
- **Why does `next` connect `(app)/page.tsx` to `sidebar.tsx`, `dependencies`, `devDependencies`, `mailboxes.ts`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `inventory.tsx`, `requireUser`, `signature.ts`, `schedule.ts`, `actions.int.test.ts`, `require.ts`, `Callout`, `copy.ts`, `TemplateForm`, `inventory.tsx`, `app/layout.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._