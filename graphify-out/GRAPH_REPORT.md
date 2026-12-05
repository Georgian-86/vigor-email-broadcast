# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 97 files · ~31,526 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .csv 3, (none) 2, .example 1)

## Summary
- 616 nodes · 1180 edges · 31 communities (19 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5144f30d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- geist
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
- @radix-ui/react-dialog
- postcss.config.mjs
- types.ts
- package.json
- tailwind-merge
- render.ts
- vitest
- @playwright/test
- Vigor Outreach — Design System (DESIGN.md)
- @radix-ui/react-toast
- sidebar.tsx
- inventory.tsx
- zod@^4.6.7
- disposable-email-domains.d.ts
- db.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 54 edges
2. `UiInventory()` - 47 edges
3. `react` - 23 edges
4. `vitest` - 17 edges
5. `lucide-react` - 16 edges
6. `compilerOptions` - 16 edges
7. `Review Focus` - 16 edges
8. `next` - 14 edges
9. `Button` - 13 edges
10. `ICON` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5: Import — parse, normalise, classify` --references--> `checkMx()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/mx.ts
- `Task 4: Template engine — placeholders, fallbacks, spintax, lint` --references--> `titleCaseName()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (31 total, 12 thin omitted)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.08
Nodes (34): Task 3: Auth — Google sign-in restricted to company domain, Task 5.5: Design system tokens, UI primitives, app shell, nextConfig, next, AppLayout(), GET(), AppShell(), assertNoDevAuthInProduction() (+26 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, date-fns@^4.4.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1 (+17 more)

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

### Community 13 - "parse.ts"
Cohesion: 0.07
Nodes (38): RFC-5321, Task 5: Import — parse, normalise, classify, Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, classifyRow() (+30 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 18 - "types.ts"
Cohesion: 0.07
Nodes (33): QuotaCard(), Badge(), BadgeProps, BadgeTone, badgeVariants, FILL, Meter(), MeterProps (+25 more)

### Community 19 - "package.json"
Cohesion: 0.12
Nodes (15): class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, @radix-ui/react-tabs@^1.2.2, @supabase/supabase-js@^2.120.0, engines, node, name (+7 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+30 more)

### Community 22 - "vitest"
Cohesion: 0.06
Nodes (27): OUT, THEMES, VIEWPORTS, vitest, DevUiPage(), metadata, contrast(), css (+19 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 26 - "sidebar.tsx"
Cohesion: 0.08
Nodes (34): @radix-ui/react-tooltip@^1.4.2, @radix-ui/react-tooltip, metadata, RootLayout(), viewport, AppShellProps, Quota, ADMIN (+26 more)

### Community 27 - "inventory.tsx"
Cohesion: 0.06
Nodes (80): lucide-react, react, metadata, OverviewPage(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel() (+72 more)

### Community 32 - "db.ts"
Cohesion: 0.18
Nodes (15): pg, getPool(), inTransaction(), withUser(), D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+7 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 261 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `db.ts`, `require.ts`, `devDependencies`, `parse.ts`, `package.json`, `render.ts`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **What connects `RFC-5321` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `dependencies`, `package.json`, `vitest`, `sidebar.tsx`, `inventory.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0824829931972789 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `db.ts` to `PRD — Vigor Outreach (internal cold-email tool)`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._