# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 191 files · ~86,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1252 nodes · 3616 edges · 78 communities (59 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8df3b557`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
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
- clsx
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- copy.ts
- tick.int.test.ts
- app/layout.tsx
- disposable-email-domains.d.ts
- commit.ts
- require.ts
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- template/queries.ts
- new/page.tsx
- tick.ts
- actions.int.test.ts
- campaign.spec.ts
- inventory.tsx
- token.ts
- vitest
- ui/page.tsx
- route.int.test.ts
- admin.spec.ts
- geist
- template-form.tsx
- senderFor
- draft.ts
- senderFor
- eta.ts
- buildImportPreview
- vitest
- prepare
- auditWith
- exceljs
- parse5
- @radix-ui/react-tabs
- @radix-ui/react-toast
- tailwind-merge
- zod@^4.6.7
- cn
- campaigns/actions.ts
- require.ts
- middleware.ts
- react
- review-step.tsx
- template-preview.tsx
- vitest
- (app)/page.tsx
- stepper.tsx
- u/layout.tsx
- tickDeps
- deps

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `Callout()` - 41 edges
5. `next` - 40 edges
6. `react` - 39 edges
7. `requireUser()` - 37 edges
8. `lucide-react` - 37 edges
9. `withUser()` - 36 edges
10. `vitest` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts

## Import Cycles
- None detected.

## Communities (78 total, 19 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.18
Nodes (16): Task 9: Pacing — caps, warm-up, windows, gaps, assertTimezone(), canSend(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), isWithinWindow(), MAILBOX_HARD_CAP (+8 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.20
Nodes (10): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+2 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, jszip@^3.10.2, lucide-react@^1.88.0, next@15.5.29 (+22 more)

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
Cohesion: 0.15
Nodes (23): nextConfig, next, next(), ModeStep(), next(), OPTIONS, ScheduleStep(), next() (+15 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.08
Nodes (68): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+60 more)

### Community 18 - "types.ts"
Cohesion: 0.13
Nodes (15): AddMailboxInput, MailboxRow, OwnerOption, PAGE_SIZE, AppEvent, Attachment, CampaignContact, CampaignContactStatus (+7 more)

### Community 19 - "clsx"
Cohesion: 0.20
Nodes (6): clsx@^2.1.1, @radix-ui/react-alert-dialog@^1.2.2, engines, node, clsx, @radix-ui/react-alert-dialog

### Community 20 - "client.ts"
Cohesion: 0.05
Nodes (46): Tick (every minute), Task 7: Gmail client + MIME builder, authorised(), digest(), dynamic, json(), maxDuration, POST() (+38 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+31 more)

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
Nodes (13): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview(), clean() (+5 more)

### Community 26 - "TemplateForm"
Cohesion: 0.09
Nodes (33): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+25 more)

### Community 27 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 28 - "tick.int.test.ts"
Cohesion: 0.18
Nodes (15): ALL_DAYS, Call, ENV, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage() (+7 more)

### Community 29 - "app/layout.tsx"
Cohesion: 0.18
Nodes (11): metadata, RootLayout(), viewport, Toaster(), toastPanel, ToastView(), TooltipProvider(), parseTheme() (+3 more)

