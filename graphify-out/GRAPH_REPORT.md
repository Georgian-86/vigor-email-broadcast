# Graph Report - vigor-email-broadcast  (2026-12-07)

## Corpus Check
- 235 files · ~129,147 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1558 nodes · 4548 edges · 72 communities (57 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 92 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1dbc2f0f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tick.ts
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
- template/queries.ts
- Button
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- save.ts
- vitest
- withService
- new/page.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- oauth-callback.int.test.ts
- route.int.test.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- stepper.tsx
- schedule.ts
- withUser
- require.ts
- campaign.spec.ts
- package.json
- db.ts
- senderFor
- require.ts
- date-fns@^4.4.0
- admin.spec.ts
- schedule-step.tsx
- signature-section.tsx
- Callout
- papaparse
- tick.ts
- requireUser
- limits.test.ts
- @supabase/supabase-js@^2.120.0
- signature-policy.ts
- senderFor
- @types/nodemailer@^8.0.2
- Review Focus
- preview.int.test.ts
- preview.ts
- TemplateForm
- Phase 2 backlog (deferred from Phase 1 reviews)
- unsubscribe.spec.ts
- react
- button.test.tsx
- token.ts
- tick.int.test.ts
- tickDeps
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 65 edges
2. `Button` - 59 edges
3. `vitest` - 53 edges
4. `withService()` - 51 edges
5. `UiInventory()` - 47 edges
6. `next` - 46 edges
7. `Callout()` - 45 edges
8. `react` - 43 edges
9. `requireUser()` - 42 edges
10. `lucide-react` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `3. Data model (Postgres)` --references--> `withService()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (72 total, 15 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.06
Nodes (56): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), ScheduleButton(), schedule() (+48 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.05
Nodes (42): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+34 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.07
Nodes (39): @radix-ui/react-toast@^1.3.2, @radix-ui/react-toast, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+31 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, geist@^1.9.2, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+14 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+16 more)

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
Cohesion: 0.15
Nodes (19): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+11 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.06
Nodes (93): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+85 more)

### Community 18 - "template/queries.ts"
Cohesion: 0.18
Nodes (14): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), previewSignature() (+6 more)

### Community 19 - "Button"
Cohesion: 0.19
Nodes (19): lucide-react, next, Checkbox(), OPTIONS, WizardFooter(), DisconnectGmailButton(), AppError(), ConnectForm() (+11 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (37): googleapis, decodeKey(), dryRunSender(), Env, GmailAuthError, gmailSenderFor(), client(), NO_RETRY (+29 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+32 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.12
Nodes (8): OUT, THEMES, VIEWPORTS, vitest, files(), root, scanned, TOKEN_SOURCE

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 26 - "save.ts"
Cohesion: 0.17
Nodes (17): SaveTemplateResult, duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+9 more)

### Community 27 - "vitest"
Cohesion: 0.14
Nodes (15): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+7 more)

### Community 28 - "withService"
Cohesion: 0.09
Nodes (33): pg, audit(), auditWith(), AuthUser, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+25 more)

### Community 29 - "new/page.tsx"
Cohesion: 0.13
Nodes (26): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+18 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (30): back(), dynamic, POST(), runtime, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps (+22 more)

### Community 33 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.12
Nodes (18): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+10 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "stepper.tsx"
Cohesion: 0.40
Nodes (4): MARK, STATE_TEXT, Step, StepState

### Community 39 - "schedule.ts"
Cohesion: 0.17
Nodes (22): Task 11: Templates & campaign builder UI, assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow, cancelCampaign(), COPY (+14 more)

### Community 40 - "withUser"
Cohesion: 0.22
Nodes (15): CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft(), parseSchedule(), ScheduleInput (+7 more)

### Community 41 - "require.ts"
Cohesion: 0.06
Nodes (70): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, STATUS_OPTIONS (+62 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "package.json"
Cohesion: 0.12
Nodes (15): clsx@^2.1.1, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-dialog@^1.3.2, @radix-ui/react-tabs@^1.2.2, @radix-ui/react-tooltip@^1.4.2, engines, node, name (+7 more)

### Community 44 - "db.ts"
Cohesion: 0.14
Nodes (16): UserRole, D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+8 more)

### Community 46 - "require.ts"
Cohesion: 0.06
Nodes (44): @supabase/ssr@^0.12.7, @supabase/ssr, clear(), dynamic, GET(), done(), runtime, dynamic (+36 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "schedule-step.tsx"
Cohesion: 0.24
Nodes (13): ModeStep(), next(), CHOICES, ScheduleStep(), next(), StartForm(), submit(), next() (+5 more)

### Community 50 - "signature-section.tsx"
Cohesion: 0.16
Nodes (18): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview(), EmailPreviewProps (+10 more)

### Community 51 - "Callout"
Cohesion: 0.18
Nodes (15): class-variance-authority, TemplateStep(), LoginButton(), ERRORS, LoginPage(), metadata, LintPanel(), contactLabel() (+7 more)

### Community 53 - "tick.ts"
Cohesion: 0.09
Nodes (30): Rulings, Task 4: Engine + tick route + Test connection, Env, readable(), STATUSES, testMailbox(), TestMailboxDeps, TestMailboxResult (+22 more)

### Community 54 - "requireUser"
Cohesion: 0.17
Nodes (27): RemoveSuppressionButton(), remove(), cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+19 more)

### Community 55 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (45): parse5@^7.3.0, parse5, SignatureSectionProps, MyGmailSignature, cleanHref(), cleanSignature(), cleanStyle(), CNode (+37 more)

### Community 60 - "Review Focus"
Cohesion: 0.14
Nodes (13): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+5 more)

### Community 61 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 62 - "preview.ts"
Cohesion: 0.19
Nodes (10): CommitResult, ImportCounts, buildImportPreview(), clean(), ContactRow, COOLDOWN_DAYS, PreviewOptions, Row (+2 more)

### Community 63 - "TemplateForm"
Cohesion: 0.20
Nodes (12): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+4 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.40
Nodes (4): From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.11
Nodes (8): pool, OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 68 - "react"
Cohesion: 0.18
Nodes (10): react, controlClasses, SelectOption, SelectProps, SwitchProps, MARK, TemplateEditorProps, highlightSegments() (+2 more)

### Community 75 - "token.ts"
Cohesion: 0.23
Nodes (9): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), verifyUnsubToken() (+1 more)

### Community 76 - "tick.int.test.ts"
Cohesion: 0.15
Nodes (13): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, runTick() (+5 more)

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-7636`, `RFC-5322`, `RFC-5321`, `RFC-9110` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 576 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `tick.ts`, `PRD — Vigor Outreach (internal cold-email tool)`, `devDependencies`, `campaigns/[id]/page.tsx`, `Button`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `save.ts`, `vitest`, `withService`, `oauth-callback.int.test.ts`, `route.int.test.ts`, `parse.ts`, `mx.ts`, `schedule.ts`, `withUser`, `require.ts`, `package.json`, `db.ts`, `require.ts`, `signature-section.tsx`, `tick.ts`, `limits.test.ts`, `signature-policy.ts`, `preview.int.test.ts`, `preview.ts`, `react`, `button.test.tsx`, `token.ts`, `tick.int.test.ts`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-7636`, `RFC-5322` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061072261072261075 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `oauth-callback.int.test.ts`, `route.int.test.ts`, `import.spec.ts`, `unsubscribe.spec.ts`, `dependencies`, `schedule.ts`, `withUser`, `require.ts`, `campaign.spec.ts`, `package.json`, `db.ts`, `tick.int.test.ts`, `admin.spec.ts`, `tick.ts`, `save.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.0549645390070922 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `tick.ts`, `sidebar.tsx`, `dependencies`, `import-flow.tsx`, `campaigns/[id]/page.tsx`, `template/queries.ts`, `save.ts`, `new/page.tsx`, `oauth-callback.int.test.ts`, `require.ts`, `package.json`, `require.ts`, `schedule-step.tsx`, `signature-section.tsx`, `Callout`, `requireUser`, `limits.test.ts`, `TemplateForm`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._