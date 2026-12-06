# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 214 files · ~111,428 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1432 nodes · 4091 edges · 74 communities (60 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `441acd61`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- template/queries.ts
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
- inventory.tsx
- postcss.config.mjs
- types.ts
- ImportFlow
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- save.ts
- GmailConfigError
- require.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- vitest
- htmlPolicyViolations
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- tick/route.ts
- new/page.tsx
- mailboxes.ts
- require.ts
- campaign.spec.ts
- package.json
- tick.int.test.ts
- connect.ts
- middleware.ts
- require.ts
- admin.spec.ts
- dryRunSender
- Button
- nodemailer
- draft.ts
- senderFor
- oauth-store.ts
- import/actions.ts
- preview.ts
- tick.ts
- auditWith
- buildMime
- zod@^4.6.7
- Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)
- limits.test.ts
- dailyCap
- campaigns/actions.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- unsubscribe.spec.ts
- oauth-callback.int.test.ts
- InternalStream
- prepare
- ref_node_fs
- vitest
- geist
- react-dom@19.1.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `next` - 44 edges
5. `vitest` - 44 edges
6. `withService()` - 42 edges
7. `Callout()` - 41 edges
8. `react` - 39 edges
9. `requireUser()` - 37 edges
10. `withUser()` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (74 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.18
Nodes (16): Task 9: Pacing — caps, warm-up, windows, gaps, assertTimezone(), canSend(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, isWithinWindow(), MAILBOX_HARD_CAP, MAX_GAP_CEIL_S (+8 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "template/queries.ts"
Cohesion: 0.22
Nodes (10): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, TemplateListRow (+2 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, papaparse@^5.7.1, pg@^8.23.1 (+16 more)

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

### Community 13 - "connect/route.ts"
Cohesion: 0.12
Nodes (20): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, currentUser() (+12 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.06
Nodes (95): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), RemoveSuppressionButton(), CampaignPage() (+87 more)

### Community 18 - "types.ts"
Cohesion: 0.11
Nodes (24): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow (+16 more)

### Community 19 - "ImportFlow"
Cohesion: 0.24
Nodes (9): ImportFlow(), check(), fullMapping(), onFile(), save(), readFile(), ImportContactsPage(), maxDuration (+1 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (26): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, MailboxAuth, NO_RETRY (+18 more)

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
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 26 - "save.ts"
Cohesion: 0.14
Nodes (21): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), duplicateTemplate(), liveCampaignCount(), lockedCopy() (+13 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.11
Nodes (22): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+14 more)

### Community 28 - "require.int.test.ts"
Cohesion: 0.29
Nodes (3): ForbiddenError, D, closeDb()

### Community 29 - "sidebar.tsx"
Cohesion: 0.09
Nodes (32): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+24 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "vitest"
Cohesion: 0.23
Nodes (9): pg, auditWith(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+1 more)

### Community 33 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 34 - "parse.ts"
Cohesion: 0.15
Nodes (17): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+9 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "tick/route.ts"
Cohesion: 0.33
Nodes (8): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, loadAuths()

### Community 39 - "new/page.tsx"
Cohesion: 0.12
Nodes (29): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, Stepper() (+21 more)

### Community 40 - "mailboxes.ts"
Cohesion: 0.17
Nodes (16): Task 4: Engine + tick route + Test connection, addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), run(), addMailbox(), Env (+8 more)

### Community 41 - "require.ts"
Cohesion: 0.16
Nodes (20): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), remove(), AdminValidationError (+12 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, date-fns@^4.4.0, parse5@^7.3.0, @radix-ui/react-slot@^1.5.1, @radix-ui/react-tabs@^1.2.2, @radix-ui/react-toast@^1.3.2, engines, node (+9 more)

### Community 44 - "tick.int.test.ts"
Cohesion: 0.05
Nodes (46): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+38 more)

### Community 45 - "connect.ts"
Cohesion: 0.16
Nodes (17): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+9 more)

### Community 46 - "middleware.ts"
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 47 - "require.ts"
Cohesion: 0.18
Nodes (13): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+5 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "Button"
Cohesion: 0.05
Nodes (99): class-variance-authority, lucide-react, next, react, AddMailboxDialog(), submit(), STATUS_OPTIONS, TestMailboxButton() (+91 more)

### Community 52 - "draft.ts"
Cohesion: 0.23
Nodes (16): CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule(), setCampaignContacts() (+8 more)

### Community 54 - "oauth-store.ts"
Cohesion: 0.22
Nodes (12): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+4 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.19
Nodes (14): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+6 more)

### Community 56 - "preview.ts"
Cohesion: 0.18
Nodes (11): buildImportPreview(), clean(), ColumnMapping, ContactRow, ImportPreview, PreviewOptions, sortByRow(), mapping (+3 more)

### Community 57 - "tick.ts"
Cohesion: 0.09
Nodes (27): Rulings, TestMailboxDeps, domainCapFromEnv(), MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError() (+19 more)

### Community 58 - "auditWith"
Cohesion: 0.15
Nodes (18): Task 11: Templates & campaign builder UI, assertId(), CampaignErrorCode, CampaignRow, cancelCampaign(), COPY, lockCampaign(), pauseCampaign() (+10 more)

### Community 59 - "buildMime"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 61 - "Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)"
Cohesion: 0.33
Nodes (5): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 63 - "dailyCap"
Cohesion: 0.21
Nodes (11): date-fns-tz@^3.2.0, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay() (+3 more)

### Community 64 - "campaigns/actions.ts"
Cohesion: 0.21
Nodes (21): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+13 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "oauth-callback.int.test.ts"
Cohesion: 0.15
Nodes (11): COOKIE_MAX_AGE_S, cookieFor(), deps(), ENV, loadAuthsViaService(), NOW, Over, params() (+3 more)

### Community 71 - "prepare"
Cohesion: 0.24
Nodes (8): gapBounds(), nextGapSeconds(), prepare(), cancel(), defer(), fail(), release(), suppressionCandidates()

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **7 isolated node(s):** `RFC-7636`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-5322` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 545 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `devDependencies`, `connect/route.ts`, `inventory.tsx`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `save.ts`, `GmailConfigError`, `require.int.test.ts`, `vitest`, `htmlPolicyViolations`, `parse.ts`, `mx.ts`, `require.ts`, `package.json`, `tick.int.test.ts`, `middleware.ts`, `require.ts`, `Button`, `draft.ts`, `oauth-store.ts`, `preview.ts`, `auditWith`, `buildMime`, `limits.test.ts`, `dailyCap`, `oauth-callback.int.test.ts`, `prepare`, `ref_node_fs`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `RFC-7636`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `campaigns/actions.ts`, `template/queries.ts`, `dependencies`, `new/page.tsx`, `mailboxes.ts`, `require.ts`, `package.json`, `tick.int.test.ts`, `connect/route.ts`, `connect.ts`, `require.ts`, `inventory.tsx`, `middleware.ts`, `save.ts`, `sidebar.tsx`, `limits.test.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `import.spec.ts`, `dependencies`, `save.ts`, `oauth-callback.int.test.ts`, `require.ts`, `campaign.spec.ts`, `package.json`, `tick.int.test.ts`, `admin.spec.ts`, `draft.ts`, `oauth-store.ts`, `tick.ts`, `auditWith`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._