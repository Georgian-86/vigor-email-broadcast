# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 176 files · ~75,730 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1148 nodes · 3072 edges · 59 communities (48 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a884ff85`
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
- validate.ts
- new/page.tsx
- db.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- actions.ts
- db/server.ts
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- schedule.ts
- review-step.tsx
- tick.ts
- requireUser
- campaign.spec.ts
- mime.ts
- token.ts
- vitest
- clsx
- route.int.test.ts
- tailwind-merge
- tick/route.ts
- tick.int.test.ts
- draft.ts
- schedule.int.test.ts
- template/queries.ts
- buildImportPreview
- vitest
- date-fns@^4.4.0
- @radix-ui/react-slot

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `UiInventory()` - 47 edges
3. `Button` - 42 edges
4. `react` - 37 edges
5. `requireUser()` - 35 edges
6. `Callout()` - 35 edges
7. `withUser()` - 34 edges
8. `next` - 34 edges
9. `vitest` - 34 edges
10. `lucide-react` - 33 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Tick (every minute)` --references--> `Sender`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Tick (every minute)` --references--> `MimeError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/mime.ts

## Import Cycles
- None detected.

## Communities (59 total, 11 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.13
Nodes (21): assertTimezone(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), isWithinWindow(), MAILBOX_HARD_CAP, MIN_GAP_FLOOR_S, nextGapSeconds() (+13 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.09
Nodes (29): Task 3: Auth — Google sign-in restricted to company domain, @supabase/ssr@^0.12.7, @supabase/ssr, GET(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+21 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, pg@^8.23.1, @radix-ui/react-dialog@^1.3.2 (+14 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+14 more)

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
Cohesion: 0.06
Nodes (66): nextConfig, lucide-react, next, react, saveModeAction(), saveScheduleAction(), saveTemplateStepAction(), Checkbox() (+58 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.06
Nodes (94): class-variance-authority@^0.7.1, class-variance-authority, CampaignPage(), metadata, STATUS_ORDER, Loading(), ContactsStep(), Unresolved() (+86 more)

### Community 18 - "types.ts"
Cohesion: 0.12
Nodes (15): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact, ContactStatus (+7 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (13): @radix-ui/react-alert-dialog@^1.2.2, @supabase/supabase-js@^2.120.0, @types/react@^19, @types/react-dom@^19, engines, node, name, private (+5 more)

### Community 20 - "client.ts"
Cohesion: 0.10
Nodes (25): Tick (every minute), canSend(), TickResult, decodeKey(), Env, GmailAuthError, GmailConfigError, gmailSenderFor() (+17 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+31 more)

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
Nodes (12): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET (+4 more)

### Community 26 - "validate.ts"
Cohesion: 0.12
Nodes (23): saveTemplateAction(), SaveTemplateResult, save(), decodeEntities(), HtmlPolicyViolation, htmlPolicyViolations(), NAMED, normaliseHref() (+15 more)

### Community 27 - "new/page.tsx"
Cohesion: 0.15
Nodes (24): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, listEligibleContacts() (+16 more)

### Community 28 - "db.ts"
Cohesion: 0.17
Nodes (14): pg, D, TPL, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+6 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.06
Nodes (42): geist@^1.9.2, @radix-ui/react-toast@^1.3.2, geist, @radix-ui/react-toast, AppLayout(), metadata, RootLayout(), viewport (+34 more)

### Community 31 - "actions.ts"
Cohesion: 0.12
Nodes (18): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, Failure, parse(), parseUpload(), UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY (+10 more)

### Community 32 - "db/server.ts"
Cohesion: 0.24
Nodes (11): audit(), auditWith(), getPool(), inTransaction(), withService(), CampaignAccessError, commitImport(), CommitResult (+3 more)

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.19
Nodes (14): papaparse@^5.7.1, papaparse, assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES (+6 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.16
Nodes (13): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+5 more)

### Community 38 - "schedule.ts"
Cohesion: 0.17
Nodes (21): Done, Failure, ScheduleResult, assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow (+13 more)

### Community 39 - "review-step.tsx"
Cohesion: 0.14
Nodes (20): capNote(), ReviewStep(), Row(), estimateSchedule(), pad(), ScheduleEstimate, seconds(), DAY (+12 more)

### Community 40 - "tick.ts"
Cohesion: 0.13
Nodes (19): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver(), Env (+11 more)

### Community 41 - "requireUser"
Cohesion: 0.21
Nodes (19): cancelAction(), createDraftAction(), pauseAction(), refresh(), resumeAction(), run(), saveContactsAction(), scheduleAction() (+11 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "mime.ts"
Cohesion: 0.19
Nodes (15): nodemailer@^10.6.3, nodemailer, assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError (+7 more)

### Community 44 - "token.ts"
Cohesion: 0.20
Nodes (11): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError (+3 more)

### Community 45 - "vitest"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 48 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 50 - "tick/route.ts"
Cohesion: 0.17
Nodes (11): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, emptyResult() (+3 more)

### Community 51 - "tick.int.test.ts"
Cohesion: 0.13
Nodes (9): ALL_DAYS, Call, deps(), ENV, events(), fakeSender(), senderFor(), q() (+1 more)

### Community 52 - "draft.ts"
Cohesion: 0.22
Nodes (14): date-fns-tz, CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft(), parseSchedule() (+6 more)

### Community 53 - "schedule.int.test.ts"
Cohesion: 0.16
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 54 - "template/queries.ts"
Cohesion: 0.22
Nodes (10): metadata, TemplatePage(), Template, getTemplate(), listTemplates(), PreviewContact, previewContacts(), Sender (+2 more)

### Community 55 - "buildImportPreview"
Cohesion: 0.21
Nodes (10): confirmImport(), previewImport(), previewOptions(), validMapping(), check(), fullMapping(), save(), buildImportPreview() (+2 more)

### Community 56 - "vitest"
Cohesion: 0.28
Nodes (5): vitest, mapping, noAddr(), preview(), resolver()

## Knowledge Gaps
- **6 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-9110`, `RFC-8058`, `RFC-8058` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 434 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `require.ts`, `devDependencies`, `Button`, `inventory.tsx`, `package.json`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `validate.ts`, `db.ts`, `mx.ts`, `review-step.tsx`, `mime.ts`, `token.ts`, `vitest`, `ref_node_path`, `route.int.test.ts`, `tick.int.test.ts`, `schedule.int.test.ts`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireUser()` (e.g. with `Task 5.5: Design system tokens, UI primitives, app shell` and `supabaseSessionUser()`) actually correct?**
  _`requireUser()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-9110` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12615384615384614 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `require.ts`, `dependencies`, `schedule.ts`, `review-step.tsx`, `requireUser`, `token.ts`, `inventory.tsx`, `package.json`, `template/queries.ts`, `validate.ts`, `new/page.tsx`, `sidebar.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `db/server.ts`, `import.spec.ts`, `dependencies`, `schedule.ts`, `tick.ts`, `campaign.spec.ts`, `route.int.test.ts`, `package.json`, `draft.ts`, `schedule.int.test.ts`, `tick.int.test.ts`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._