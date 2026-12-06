# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 112 files · ~38,640 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 707 nodes · 1484 edges · 42 communities (31 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70161855`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- import.test.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- parse.ts
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- package.json
- actions.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- db.ts
- toast.tsx
- withService
- mx.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- preview.ts
- copy.ts
- preview.int.test.ts
- date-fns@^4.4.0
- import.spec.ts
- make-fixtures.ts
- tokens.test.ts
- disposable-email-domains
- tailwindcss@^4
- ui/page.tsx
- @radix-ui/react-dialog

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `ImportFlow()` - 26 edges
4. `react` - 25 edges
5. `vitest` - 22 edges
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

## Communities (42 total, 11 thin omitted)

### Community 0 - "import.test.ts"
Cohesion: 0.17
Nodes (12): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET (+4 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.07
Nodes (37): Task 3: Auth — Google sign-in restricted to company domain, nextConfig, @supabase/ssr@^0.12.7, next, @supabase/ssr, ImportContactsPage(), maxDuration, metadata (+29 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, pg@^8.23.1 (+16 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, @playwright/test@^1.65.2, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+16 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "parse.ts"
Cohesion: 0.18
Nodes (15): papaparse@^5.7.1, papaparse, assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES (+7 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.06
Nodes (92): class-variance-authority, lucide-react, react, FIELDS, ImportFlow(), Stage, Upload, day (+84 more)

### Community 18 - "types.ts"
Cohesion: 0.08
Nodes (24): CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign, CampaignContact (+16 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-select@^2.4.2, @supabase/supabase-js@^2.120.0, tailwind-merge@^3.7.3, @types/react@^19, engines, node, name (+7 more)

### Community 20 - "actions.ts"
Cohesion: 0.15
Nodes (18): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions() (+10 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+31 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.22
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "db.ts"
Cohesion: 0.20
Nodes (13): pg, D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+5 more)

### Community 26 - "toast.tsx"
Cohesion: 0.11
Nodes (16): geist@^1.9.2, @radix-ui/react-toast@^1.3.2, geist, @radix-ui/react-toast, metadata, RootLayout(), viewport, ToastContext (+8 more)

### Community 27 - "withService"
Cohesion: 0.23
Nodes (11): audit(), auditWith(), getPool(), inTransaction(), withService(), withUser(), CampaignAccessError, commitImport() (+3 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.11
Nodes (29): AppLayout(), AppShell(), AppShellProps, Quota, QuotaCard(), ADMIN, initials(), isActive() (+21 more)

### Community 31 - "preview.ts"
Cohesion: 0.31
Nodes (6): buildImportPreview(), clean(), ContactRow, COOLDOWN_DAYS, sortByRow(), suppressionCandidates()

### Community 32 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 33 - "preview.int.test.ts"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "tokens.test.ts"
Cohesion: 0.24
Nodes (5): vitest, files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 288 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `tokens.test.ts` to `import.test.ts`, `preview.int.test.ts`, `require.ts`, `devDependencies`, `ui/page.tsx`, `inventory.tsx`, `package.json`, `render.ts`, `contrast.test.ts`, `db.ts`, `mx.ts`, `preview.ts`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **What connects `RFC-5321` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `dependencies`, `ui/page.tsx`, `inventory.tsx`, `package.json`, `toast.tsx`, `sidebar.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07184325108853411 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withService` to `PRD — Vigor Outreach (internal cold-email tool)`, `db.ts`, `preview.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._