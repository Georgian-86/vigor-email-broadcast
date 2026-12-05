# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 98 files · ~32,113 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .csv 3, (none) 2, .example 1)

## Summary
- 622 nodes · 1193 edges · 35 communities (19 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4577731`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- geist
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- package.json
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- parse.ts
- eslint.config.mjs
- scripts
- login/page.tsx
- postcss.config.mjs
- types.ts
- dependencies
- tailwind-merge
- render.ts
- vitest
- @playwright/test
- Vigor Outreach — Design System (DESIGN.md)
- @radix-ui/react-toast
- sidebar.tsx
- inventory.tsx
- zod@^4.6.7
- date-fns-tz@^3.2.0
- disposable-email-domains.d.ts
- nodemailer@^10.6.3
- @radix-ui/react-alert-dialog
- @radix-ui/react-slot
- @supabase/supabase-js@^2.120.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `react` - 24 edges
4. `vitest` - 18 edges
5. `compilerOptions` - 16 edges
6. `Review Focus` - 16 edges
7. `lucide-react` - 16 edges
8. `Button` - 14 edges
9. `next` - 14 edges
10. `ICON` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Task 5: Import — parse, normalise, classify` --references--> `checkMx()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/mx.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `Task 4: Template engine — placeholders, fallbacks, spintax, lint` --references--> `titleCaseName()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- None detected.

## Communities (35 total, 16 thin omitted)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.06
Nodes (49): Task 3: Auth — Google sign-in restricted to company domain, Task 5.5: Design system tokens, UI primitives, app shell, nextConfig, next, pg, AppLayout(), GET(), AppShell() (+41 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.12
Nodes (15): clsx@^2.1.1, googleapis@^191.0.0, papaparse@^5.7.1, @radix-ui/react-select@^2.4.2, react-dom@19.1.0, engines, node, name (+7 more)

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
Cohesion: 0.08
Nodes (32): RFC-5321, Task 5: Import — parse, normalise, classify, classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, checkMx() (+24 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (23): CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign, CampaignContact (+15 more)

### Community 19 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, disposable-email-domains@^1.0.62, exceljs@^4.4.0, jszip@^3.10.2, lucide-react@^1.88.0, next@15.5.29 (+14 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+32 more)

### Community 22 - "vitest"
Cohesion: 0.05
Nodes (27): OUT, THEMES, VIEWPORTS, vitest, DevUiPage(), metadata, contrast(), css (+19 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 26 - "sidebar.tsx"
Cohesion: 0.08
Nodes (35): metadata, RootLayout(), viewport, AppShellProps, Quota, ADMIN, initials(), isActive() (+27 more)

### Community 27 - "inventory.tsx"
Cohesion: 0.05
Nodes (87): class-variance-authority, lucide-react, react, metadata, OverviewPage(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES (+79 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 264 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `require.ts`, `package.json`, `devDependencies`, `parse.ts`, `render.ts`, `inventory.tsx`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **What connects `RFC-5321` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `package.json`, `login/page.tsx`, `dependencies`, `vitest`, `sidebar.tsx`, `inventory.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05875251509054326 - nodes in this community are weakly interconnected._
- **Why does `react` connect `inventory.tsx` to `sidebar.tsx`, `dependencies`, `package.json`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._