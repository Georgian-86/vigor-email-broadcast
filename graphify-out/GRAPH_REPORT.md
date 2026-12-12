# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 243 files · ~137,100 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1595 nodes · 4704 edges · 83 communities (71 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8bbbbd62`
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
- inventory.tsx
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- commit.ts
- requireUser
- signature.ts
- new/page.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- schedule.ts
- buildMime
- parse.ts
- @playwright/test
- make-fixtures.ts
- mx.ts
- oauth-store.ts
- schedule.int.test.ts
- cn
- suppressions.ts
- campaign.spec.ts
- package.json
- db.ts
- tick.int.test.ts
- require.ts
- client.test.ts
- admin.spec.ts
- tick.ts
- react
- Button
- (app)/page.tsx
- withService
- db/server.ts
- preview.ts
- types.ts
- signature-policy.ts
- oauth-store.ts
- GmailAuthError
- connect.ts
- template/queries.ts
- import.test.ts
- TemplateForm
- tick/route.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- import-flow.tsx
- inventory.tsx
- draft.ts
- result-copy.ts
- InternalStream
- app/layout.tsx
- unsubscribe.spec.ts
- route.int.test.ts
- token.ts
- ref_node_fs
- highlight.ts
- date-fns@^4.4.0
- papaparse
- @radix-ui/react-tooltip
- @types/node@^22.20.7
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
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `dailyCap()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/engine/pacing.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (83 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.07
Nodes (50): Task 9: Pacing — caps, warm-up, windows, gaps, capNote(), ReviewStep(), Row(), estimateSchedule(), pad(), ScheduleEstimate, seconds() (+42 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (23): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+15 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.18
Nodes (16): @radix-ui/react-dialog, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+8 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+15 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+16 more)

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
Cohesion: 0.17
Nodes (18): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions() (+10 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.10
Nodes (55): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+47 more)

### Community 18 - "connect/route.ts"
Cohesion: 0.11
Nodes (25): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+17 more)

### Community 19 - "inventory.tsx"
Cohesion: 0.12
Nodes (28): day, name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row() (+20 more)

### Community 20 - "client.ts"
Cohesion: 0.14
Nodes (16): 6. Security, Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, NotAllowedMailbox (+8 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (35): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+27 more)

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
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 26 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 27 - "requireUser"
Cohesion: 0.17
Nodes (26): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+18 more)

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (22): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), READONLY_SCOPE (+14 more)

### Community 29 - "new/page.tsx"
Cohesion: 0.14
Nodes (24): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+16 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "schedule.ts"
Cohesion: 0.19
Nodes (20): Task 11: Templates & campaign builder UI, ReviewCheck, reviewCheck(), assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow (+12 more)

### Community 33 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (16): nextConfig, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, assertSafeZip(), cellText(), cellToString(), Field, ImportError (+8 more)

### Community 35 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.22
Nodes (9): GmailConfigError, decryptToken(), encryptToken(), Env, loadKey(), TokenDecryptError, ENV, KEY (+1 more)

### Community 39 - "schedule.int.test.ts"
Cohesion: 0.13
Nodes (12): inCampaign(), q(), ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages() (+4 more)

### Community 40 - "cn"
Cohesion: 0.21
Nodes (15): CHOICES, ScheduleStep(), StartForm(), Field(), FieldProps, controlClasses, Input, Select() (+7 more)

### Community 41 - "suppressions.ts"
Cohesion: 0.16
Nodes (25): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+17 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "package.json"
Cohesion: 0.12
Nodes (15): clsx@^2.1.1, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-slot@^1.5.1, @radix-ui/react-toast@^1.3.2, @supabase/supabase-js@^2.120.0, engines, node, name (+7 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (17): pg, vitest, D, TPL, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+9 more)

### Community 45 - "tick.int.test.ts"
Cohesion: 0.13
Nodes (10): ALL_DAYS, Call, deps(), ENV, events(), fakeSender(), senderFor(), q() (+2 more)

### Community 46 - "require.ts"
Cohesion: 0.10
Nodes (26): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+18 more)

### Community 47 - "client.test.ts"
Cohesion: 0.12
Nodes (12): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+4 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.11
Nodes (28): Task 10: Engine tick (claim → check → render → send → record), TestMailboxDeps, auditWith(), AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+20 more)

### Community 50 - "react"
Cohesion: 0.16
Nodes (14): react, ReconnectToImport(), SignatureSection(), ButtonProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP (+6 more)

### Community 51 - "Button"
Cohesion: 0.15
Nodes (25): class-variance-authority, lucide-react, next, OPTIONS, ScheduleButton(), TemplateStep(), WizardFooter(), AppError() (+17 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.18
Nodes (20): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, NoMailboxCard() (+12 more)

### Community 53 - "withService"
Cohesion: 0.11
Nodes (27): 3. Data model (Postgres), Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 4: Engine + tick route + Test connection (+19 more)

### Community 54 - "db/server.ts"
Cohesion: 0.11
Nodes (17): ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+9 more)

### Community 55 - "preview.ts"
Cohesion: 0.10
Nodes (20): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, buildImportPreview(), clean(), ColumnMapping (+12 more)

### Community 56 - "types.ts"
Cohesion: 0.10
Nodes (19): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+11 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (46): parse5@^7.3.0, parse5, SignatureSectionProps, MailboxRow, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, myOauthMailboxes() (+38 more)

### Community 58 - "oauth-store.ts"
Cohesion: 0.12
Nodes (12): dynamic, runtime, AuthUser, ForbiddenError, UserRole, DisconnectDeps, disconnectMailbox(), Env (+4 more)

### Community 59 - "GmailAuthError"
Cohesion: 0.15
Nodes (15): Review Focus, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError, oauthSenderFor() (+7 more)

### Community 60 - "connect.ts"
Cohesion: 0.11
Nodes (22): RFC-7636, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, COOKIE_MAX_AGE_S, decodeCookie() (+14 more)

### Community 61 - "template/queries.ts"
Cohesion: 0.20
Nodes (13): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), previewSignature() (+5 more)

### Community 62 - "import.test.ts"
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 63 - "TemplateForm"
Cohesion: 0.09
Nodes (33): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+25 more)

### Community 64 - "tick/route.ts"
Cohesion: 0.24
Nodes (11): Tick (every 5 s since 0010; idle ticks exit after one cheap query), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+3 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 67 - "import-flow.tsx"
Cohesion: 0.20
Nodes (9): FIELDS, Stage, Upload, DropzoneProps, DropzoneState, MARK, STATE_TEXT, Step (+1 more)

### Community 68 - "inventory.tsx"
Cohesion: 0.21
Nodes (25): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+17 more)

### Community 69 - "draft.ts"
Cohesion: 0.27
Nodes (11): CAMPAIGN_NAME_MAX, ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft(), parseSchedule(), ScheduleInput, setCampaignContacts() (+3 more)

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 72 - "app/layout.tsx"
Cohesion: 0.11
Nodes (19): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+11 more)

### Community 73 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 74 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 75 - "token.ts"
Cohesion: 0.12
Nodes (21): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+13 more)

### Community 76 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 77 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-7636`, `RFC-9110` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 591 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `devDependencies`, `connect/route.ts`, `inventory.tsx`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `signature.ts`, `buildMime`, `parse.ts`, `mx.ts`, `oauth-store.ts`, `schedule.int.test.ts`, `package.json`, `tick.int.test.ts`, `require.ts`, `client.test.ts`, `react`, `(app)/page.tsx`, `withService`, `db/server.ts`, `preview.ts`, `signature-policy.ts`, `oauth-store.ts`, `GmailAuthError`, `import.test.ts`, `TemplateForm`, `result-copy.ts`, `route.int.test.ts`, `token.ts`, `ref_node_fs`, `highlight.ts`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0672316384180791 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `sidebar.tsx`, `dependencies`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `inventory.tsx`, `requireUser`, `signature.ts`, `new/page.tsx`, `parse.ts`, `cn`, `suppressions.ts`, `package.json`, `require.ts`, `react`, `(app)/page.tsx`, `withService`, `oauth-store.ts`, `template/queries.ts`, `TemplateForm`, `import-flow.tsx`, `inventory.tsx`, `app/layout.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `schedule.ts`, `import.spec.ts`, `@playwright/test`, `dependencies`, `draft.ts`, `schedule.int.test.ts`, `suppressions.ts`, `campaign.spec.ts`, `package.json`, `route.int.test.ts`, `tick.int.test.ts`, `admin.spec.ts`, `tick.ts`, `withService`, `db/server.ts`, `oauth-store.ts`, `signature.ts`, `TemplateForm`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._