# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 177 files · ~78,477 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1159 nodes · 3131 edges · 65 communities (47 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 48 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b9a09df`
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
- save.ts
- preview.ts
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- import/actions.ts
- db/server.ts
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- schedule.ts
- htmlPolicyViolations
- tick.ts
- requireUser
- campaign.spec.ts
- mime.ts
- token.ts
- vitest
- TemplateForm
- validate.ts
- geist
- tick/route.ts
- senderFor
- draft.ts
- senderFor
- template/queries.ts
- buildImportPreview
- vitest
- u/layout.tsx
- tickDeps
- papaparse
- @radix-ui/react-alert-dialog
- @radix-ui/react-dialog
- @radix-ui/react-select
- react-dom@19.1.0
- @supabase/ssr

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `UiInventory()` - 47 edges
3. `Button` - 42 edges
4. `react` - 37 edges
5. `requireUser()` - 36 edges
6. `withUser()` - 36 edges
7. `Callout()` - 35 edges
8. `next` - 34 edges
9. `vitest` - 34 edges
10. `lucide-react` - 33 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts

## Import Cycles
- None detected.

## Communities (65 total, 18 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.11
Nodes (29): Task 9: Pacing — caps, warm-up, windows, gaps, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend(), CanSendResult (+21 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.09
Nodes (27): Task 3: Auth — Google sign-in restricted to company domain, GET(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims, hdFromUser(), isAllowedUser() (+19 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29 (+17 more)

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
Cohesion: 0.05
Nodes (90): nextConfig, class-variance-authority, lucide-react, next, react, ModeStep(), next(), OPTIONS (+82 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (104): date-fns-tz, CampaignPage(), metadata, STATUS_ORDER, Loading(), Checkbox(), ContactsStep(), capNote() (+96 more)

### Community 18 - "types.ts"
Cohesion: 0.12
Nodes (15): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact, ContactStatus (+7 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (17): exceljs@^4.4.0, googleapis@^191.0.0, jszip@^3.10.2, @radix-ui/react-tabs@^1.2.2, @radix-ui/react-toast@^1.3.2, zod@^4.6.7, engines, node (+9 more)

### Community 20 - "client.ts"
Cohesion: 0.10
Nodes (23): Task 7: Gmail client + MIME builder, decodeKey(), Env, GmailAuthError, GmailConfigError, gmailSenderFor(), client(), GmailSendError (+15 more)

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
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), suggestMapping(), HEADERS (+1 more)

### Community 26 - "save.ts"
Cohesion: 0.24
Nodes (11): duplicateTemplateAction(), SaveTemplateResult, duplicate(), duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked (+3 more)

### Community 27 - "preview.ts"
Cohesion: 0.20
Nodes (10): INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, buildImportPreview(), clean(), ContactRow, InvalidReason, sortByRow() (+2 more)

### Community 28 - "tick.int.test.ts"
Cohesion: 0.09
Nodes (27): pg, vitest, D, ALL_DAYS, draft(), ENV, messages(), q() (+19 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.09
Nodes (29): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+21 more)

### Community 31 - "import/actions.ts"
Cohesion: 0.14
Nodes (13): BAD_MAPPING, Failure, UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, CampaignAccessError, commitImport(), CommitResult (+5 more)

### Community 32 - "db/server.ts"
Cohesion: 0.42
Nodes (7): audit(), auditWith(), getPool(), inTransaction(), withService(), unsubscribe(), UnsubscribeSource

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES, MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "schedule.ts"
Cohesion: 0.14
Nodes (26): Task 11: Templates & campaign builder UI, CampaignListRow, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption, assertId() (+18 more)

### Community 39 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 40 - "tick.ts"
Cohesion: 0.12
Nodes (20): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver(), Env (+12 more)

### Community 41 - "requireUser"
Cohesion: 0.19
Nodes (20): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+12 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "mime.ts"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 44 - "token.ts"
Cohesion: 0.11
Nodes (23): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+15 more)

### Community 45 - "vitest"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 47 - "TemplateForm"
Cohesion: 0.31
Nodes (7): saveTemplateAction(), htmlToText(), kb(), TemplateForm(), onFile(), save(), utf8Bytes()

### Community 48 - "validate.ts"
Cohesion: 0.31
Nodes (7): encoder, kb(), TEMPLATE_LIMITS, TemplateField, TemplateInput, validateTemplate(), base

### Community 50 - "tick/route.ts"
Cohesion: 0.17
Nodes (11): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, emptyResult() (+3 more)

### Community 52 - "draft.ts"
Cohesion: 0.28
Nodes (15): CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule(), setCampaignContacts() (+7 more)

### Community 54 - "template/queries.ts"
Cohesion: 0.29
Nodes (9): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+1 more)

### Community 55 - "buildImportPreview"
Cohesion: 0.24
Nodes (12): confirmImport(), parse(), parseUpload(), previewImport(), previewOptions(), validMapping(), ImportFlow(), check() (+4 more)

### Community 56 - "vitest"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-9110`, `RFC-8058`, `RFC-5322`, `RFC-5321` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 428 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `tick.int.test.ts` to `pacing.ts`, `require.ts`, `devDependencies`, `Button`, `inventory.tsx`, `package.json`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `preview.ts`, `mx.ts`, `htmlPolicyViolations`, `mime.ts`, `token.ts`, `vitest`, `ref_node_path`, `validate.ts`, `draft.ts`, `vitest`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireUser()` (e.g. with `Task 5.5: Design system tokens, UI primitives, app shell` and `supabaseSessionUser()`) actually correct?**
  _`requireUser()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-8058`, `RFC-9110`, `RFC-8058` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10588235294117647 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `tick.int.test.ts` to `db/server.ts`, `import.spec.ts`, `dependencies`, `schedule.ts`, `tick.ts`, `campaign.spec.ts`, `package.json`, `draft.ts`, `save.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `require.ts`, `dependencies`, `requireUser`, `token.ts`, `inventory.tsx`, `package.json`, `template/queries.ts`, `u/layout.tsx`, `save.ts`, `sidebar.tsx`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._