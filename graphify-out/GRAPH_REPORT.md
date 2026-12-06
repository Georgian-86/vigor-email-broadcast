# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 213 files · ~109,874 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1420 nodes · 4062 edges · 82 communities (63 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e46c6441`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- schedule.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- Button
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- @radix-ui/react-alert-dialog
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- template-form.tsx
- GmailConfigError
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- vitest
- ScheduleButton
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- withService
- new/page.tsx
- mailboxes.ts
- require.ts
- campaign.spec.ts
- @radix-ui/react-dialog
- route.int.test.ts
- connect.ts
- middleware.ts
- require.ts
- admin.spec.ts
- email-preview.tsx
- suppression-tools.tsx
- senderFor
- draft.ts
- senderFor
- oauth-store.ts
- import/actions.ts
- preview.int.test.ts
- tick.ts
- auditWith
- buildMime
- auditWith
- Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)
- limits.test.ts
- dailyCap
- react
- Phase 2 backlog (deferred from Phase 1 reviews)
- Callout
- unsubscribe.spec.ts
- oauth-callback.int.test.ts
- toast.tsx
- InternalStream
- prepare
- ref_node_fs
- vitest
- geist
- u/layout.tsx
- deps
- date-fns@^4.4.0
- jszip
- @radix-ui/react-toast
- react-dom@19.1.0
- @supabase/supabase-js@^2.120.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `vitest` - 43 edges
5. `next` - 43 edges
6. `withService()` - 42 edges
7. `Callout()` - 41 edges
8. `react` - 39 edges
9. `requireUser()` - 37 edges
10. `withUser()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (82 total, 19 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.16
Nodes (18): Task 9: Pacing — caps, warm-up, windows, gaps, assertTimezone(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), gapBounds(), isWithinWindow(), MAILBOX_HARD_CAP (+10 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "schedule.ts"
Cohesion: 0.15
Nodes (19): CampaignListRow, listCampaigns(), MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption, assertSendableTemplate() (+11 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, class-variance-authority@^0.7.1, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1 (+21 more)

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

### Community 13 - "Button"
Cohesion: 0.26
Nodes (13): lucide-react, next, react, OPTIONS, WizardFooter(), AppError(), metadata, Button (+5 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (105): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+97 more)

### Community 18 - "types.ts"
Cohesion: 0.12
Nodes (16): Task 1: Migration 0008 — auth mode, OAuth status, private token table, AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact (+8 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (26): decodeKey(), dryRunSender(), Env, gmailSenderFor(), client(), GmailSendError, MailboxNotConnected, NO_RETRY (+18 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.18
Nodes (5): OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.17
Nodes (12): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+4 more)

### Community 26 - "template-form.tsx"
Cohesion: 0.06
Nodes (48): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, metadata, TemplatePage(), Draft, htmlToText(), kb() (+40 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.12
Nodes (20): RFC-7636, Review Focus, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError (+12 more)

### Community 28 - "tick.int.test.ts"
Cohesion: 0.12
Nodes (19): pg, D, ALL_DAYS, Call, ENV, seed(), assertTestDatabaseUrl(), CampaignWithMessage (+11 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.09
Nodes (30): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+22 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "vitest"
Cohesion: 0.33
Nodes (6): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 33 - "ScheduleButton"
Cohesion: 1.00
Nodes (3): scheduleAction(), ScheduleButton(), schedule()

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (14): exceljs@^4.4.0, exceljs, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.16
Nodes (13): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+5 more)

### Community 38 - "withService"
Cohesion: 0.31
Nodes (8): listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, withService(), MailboxStatus

### Community 39 - "new/page.tsx"
Cohesion: 0.12
Nodes (22): saveContactsAction(), saveModeAction(), Checkbox(), ContactsStep(), next(), ModeStep(), next(), metadata (+14 more)

### Community 40 - "mailboxes.ts"
Cohesion: 0.14
Nodes (21): Task 4: Engine + tick route + Test connection, authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+13 more)

### Community 41 - "require.ts"
Cohesion: 0.14
Nodes (24): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), AdminValidationError, SuppressionRow (+16 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "@radix-ui/react-dialog"
Cohesion: 0.20
Nodes (6): clsx@^2.1.1, @radix-ui/react-dialog@^1.3.2, engines, node, clsx, @radix-ui/react-dialog

### Community 44 - "route.int.test.ts"
Cohesion: 0.11
Nodes (26): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+18 more)

### Community 45 - "connect.ts"
Cohesion: 0.11
Nodes (28): dynamic, GET(), runtime, back(), dynamic, POST(), runtime, dynamic (+20 more)

### Community 46 - "middleware.ts"
Cohesion: 0.20
Nodes (12): @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES (+4 more)

### Community 47 - "require.ts"
Cohesion: 0.16
Nodes (15): Task 3: Auth — Google sign-in restricted to company domain, GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn() (+7 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "email-preview.tsx"
Cohesion: 0.32
Nodes (6): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), usePalette()

### Community 50 - "suppression-tools.tsx"
Cohesion: 0.13
Nodes (37): addMailboxAction(), testMailboxAction(), AddMailboxDialog(), submit(), STATUS_OPTIONS, TestMailboxButton(), run(), AddSuppressionDialog() (+29 more)

### Community 52 - "draft.ts"
Cohesion: 0.20
Nodes (20): Done, Failure, ScheduleResult, CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), listEligibleContacts() (+12 more)

### Community 54 - "oauth-store.ts"
Cohesion: 0.22
Nodes (12): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+4 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (15): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), Failure, parse(), previewImport(), previewOptions(), UploadInfo (+7 more)

### Community 56 - "preview.int.test.ts"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 57 - "tick.ts"
Cohesion: 0.13
Nodes (18): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, Config, emptyResult(), Env, loadConfig() (+10 more)

### Community 58 - "auditWith"
Cohesion: 0.19
Nodes (16): Task 11: Templates & campaign builder UI, assertId(), CampaignError, cancelCampaign(), lockCampaign(), pauseCampaign(), resumeCampaign(), scheduleCampaign() (+8 more)

### Community 59 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 60 - "auditWith"
Cohesion: 0.31
Nodes (6): auditWith(), CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 61 - "Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)"
Cohesion: 0.14
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), TestMailboxDeps, classifySendError() (+4 more)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 63 - "dailyCap"
Cohesion: 0.19
Nodes (12): Task 5.5: Design system tokens, UI primitives, app shell, date-fns-tz@^3.2.0, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap() (+4 more)

### Community 64 - "react"
Cohesion: 0.25
Nodes (14): createDraftAction(), run(), saveScheduleAction(), ScheduleStep(), next(), StartForm(), submit(), stepHref() (+6 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "Callout"
Cohesion: 0.18
Nodes (16): saveTemplateStepAction(), TemplateStep(), next(), LoginButton(), ERRORS, LoginPage(), metadata, LintPanel() (+8 more)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "oauth-callback.int.test.ts"
Cohesion: 0.18
Nodes (10): encodeCookie(), cookieFor(), deps(), ENV, loadAuthsViaService(), NOW, Over, params() (+2 more)

### Community 69 - "toast.tsx"
Cohesion: 0.25
Nodes (8): class-variance-authority, ToastContext, ToastInput, ToastItem, toastPanel, ToastTone, ToastView(), TONE_ICON

### Community 71 - "prepare"
Cohesion: 0.29
Nodes (8): Tick (every minute), canSend(), prepare(), cancel(), defer(), fail(), release(), TickResult

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **7 isolated node(s):** `RFC-7636`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 537 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `devDependencies`, `Button`, `inventory.tsx`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `template-form.tsx`, `GmailConfigError`, `tick.int.test.ts`, `vitest`, `parse.ts`, `mx.ts`, `require.ts`, `route.int.test.ts`, `middleware.ts`, `require.ts`, `draft.ts`, `oauth-store.ts`, `preview.int.test.ts`, `auditWith`, `buildMime`, `limits.test.ts`, `dailyCap`, `oauth-callback.int.test.ts`, `ref_node_fs`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `RFC-7636`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `react`, `Callout`, `dependencies`, `devDependencies`, `new/page.tsx`, `mailboxes.ts`, `require.ts`, `u/layout.tsx`, `route.int.test.ts`, `connect.ts`, `middleware.ts`, `require.ts`, `inventory.tsx`, `suppression-tools.tsx`, `draft.ts`, `template-form.tsx`, `sidebar.tsx`, `limits.test.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `schedule.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1471861471861472 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `tick.int.test.ts` to `vitest`, `schedule.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `auditWith`, `oauth-callback.int.test.ts`, `require.ts`, `campaign.spec.ts`, `route.int.test.ts`, `admin.spec.ts`, `draft.ts`, `oauth-store.ts`, `tick.ts`, `template-form.tsx`, `auditWith`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._