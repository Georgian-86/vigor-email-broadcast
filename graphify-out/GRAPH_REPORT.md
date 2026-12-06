# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 222 files · ~117,653 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1462 nodes · 4226 edges · 78 communities (66 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b3c06e72`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tick.ts
- PRD — Vigor Outreach (internal cold-email tool)
- app/layout.tsx
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- connect/route.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- types.ts
- Button
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- vitest
- db/server.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- oauth-callback.int.test.ts
- commit.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- tick/route.ts
- schedule.ts
- withUser
- require.ts
- campaign.spec.ts
- disposable-email-domains
- db.ts
- highlight.ts
- middleware.ts
- auth/callback/route.ts
- admin.spec.ts
- suppression-tools.tsx
- template-preview.tsx
- Callout
- app-shell.tsx
- tick.ts
- campaigns/actions.ts
- import/actions.ts
- InternalStream
- date-fns@^4.4.0
- schedule.int.test.ts
- buildMime
- senderFromEnv
- preview.int.test.ts
- preview.ts
- zip-guard.test.ts
- parseUpload
- Phase 2 backlog (deferred from Phase 1 reviews)
- papaparse
- unsubscribe.spec.ts
- cn
- alert-dialog.tsx
- import-flow.tsx
- (app)/page.tsx
- ref_node_fs
- ref_node_path
- geist
- token.ts
- tick.int.test.ts
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 56 edges
3. `UiInventory()` - 47 edges
4. `vitest` - 47 edges
5. `next` - 44 edges
6. `Callout()` - 43 edges
7. `withService()` - 43 edges
8. `react` - 40 edges
9. `withUser()` - 39 edges
10. `requireUser()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `3. Data model (Postgres)` --references--> `withService()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (78 total, 12 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.08
Nodes (36): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend() (+28 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "app/layout.tsx"
Cohesion: 0.16
Nodes (12): metadata, RootLayout(), viewport, SidebarProps, Toaster(), toastPanel, ToastView(), TooltipProvider() (+4 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+24 more)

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

### Community 13 - "connect/route.ts"
Cohesion: 0.08
Nodes (37): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+29 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.07
Nodes (78): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+70 more)

### Community 18 - "types.ts"
Cohesion: 0.14
Nodes (13): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact, ContactStatus (+5 more)

### Community 19 - "Button"
Cohesion: 0.16
Nodes (25): class-variance-authority, lucide-react, next, react, saveModeAction(), ModeStep(), next(), OPTIONS (+17 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (32): Tick (every minute), Task 3: OAuth sender + error classification in `client.ts`, TickResult, decodeKey(), Env, GmailAuthError, gmailSenderFor(), client() (+24 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+32 more)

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
Cohesion: 0.20
Nodes (11): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+3 more)

### Community 26 - "TemplateForm"
Cohesion: 0.07
Nodes (41): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, metadata, TemplatePage(), htmlToText(), kb(), TemplateForm() (+33 more)

### Community 27 - "vitest"
Cohesion: 0.13
Nodes (14): RFC-7636, vitest, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env (+6 more)

### Community 28 - "db/server.ts"
Cohesion: 0.18
Nodes (9): pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction(), UnsubscribeSource (+1 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.17
Nodes (16): QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+8 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "oauth-callback.int.test.ts"
Cohesion: 0.11
Nodes (25): googleapis, COOKIE_MAX_AGE_S, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken() (+17 more)

### Community 33 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.26
Nodes (9): RFC-5321, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver, Timeout (+1 more)

### Community 38 - "tick/route.ts"
Cohesion: 0.13
Nodes (22): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), submit(), TestMailboxButton(), run(), addMailbox() (+14 more)

### Community 39 - "schedule.ts"
Cohesion: 0.14
Nodes (27): Task 11: Templates & campaign builder UI, auditWith(), CampaignListRow, CampaignView, MailboxOption, MessageRow, ReviewCheck, reviewCheck() (+19 more)

### Community 40 - "withUser"
Cohesion: 0.16
Nodes (24): NewCampaignPage(), stepperSteps(), CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), listEligibleContacts() (+16 more)

### Community 41 - "require.ts"
Cohesion: 0.13
Nodes (26): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), onFile() (+18 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "disposable-email-domains"
Cohesion: 0.14
Nodes (8): disposable-email-domains@^1.0.62, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-tabs@^1.2.2, engines, node, disposable-email-domains, @radix-ui/react-alert-dialog, @radix-ui/react-tabs

### Community 44 - "db.ts"
Cohesion: 0.16
Nodes (15): D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 46 - "middleware.ts"
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 47 - "auth/callback/route.ts"
Cohesion: 0.19
Nodes (14): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+6 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "suppression-tools.tsx"
Cohesion: 0.17
Nodes (30): AddMailboxDialog(), AUTH_OPTIONS, STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog(), CAMPAIGN_STATUSES (+22 more)

### Community 50 - "template-preview.tsx"
Cohesion: 0.19
Nodes (14): contactLabel(), TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+6 more)

