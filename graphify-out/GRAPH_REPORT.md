# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 116 files · ~41,606 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 761 nodes · 1573 edges · 40 communities (33 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `746ffefe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- parse.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- preview.ts
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- package.json
- client.test.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- db.ts
- geist
- mime.ts
- vitest
- sidebar.tsx
- disposable-email-domains.d.ts
- actions.ts
- mx.ts
- commit.ts
- copy.ts
- import.spec.ts
- make-fixtures.ts
- tokens.test.ts
- preview.int.test.ts
- login/page.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `ImportFlow()` - 26 edges
4. `react` - 25 edges
5. `vitest` - 24 edges
6. `lucide-react` - 18 edges
7. `compilerOptions` - 16 edges
8. `Button` - 16 edges
9. `Review Focus` - 16 edges
10. `ICON` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5: Import — parse, normalise, classify` --references--> `checkMx()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/mx.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (40 total, 7 thin omitted)

### Community 0 - "parse.ts"
Cohesion: 0.15
Nodes (17): jszip@^3.10.2, papaparse@^5.7.1, jszip, papaparse, assertSafeZip(), cellText(), cellToString(), Field (+9 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.08
Nodes (38): Task 3: Auth — Google sign-in restricted to company domain, nextConfig, @supabase/ssr@^0.12.7, next, @supabase/ssr, AppLayout(), GET(), AppShell() (+30 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+18 more)

### Community 5 - "devDependencies"
Cohesion: 0.07
Nodes (26): devDependencies, eslint@^9, eslint-config-next@15.5.29, @playwright/test@^1.65.2, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2 (+18 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "preview.ts"
Cohesion: 0.16
Nodes (14): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview(), clean() (+6 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (99): class-variance-authority, lucide-react, react, parseUpload(), FIELDS, ImportFlow(), onFile(), readFile() (+91 more)

### Community 18 - "types.ts"
Cohesion: 0.08
Nodes (26): BadgeProps, BadgeTone, badgeVariants, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent (+18 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, @radix-ui/react-slot@^1.5.1, @radix-ui/react-tabs@^1.2.2, @supabase/supabase-js@^2.120.0, zod@^4.6.7, @types/pg@^8.23.1, engines, node (+9 more)

### Community 20 - "client.test.ts"
Cohesion: 0.08
Nodes (23): decodeKey(), dryRunSender(), Env, GmailConfigError, gmailSenderFor(), client(), GmailSendError, NO_RETRY (+15 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+31 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "db.ts"
Cohesion: 0.20
Nodes (13): pg, D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+5 more)

### Community 27 - "mime.ts"
Cohesion: 0.19
Nodes (15): nodemailer@^10.6.3, nodemailer, assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError (+7 more)

### Community 28 - "vitest"
Cohesion: 0.28
Nodes (3): vitest, DevUiPage(), metadata

### Community 29 - "sidebar.tsx"
Cohesion: 0.07
Nodes (37): @radix-ui/react-toast@^1.3.2, @radix-ui/react-toast, metadata, RootLayout(), viewport, AppShellProps, Quota, ADMIN (+29 more)

### Community 31 - "actions.ts"
Cohesion: 0.18
Nodes (14): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), Failure, parse(), previewImport(), previewOptions(), UploadInfo (+6 more)

### Community 32 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 33 - "commit.ts"
Cohesion: 0.25
Nodes (7): audit(), auditWith(), CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 34 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 37 - "tokens.test.ts"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 38 - "preview.int.test.ts"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 39 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

## Knowledge Gaps
- **3 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 314 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `mx.ts`, `require.ts`, `devDependencies`, `tokens.test.ts`, `preview.int.test.ts`, `preview.ts`, `inventory.tsx`, `package.json`, `client.test.ts`, `render.ts`, `contrast.test.ts`, `db.ts`, `mime.ts`?**
  _High betweenness centrality (0.224) - this node is a cross-community bridge._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `dependencies`, `login/page.tsx`, `inventory.tsx`, `package.json`, `vitest`, `sidebar.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07547169811320754 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `require.ts` to `PRD — Vigor Outreach (internal cold-email tool)`, `preview.ts`, `db.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._