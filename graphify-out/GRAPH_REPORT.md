# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 133 files · ~52,989 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 884 nodes · 1880 edges · 52 communities (38 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `08f93285`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tick.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- pacing.ts
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- googleapis
- client.test.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- preview.ts
- geist
- mime.ts
- db.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- actions.ts
- commit.ts
- route.int.test.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- tick.int.test.ts
- tick/route.ts
- @radix-ui/react-dialog
- @radix-ui/react-select
- prepare
- @supabase/ssr
- @supabase/supabase-js@^2.120.0
- vitest
- copy.ts
- withService
- preview.int.test.ts
- nodemailer
- @radix-ui/react-tabs
- zod@^4.6.7

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `vitest` - 28 edges
4. `ImportFlow()` - 26 edges
5. `react` - 25 edges
6. `withService()` - 20 edges
7. `Button` - 18 edges
8. `lucide-react` - 18 edges
9. `prepare()` - 17 edges
10. `next` - 17 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Tick (every minute)` --references--> `GmailConfigError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Tick (every minute)` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts

## Import Cycles
- None detected.

## Communities (52 total, 14 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.11
Nodes (22): domainCapFromEnv(), MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+14 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.07
Nodes (36): Task 5.5: Design system tokens, UI primitives, app shell, nextConfig, next, AppLayout(), GET(), DevUiPage(), metadata, metadata (+28 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, exceljs@^4.4.0, jszip@^3.10.2 (+22 more)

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

### Community 13 - "pacing.ts"
Cohesion: 0.19
Nodes (15): assertTimezone(), CanSendResult, dailyCap(), DOMAIN_DAILY_CAP_DEFAULT, isWithinWindow(), MAILBOX_HARD_CAP, nextGapSeconds(), nextWindowStart() (+7 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (102): class-variance-authority, lucide-react, react, FIELDS, ImportFlow(), onFile(), readFile(), Stage (+94 more)

### Community 18 - "types.ts"
Cohesion: 0.08
Nodes (24): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+16 more)

### Community 19 - "googleapis"
Cohesion: 0.20
Nodes (6): googleapis@^191.0.0, papaparse@^5.7.1, engines, node, googleapis, papaparse

### Community 20 - "client.test.ts"
Cohesion: 0.11
Nodes (20): decodeKey(), Env, GmailConfigError, gmailSenderFor(), client(), GmailSendError, NO_RETRY, NotAllowedMailbox (+12 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+32 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.18
Nodes (5): OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.ts"
Cohesion: 0.15
Nodes (16): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview(), clean() (+8 more)

### Community 27 - "mime.ts"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 28 - "db.ts"
Cohesion: 0.18
Nodes (14): pg, D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+6 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.08
Nodes (35): metadata, RootLayout(), viewport, AppShellProps, Quota, QuotaCard(), ADMIN, initials() (+27 more)

### Community 31 - "actions.ts"
Cohesion: 0.22
Nodes (13): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+5 more)

### Community 32 - "commit.ts"
Cohesion: 0.29
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 33 - "route.int.test.ts"
Cohesion: 0.08
Nodes (31): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+23 more)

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

### Community 38 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (8): ALL_DAYS, Call, deps(), ENV, events(), fakeSender(), senderFor(), q()

### Community 39 - "tick/route.ts"
Cohesion: 0.19
Nodes (9): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, dryRunSender() (+1 more)

### Community 42 - "prepare"
Cohesion: 0.23
Nodes (11): Tick (every minute), auditWith(), canSend(), prepare(), cancel(), defer(), fail(), release() (+3 more)

### Community 45 - "vitest"
Cohesion: 0.21
Nodes (5): vitest, files(), root, scanned, TOKEN_SOURCE

### Community 46 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 47 - "withService"
Cohesion: 0.52
Nodes (5): audit(), getPool(), inTransaction(), withService(), withUser()

### Community 48 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5322`, `RFC-5322`, `RFC-9110`, `RFC-8058` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 357 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `route.int.test.ts`, `require.ts`, `devDependencies`, `tick.int.test.ts`, `mx.ts`, `prepare`, `pacing.ts`, `preview.int.test.ts`, `inventory.tsx`, `client.test.ts`, `render.ts`, `contrast.test.ts`, `preview.ts`, `mime.ts`, `db.ts`?**
  _High betweenness centrality (0.168) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5322`, `RFC-5322` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11384615384615385 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `route.int.test.ts`, `dependencies`, `devDependencies`, `inventory.tsx`, `sidebar.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `tick.ts`, `route.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `tick.int.test.ts`, `withService`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._