### Community 51 - "Callout"
Cohesion: 0.15
Nodes (20): saveScheduleAction(), saveTemplateStepAction(), ScheduleStep(), next(), StartForm(), submit(), TemplateStep(), next() (+12 more)

### Community 52 - "app-shell.tsx"
Cohesion: 0.35
Nodes (7): AppLayout(), AppShell(), AppShellProps, Quota, AuthUser, UserRole, repQuota()

### Community 53 - "tick.ts"
Cohesion: 0.12
Nodes (20): Task 4: Engine + tick route + Test connection, AbortReason, ClaimedRow, classifySendError(), Config, deliver(), emptyResult(), Env (+12 more)

### Community 54 - "campaigns/actions.ts"
Cohesion: 0.28
Nodes (16): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+8 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.14
Nodes (17): nextConfig, BAD_MAPPING, confirmImport(), Failure, parse(), previewImport(), previewOptions(), UploadInfo (+9 more)

### Community 58 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 59 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 60 - "senderFromEnv"
Cohesion: 0.11
Nodes (15): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+7 more)

### Community 61 - "preview.int.test.ts"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 62 - "preview.ts"
Cohesion: 0.16
Nodes (11): GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, ContactRow, ImportPreview, InvalidReason, PreviewOptions (+3 more)

### Community 63 - "zip-guard.test.ts"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 64 - "parseUpload"
Cohesion: 0.40
Nodes (5): Task 6: Contacts import flow + suppression check (UI + server action), parseUpload(), onFile(), readFile(), suggestMapping()

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "cn"
Cohesion: 0.13
Nodes (18): Draft, PreviewContact, DropzoneProps, DropzoneState, controlClasses, FILL, Meter(), MeterProps (+10 more)

### Community 69 - "alert-dialog.tsx"
Cohesion: 0.36
Nodes (9): RemoveSuppressionButton(), remove(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants (+1 more)

### Community 70 - "import-flow.tsx"
Cohesion: 0.24
Nodes (8): FIELDS, Stage, Upload, MARK, STATE_TEXT, Step, Stepper(), StepState

### Community 71 - "(app)/page.tsx"
Cohesion: 0.21
Nodes (12): ConnectForm(), dateFmt, MyGmailCard(), metadata, OverviewPage(), MailboxOauthStatus, MyGmailMailbox, myOauthMailboxes() (+4 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 75 - "token.ts"
Cohesion: 0.10
Nodes (27): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+19 more)

### Community 76 - "tick.int.test.ts"
Cohesion: 0.11
Nodes (15): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, loadAuths() (+7 more)

## Knowledge Gaps
- **7 isolated node(s):** `RFC-7636`, `RFC-5321`, `RFC-5322`, `RFC-5322`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 551 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `tick.ts`, `devDependencies`, `connect/route.ts`, `Button`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `db/server.ts`, `oauth-callback.int.test.ts`, `mx.ts`, `withUser`, `require.ts`, `db.ts`, `highlight.ts`, `middleware.ts`, `auth/callback/route.ts`, `suppression-tools.tsx`, `import/actions.ts`, `schedule.int.test.ts`, `buildMime`, `preview.int.test.ts`, `preview.ts`, `zip-guard.test.ts`, `(app)/page.tsx`, `ref_node_fs`, `ref_node_path`, `token.ts`, `tick.int.test.ts`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `RFC-7636`, `RFC-5321`, `RFC-5322` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08478513356562137 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `app/layout.tsx`, `dependencies`, `devDependencies`, `connect/route.ts`, `campaigns/[id]/page.tsx`, `TemplateForm`, `sidebar.tsx`, `tick/route.ts`, `require.ts`, `middleware.ts`, `auth/callback/route.ts`, `suppression-tools.tsx`, `Callout`, `campaigns/actions.ts`, `import/actions.ts`, `cn`, `import-flow.tsx`, `(app)/page.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `oauth-callback.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `schedule.int.test.ts`, `schedule.ts`, `withUser`, `ref_node_path`, `campaign.spec.ts`, `require.ts`, `db.ts`, `tick.int.test.ts`, `token.ts`, `admin.spec.ts`, `tick.ts`, `TemplateForm`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._