# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 109 files · ~37,644 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 700 nodes · 1471 edges · 43 communities (30 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `844a1254`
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
- react
- postcss.config.mjs
- types.ts
- @radix-ui/react-toast
- import-flow.tsx
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- db.ts
- toast.tsx
- inventory.tsx
- zod@^4.6.7
- sidebar.tsx
- disposable-email-domains.d.ts
- badge.tsx
- dialog.tsx
- @radix-ui/react-slot
- utils.ts
- import.spec.ts
- make-fixtures.ts
- tokens.test.ts
- stepper.tsx
- vitest
- ui/page.tsx
- @radix-ui/react-dialog
- @supabase/ssr

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `ImportFlow()` - 26 edges
4. `react` - 25 edges
5. `vitest` - 20 edges
6. `lucide-react` - 18 edges
7. `compilerOptions` - 16 edges
8. `Review Focus` - 16 edges
9. `Button` - 16 edges
10. `next` - 15 edges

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

## Communities (43 total, 13 thin omitted)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.07
Nodes (41): Task 3: Auth — Google sign-in restricted to company domain, nextConfig, next, ImportContactsPage(), metadata, AppLayout(), GET(), AppShell() (+33 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, clsx@^2.1.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, papaparse@^5.7.1 (+20 more)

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

### Community 13 - "parse.ts"
Cohesion: 0.07
Nodes (38): RFC-5321, Task 5: Import — parse, normalise, classify, Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, classifyRow() (+30 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "react"
Cohesion: 0.12
Nodes (23): class-variance-authority@^0.7.1, class-variance-authority, lucide-react, react, metadata, OverviewPage(), LoginButton(), ERRORS (+15 more)

### Community 18 - "types.ts"
Cohesion: 0.08
Nodes (24): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+16 more)

### Community 19 - "@radix-ui/react-toast"
Cohesion: 0.14
Nodes (8): date-fns@^4.4.0, nodemailer@^10.6.3, @radix-ui/react-toast@^1.3.2, engines, node, date-fns, nodemailer, @radix-ui/react-toast

### Community 20 - "import-flow.tsx"
Cohesion: 0.09
Nodes (45): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+37 more)

### Community 21 - "render.ts"
Cohesion: 0.07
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

### Community 25 - "db.ts"
Cohesion: 0.09
Nodes (29): pg@^8.23.1, pg, audit(), getPool(), inTransaction(), withService(), withUser(), CampaignAccessError (+21 more)

### Community 26 - "toast.tsx"
Cohesion: 0.13
Nodes (16): metadata, RootLayout(), viewport, ToastContext, Toaster(), ToastInput, ToastItem, toastPanel (+8 more)

### Community 27 - "inventory.tsx"
Cohesion: 0.16
Nodes (25): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), UiInventory() (+17 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.20
Nodes (14): ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem, NavLink() (+6 more)

### Community 31 - "badge.tsx"
Cohesion: 0.26
Nodes (9): QuotaCard(), Badge(), BadgeProps, badgeVariants, FILL, Meter(), MeterProps, meterTone() (+1 more)

### Community 32 - "dialog.tsx"
Cohesion: 0.24
Nodes (10): AlertDialog, AlertDialogContent(), ConfirmContentProps, buttonVariants, Dialog, DialogClose, DialogContent(), dialogPanel (+2 more)

### Community 34 - "utils.ts"
Cohesion: 0.23
Nodes (7): EmptyStateProps, controlClasses, Input, Select(), SelectOption, SelectProps, Textarea

### Community 35 - "import.spec.ts"
Cohesion: 0.20
Nodes (8): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping()

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "tokens.test.ts"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 38 - "stepper.tsx"
Cohesion: 0.33
Nodes (5): MARK, STATE_TEXT, Step, Stepper(), StepState

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 286 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `require.ts`, `devDependencies`, `tokens.test.ts`, `ui/page.tsx`, `parse.ts`, `react`, `render.ts`, `contrast.test.ts`, `db.ts`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `RFC-5321` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `dependencies`, `devDependencies`, `ui/page.tsx`, `react`, `import-flow.tsx`, `toast.tsx`, `sidebar.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06662770309760374 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `db.ts` to `PRD — Vigor Outreach (internal cold-email tool)`, `import-flow.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._