### Community 31 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 32 - "require.ts"
Cohesion: 0.16
Nodes (18): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), submit(), TestMailboxButton(), run(), addMailbox() (+10 more)

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.17
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.21
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES, MAX_ROWS, parseCsv() (+5 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "template/queries.ts"
Cohesion: 0.24
Nodes (10): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+2 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.13
Nodes (27): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, ELIGIBLE_LIMIT (+19 more)

### Community 40 - "tick.ts"
Cohesion: 0.10
Nodes (24): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+16 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.12
Nodes (25): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+17 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "inventory.tsx"
Cohesion: 0.15
Nodes (37): AddMailboxDialog(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, RemoveSuppressionButton(), UploadSuppressionsDialog(), CAMPAIGN_STATUSES (+29 more)

### Community 44 - "token.ts"
Cohesion: 0.20
Nodes (11): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError (+3 more)

### Community 45 - "vitest"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 47 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "template-form.tsx"
Cohesion: 0.19
Nodes (16): class-variance-authority, lucide-react, Draft, LintPanel(), PreviewContact, CalloutProps, ICONS, DropzoneProps (+8 more)

### Community 52 - "draft.ts"
Cohesion: 0.25
Nodes (15): CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule(), setCampaignContacts() (+7 more)

### Community 54 - "eta.ts"
Cohesion: 0.19
Nodes (12): Task 5.5: Design system tokens, UI primitives, app shell, date-fns-tz@^3.2.0, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap() (+4 more)

### Community 55 - "buildImportPreview"
Cohesion: 0.17
Nodes (18): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+10 more)

### Community 56 - "vitest"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 57 - "prepare"
Cohesion: 0.50
Nodes (5): prepare(), cancel(), defer(), fail(), release()

### Community 58 - "auditWith"
Cohesion: 0.15
Nodes (24): Task 11: Templates & campaign builder UI, pg, audit(), auditWith(), assertId(), CampaignErrorCode, CampaignRow, cancelCampaign() (+16 more)

### Community 65 - "cn"
Cohesion: 0.18
Nodes (17): Quota, QuotaCard(), ADMIN, initials(), isActive(), LOGO_SIZE, MAIN, NavItem (+9 more)

### Community 66 - "campaigns/actions.ts"
Cohesion: 0.25
Nodes (19): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+11 more)

### Community 67 - "require.ts"
Cohesion: 0.21
Nodes (14): AppLayout(), AppShell(), AppShellProps, Logo(), Sidebar(), AuthUser, devUser(), endsWithDomain() (+6 more)

### Community 68 - "middleware.ts"
Cohesion: 0.22
Nodes (11): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+3 more)

### Community 69 - "react"
Cohesion: 0.20
Nodes (9): react, ButtonProps, controlClasses, SelectOption, SelectProps, MARK, TemplateEditor, TemplateEditorProps (+1 more)

### Community 70 - "review-step.tsx"
Cohesion: 0.21
Nodes (13): capNote(), ReviewStep(), Row(), ScheduleButton(), schedule(), DAY, DAY_NAMES, dayList() (+5 more)

### Community 71 - "template-preview.tsx"
Cohesion: 0.22
Nodes (12): contactLabel(), TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+4 more)

### Community 72 - "vitest"
Cohesion: 0.18
Nodes (5): vitest, highlightSegments(), SCAN, Segment, D

### Community 73 - "(app)/page.tsx"
Cohesion: 0.48
Nodes (5): metadata, OverviewPage(), Stat(), StatGroup(), StatProps

### Community 74 - "stepper.tsx"
Cohesion: 0.40
Nodes (4): MARK, STATE_TEXT, Step, StepState

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5321`, `RFC-5322`, `RFC-5322`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 460 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pg` connect `auditWith` to `import.spec.ts`, `dependencies`, `devDependencies`, `tick.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `route.int.test.ts`, `admin.spec.ts`, `draft.ts`, `TemplateForm`, `tick.int.test.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5321`, `RFC-5322` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `pacing.ts`, `require.ts`, `devDependencies`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `tick.int.test.ts`, `unsubscribe.spec.ts`, `mx.ts`, `actions.int.test.ts`, `token.ts`, `vitest`, `ui/page.tsx`, `route.int.test.ts`, `draft.ts`, `eta.ts`, `vitest`, `auditWith`, `middleware.ts`, `react`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `require.ts`, `dependencies`, `devDependencies`, `inventory.tsx`, `TemplateForm`, `app/layout.tsx`, `require.ts`, `template/queries.ts`, `new/page.tsx`, `actions.int.test.ts`, `inventory.tsx`, `token.ts`, `ui/page.tsx`, `template-form.tsx`, `buildImportPreview`, `cn`, `campaigns/actions.ts`, `require.ts`, `middleware.ts`, `review-step.tsx`, `(app)/page.tsx`, `u/layout.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09425287356321839 - nodes in this community are weakly interconnected._