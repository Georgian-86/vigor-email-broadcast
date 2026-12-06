# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 126 files · ~44,102 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 810 nodes · 1682 edges · 42 communities (28 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0cf48960`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- unsubscribe.spec.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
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
- vitest
- geist
- mime.ts
- vitest
- sidebar.tsx
- disposable-email-domains.d.ts
- import-flow.tsx
- [token]/route.ts
- import.spec.ts
- make-fixtures.ts
- tokens.test.ts
- nodemailer
- @radix-ui/react-dialog
- @radix-ui/react-select
- @radix-ui/react-tabs
- @supabase/ssr
- @supabase/supabase-js@^2.120.0
- zod@^4.6.7

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `ImportFlow()` - 26 edges
4. `vitest` - 26 edges
5. `react` - 25 edges
6. `Button` - 18 edges
7. `lucide-react` - 18 edges
8. `next` - 17 edges
9. `compilerOptions` - 16 edges
10. `Review Focus` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `Task 4: Template engine — placeholders, fallbacks, spintax, lint` --references--> `titleCaseName()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (42 total, 14 thin omitted)

### Community 0 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.06
Nodes (39): Task 3: Auth — Google sign-in restricted to company domain, nextConfig, next, ImportContactsPage(), maxDuration, metadata, AppLayout(), GET() (+31 more)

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

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (81): class-variance-authority, lucide-react, react, metadata, OverviewPage(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES (+73 more)

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (23): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+15 more)

### Community 19 - "googleapis"
Cohesion: 0.20
Nodes (6): googleapis@^191.0.0, papaparse@^5.7.1, engines, node, googleapis, papaparse

### Community 20 - "client.test.ts"
Cohesion: 0.08
Nodes (23): decodeKey(), dryRunSender(), Env, GmailConfigError, gmailSenderFor(), client(), GmailSendError, NO_RETRY (+15 more)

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

### Community 25 - "vitest"
Cohesion: 0.05
Nodes (55): RFC-5321, Task 5: Import — parse, normalise, classify, pg, audit(), auditWith(), getPool(), inTransaction(), withService() (+47 more)

### Community 27 - "mime.ts"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 28 - "vitest"
Cohesion: 0.28
Nodes (3): vitest, DevUiPage(), metadata

### Community 29 - "sidebar.tsx"
Cohesion: 0.08
Nodes (32): metadata, RootLayout(), viewport, AppShellProps, Quota, QuotaCard(), ADMIN, initials() (+24 more)

### Community 31 - "import-flow.tsx"
Cohesion: 0.07
Nodes (55): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+47 more)

### Community 33 - "[token]/route.ts"
Cohesion: 0.11
Nodes (24): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+16 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "tokens.test.ts"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-9110`, `RFC-8058`, `RFC-5322`, `RFC-5322` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 334 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `[token]/route.ts`, `require.ts`, `tokens.test.ts`, `devDependencies`, `inventory.tsx`, `client.test.ts`, `render.ts`, `contrast.test.ts`, `vitest`, `mime.ts`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-9110`, `RFC-8058` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `[token]/route.ts`, `dependencies`, `devDependencies`, `inventory.tsx`, `vitest`, `sidebar.tsx`, `import-flow.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06120218579234973 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `vitest` to `PRD — Vigor Outreach (internal cold-email tool)`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._