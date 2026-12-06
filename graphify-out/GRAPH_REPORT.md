# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 192 files · ~90,429 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1277 nodes · 3640 edges · 77 communities (59 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3fda0d3e`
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
- package.json
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- copy.ts
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- suppressions/actions.ts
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
- UiInventory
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
- buildMime
- mailboxes.ts
- tick/route.ts
- @radix-ui/react-toast
- tailwind-merge
- campaign-controls.tsx
- theme-toggle.tsx
- campaigns/actions.ts
- admin/queries.ts
- googleapis
- inventory.tsx
- @radix-ui/react-alert-dialog
- template-preview.tsx
- template-form.tsx
- @radix-ui/react-dialog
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
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Tick (every minute)` --references--> `GmailAuthError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts

## Import Cycles
- None detected.

## Communities (77 total, 18 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.17
Nodes (17): Task 9: Pacing — caps, warm-up, windows, gaps, parseSchedule(), assertTimezone(), canSend(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), isWithinWindow() (+9 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.10
Nodes (26): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+18 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, exceljs@^4.4.0, jszip@^3.10.2, lucide-react@^1.88.0 (+17 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (26): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+18 more)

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
Cohesion: 0.18
Nodes (19): ModeStep(), next(), ScheduleButton(), ScheduleStep(), next(), StartForm(), submit(), TemplateStep() (+11 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.08
Nodes (72): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+64 more)

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (21): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+13 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (17): disposable-email-domains@^1.0.62, papaparse@^5.7.1, @radix-ui/react-tabs@^1.2.2, react-dom@19.1.0, @supabase/supabase-js@^2.120.0, zod@^4.6.7, engines, node (+9 more)

### Community 20 - "client.ts"
Cohesion: 0.10
Nodes (23): Task 7: Gmail client + MIME builder, decodeKey(), Env, GmailAuthError, GmailConfigError, gmailSenderFor(), client(), GmailSendError (+15 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+28 more)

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
Cohesion: 0.14
Nodes (17): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+9 more)

### Community 26 - "TemplateForm"
Cohesion: 0.10
Nodes (28): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations() (+20 more)

### Community 27 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 28 - "tick.int.test.ts"
Cohesion: 0.12
Nodes (20): pg, D, TPL, ALL_DAYS, Call, ENV, events(), q() (+12 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.08
Nodes (33): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+25 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "suppressions/actions.ts"
Cohesion: 0.14
Nodes (18): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), TestMailboxButton(), run(), addSuppressionAction(), Fail (+10 more)

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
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
Cohesion: 0.26
Nodes (9): metadata, TemplatePage(), getTemplate(), PreviewContact, previewContacts(), Sender, TemplateListRow, liveCampaignCount() (+1 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.14
Nodes (27): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, listEligibleContacts() (+19 more)

### Community 40 - "tick.ts"
Cohesion: 0.11
Nodes (21): TestMailboxDeps, MailboxPacingInput, MIN_GAP_FLOOR_S, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config (+13 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.14
Nodes (20): AdminValidationError, addMailbox(), addSuppression(), bulkAddSuppressions(), checkReason(), insert(), MAX_CSV_BYTES, normaliseSuppression() (+12 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "UiInventory"
Cohesion: 0.36
Nodes (19): AddMailboxDialog(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog(), UiInventory(), Dialog (+11 more)

### Community 44 - "token.ts"
Cohesion: 0.13
Nodes (20): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+12 more)

### Community 45 - "vitest"
Cohesion: 0.21
Nodes (5): vitest, files(), root, scanned, TOKEN_SOURCE

### Community 47 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "template-form.tsx"
Cohesion: 0.15
Nodes (20): nextConfig, class-variance-authority, lucide-react, next, react, OPTIONS, FIELDS, Stage (+12 more)

### Community 52 - "draft.ts"
Cohesion: 0.19
Nodes (15): saveContactsAction(), next(), CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft() (+7 more)

### Community 54 - "eta.ts"
Cohesion: 0.23
Nodes (10): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active (+2 more)

### Community 55 - "buildImportPreview"
Cohesion: 0.19
Nodes (14): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+6 more)

### Community 56 - "vitest"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 57 - "prepare"
Cohesion: 0.32
Nodes (6): prepare(), cancel(), defer(), fail(), release(), suppressionCandidates()

### Community 58 - "auditWith"
Cohesion: 0.16
Nodes (23): Task 11: Templates & campaign builder UI, submit(), assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow, cancelCampaign() (+15 more)

### Community 59 - "buildMime"
Cohesion: 0.19
Nodes (15): Tick (every minute), TickResult, assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError (+7 more)

### Community 60 - "mailboxes.ts"
Cohesion: 0.20
Nodes (7): Env, readable(), STATUSES, testMailbox(), TestMailboxResult, validDate(), dryRunSender()

### Community 61 - "tick/route.ts"
Cohesion: 0.27
Nodes (10): Task 10: Engine tick (claim → check → render → send → record), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+2 more)

### Community 64 - "campaign-controls.tsx"
Cohesion: 0.36
Nodes (8): RemoveSuppressionButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants, dialogPanel, overlayClasses

### Community 65 - "theme-toggle.tsx"
Cohesion: 0.60
Nodes (3): readTheme(), subscribe(), ThemeToggle()

### Community 66 - "campaigns/actions.ts"
Cohesion: 0.26
Nodes (18): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+10 more)

### Community 67 - "admin/queries.ts"
Cohesion: 0.29
Nodes (9): AddMailboxInput, MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, MailboxStatus, SuppressionKind (+1 more)

### Community 69 - "inventory.tsx"
Cohesion: 0.15
Nodes (19): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), controlClasses (+11 more)

### Community 71 - "template-preview.tsx"
Cohesion: 0.20
Nodes (13): contactLabel(), PreviewContact, TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP (+5 more)

### Community 72 - "template-form.tsx"
Cohesion: 0.13
Nodes (15): Draft, htmlToText(), kb(), TemplateForm(), onFile(), LintPanel(), Dropzone(), DropzoneProps (+7 more)

## Knowledge Gaps
- **6 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-8058`, `RFC-5321`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 482 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `require.ts`, `devDependencies`, `package.json`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `tick.int.test.ts`, `mx.ts`, `actions.int.test.ts`, `token.ts`, `ui/page.tsx`, `route.int.test.ts`, `template-form.tsx`, `eta.ts`, `vitest`, `prepare`, `auditWith`, `buildMime`, `template-form.tsx`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-8058` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `tick.int.test.ts` to `import.spec.ts`, `dependencies`, `TemplateForm`, `tick.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `route.int.test.ts`, `admin.spec.ts`, `package.json`, `draft.ts`, `auditWith`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10256410256410256 - nodes in this community are weakly interconnected._
- **Why does `next` connect `template-form.tsx` to `suppressions/actions.ts`, `campaign-controls.tsx`, `campaigns/actions.ts`, `require.ts`, `dependencies`, `template/queries.ts`, `new/page.tsx`, `template-form.tsx`, `UiInventory`, `u/layout.tsx`, `Button`, `ui/page.tsx`, `token.ts`, `inventory.tsx`, `package.json`, `TemplateForm`, `sidebar.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._