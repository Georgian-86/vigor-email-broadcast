# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 208 files · ~104,573 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1358 nodes · 3861 edges · 67 communities (55 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81957df9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- htmlPolicyViolations
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- zip-guard.test.ts
- eslint.config.mjs
- scripts
- import-flow.tsx
- postcss.config.mjs
- types.ts
- parse5
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- GmailConfigError
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- vitest
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- template/queries.ts
- vitest
- mailboxes.ts
- require.ts
- campaign.spec.ts
- @radix-ui/react-select
- token.ts
- @radix-ui/react-toast
- callback/route.ts
- route.int.test.ts
- admin.spec.ts
- geist
- inventory.tsx
- tick.int.test.ts
- draft.ts
- schedule.int.test.ts
- tick/route.ts
- ImportFlow
- preview.ts
- tick.ts
- auditWith
- buildMime
- Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)
- limits.test.ts
- ref_node_fs
- Phase 2 backlog (deferred from Phase 1 reviews)
- Button
- InternalStream
- react-dom@19.1.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `vitest` - 42 edges
5. `Callout()` - 41 edges
6. `next` - 40 edges
7. `react` - 39 edges
8. `withUser()` - 37 edges
9. `requireUser()` - 37 edges
10. `lucide-react` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (67 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (33): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend() (+25 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+22 more)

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

### Community 13 - "zip-guard.test.ts"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "import-flow.tsx"
Cohesion: 0.10
Nodes (57): class-variance-authority@^0.7.1, class-variance-authority, date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON (+49 more)

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (21): Task 1: Migration 0008 — auth mode, OAuth status, private token table, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+13 more)

### Community 19 - "parse5"
Cohesion: 0.20
Nodes (6): parse5@^7.3.0, @radix-ui/react-alert-dialog@^1.2.2, tailwind-merge@^3.7.3, parse5, @radix-ui/react-alert-dialog, tailwind-merge

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (29): Task 7: Gmail client + MIME builder, decodeKey(), dryRunSender(), Env, gmailSenderFor(), client(), GmailSendError, MailboxAuth (+21 more)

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
Cohesion: 0.24
Nodes (7): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, HEADERS, ROWS

### Community 26 - "TemplateForm"
Cohesion: 0.17
Nodes (17): SaveTemplateResult, duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+9 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.11
Nodes (20): Review Focus, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError, GmailConfigError (+12 more)

### Community 28 - "tick.int.test.ts"
Cohesion: 0.17
Nodes (14): UserRole, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN (+6 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.07
Nodes (40): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+32 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "vitest"
Cohesion: 0.31
Nodes (7): pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+5 more)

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
Cohesion: 0.29
Nodes (9): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+1 more)

### Community 40 - "mailboxes.ts"
Cohesion: 0.12
Nodes (25): Task 4: Engine + tick route + Test connection, addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), TestMailboxButton(), run(), addMailbox() (+17 more)

### Community 41 - "require.ts"
Cohesion: 0.09
Nodes (35): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+27 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 44 - "token.ts"
Cohesion: 0.18
Nodes (12): ConfirmPage(), DonePage(), metadata, UnsubCard(), loadConfig(), Env, mac(), makeUnsubToken() (+4 more)

### Community 46 - "callback/route.ts"
Cohesion: 0.11
Nodes (21): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+13 more)

### Community 47 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "inventory.tsx"
Cohesion: 0.06
Nodes (84): react, AddMailboxDialog(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, RemoveSuppressionButton(), UploadSuppressionsDialog() (+76 more)

### Community 51 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (7): ALL_DAYS, Call, deps(), ENV, fakeSender(), senderFor(), seed()

### Community 52 - "draft.ts"
Cohesion: 0.26
Nodes (16): CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule() (+8 more)

### Community 53 - "schedule.int.test.ts"
Cohesion: 0.15
Nodes (10): submit(), ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q() (+2 more)

### Community 54 - "tick/route.ts"
Cohesion: 0.31
Nodes (8): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, loadAuths()

### Community 55 - "ImportFlow"
Cohesion: 0.18
Nodes (15): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+7 more)

### Community 56 - "preview.ts"
Cohesion: 0.18
Nodes (11): buildImportPreview(), clean(), ColumnMapping, ContactRow, COOLDOWN_DAYS, PreviewOptions, sortByRow(), mapping (+3 more)

### Community 57 - "tick.ts"
Cohesion: 0.11
Nodes (26): Rulings, TestMailboxDeps, auditWith(), AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+18 more)

### Community 58 - "auditWith"
Cohesion: 0.14
Nodes (27): Task 11: Templates & campaign builder UI, CampaignListRow, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption, assertId() (+19 more)

### Community 59 - "buildMime"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 61 - "Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)"
Cohesion: 0.33
Nodes (5): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 63 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "Button"
Cohesion: 0.06
Nodes (84): lucide-react, next, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+76 more)

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-5322` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 515 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `htmlPolicyViolations`, `devDependencies`, `zip-guard.test.ts`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `GmailConfigError`, `tick.int.test.ts`, `sidebar.tsx`, `vitest`, `mx.ts`, `require.ts`, `token.ts`, `callback/route.ts`, `route.int.test.ts`, `inventory.tsx`, `tick.int.test.ts`, `draft.ts`, `schedule.int.test.ts`, `preview.ts`, `tick.ts`, `buildMime`, `limits.test.ts`, `ref_node_fs`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09041835357624832 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `dependencies`, `devDependencies`, `template/queries.ts`, `mailboxes.ts`, `require.ts`, `token.ts`, `callback/route.ts`, `import-flow.tsx`, `inventory.tsx`, `TemplateForm`, `sidebar.tsx`, `limits.test.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `import.spec.ts`, `dependencies`, `devDependencies`, `TemplateForm`, `mailboxes.ts`, `require.ts`, `campaign.spec.ts`, `route.int.test.ts`, `admin.spec.ts`, `tick.int.test.ts`, `draft.ts`, `schedule.int.test.ts`, `tick/route.ts`, `tick.ts`, `auditWith`, `tick.int.test.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._