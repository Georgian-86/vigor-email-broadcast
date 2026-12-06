# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 133 files · ~54,897 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 888 nodes · 1893 edges · 50 communities (39 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9a1af72e`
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
- sidebar.tsx
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- @radix-ui/react-slot
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- preview.ts
- preview-tabs.tsx
- import-flow.tsx
- tick.int.test.ts
- toast.tsx
- disposable-email-domains.d.ts
- actions.ts
- commit.ts
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- (app)/page.tsx
- badge.tsx
- cn
- callout.tsx
- import.test.ts
- parseUpload
- @supabase/supabase-js@^2.120.0
- vitest
- clsx
- @radix-ui/react-tooltip
- tailwind-merge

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
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Tick (every minute)` --references--> `Sender`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 4: Template engine — placeholders, fallbacks, spintax, lint` --references--> `titleCaseName()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (50 total, 11 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.05
Nodes (58): ConfirmPage(), DonePage(), metadata, UnsubCard(), audit(), auditWith(), assertTimezone(), canSend() (+50 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.06
Nodes (46): Task 3: Auth — Google sign-in restricted to company domain, Task 5.5: Design system tokens, UI primitives, app shell, nextConfig, @supabase/ssr@^0.12.7, next, @supabase/ssr, AppLayout(), GET() (+38 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+18 more)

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

### Community 13 - "sidebar.tsx"
Cohesion: 0.14
Nodes (20): react, LoginButton(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+12 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.14
Nodes (27): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), UiInventory() (+19 more)

### Community 18 - "types.ts"
Cohesion: 0.08
Nodes (24): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+16 more)

### Community 19 - "@radix-ui/react-slot"
Cohesion: 0.33
Nodes (4): @radix-ui/react-slot@^1.5.1, engines, node, @radix-ui/react-slot

### Community 20 - "client.ts"
Cohesion: 0.05
Nodes (48): Tick (every minute), nodemailer@^10.6.3, nodemailer, authorised(), digest(), dynamic, json(), maxDuration (+40 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+30 more)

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
Cohesion: 0.20
Nodes (12): withUser(), classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview() (+4 more)

### Community 26 - "preview-tabs.tsx"
Cohesion: 0.18
Nodes (21): ImportFlow(), day, name(), PreviewTabs(), Rows(), Field(), Align, align() (+13 more)

### Community 27 - "import-flow.tsx"
Cohesion: 0.16
Nodes (14): lucide-react, FIELDS, Stage, Upload, Dropzone(), DropzoneProps, DropzoneState, FieldProps (+6 more)

### Community 28 - "tick.int.test.ts"
Cohesion: 0.05
Nodes (46): RFC-9110, pg, vitest, Ctx, GET(), POST(), redirect(), text() (+38 more)

### Community 29 - "toast.tsx"
Cohesion: 0.11
Nodes (16): geist@^1.9.2, @radix-ui/react-toast@^1.3.2, geist, @radix-ui/react-toast, metadata, RootLayout(), viewport, ToastContext (+8 more)

### Community 31 - "actions.ts"
Cohesion: 0.12
Nodes (20): BAD_MAPPING, confirmImport(), Failure, parse(), previewImport(), previewOptions(), UploadInfo, validMapping() (+12 more)

### Community 32 - "commit.ts"
Cohesion: 0.29
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.18
Nodes (15): papaparse@^5.7.1, papaparse, assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES (+7 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "(app)/page.tsx"
Cohesion: 0.22
Nodes (10): ImportContactsPage(), maxDuration, metadata, metadata, OverviewPage(), PageHeader(), PageHeaderProps, EmptyState() (+2 more)

### Community 39 - "badge.tsx"
Cohesion: 0.26
Nodes (9): QuotaCard(), Badge(), BadgeProps, badgeVariants, FILL, Meter(), MeterProps, meterTone() (+1 more)

### Community 40 - "cn"
Cohesion: 0.36
Nodes (7): controlClasses, Input, Select(), SelectOption, SelectProps, Textarea, cn()

### Community 41 - "callout.tsx"
Cohesion: 0.27
Nodes (8): class-variance-authority, ERRORS, LoginPage(), metadata, Callout(), CalloutProps, calloutVariants, ICONS

### Community 42 - "import.test.ts"
Cohesion: 0.25
Nodes (6): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, HEADERS, ROWS

### Community 43 - "parseUpload"
Cohesion: 0.40
Nodes (5): Task 6: Contacts import flow + suppression check (UI + server action), parseUpload(), onFile(), readFile(), suggestMapping()

### Community 45 - "vitest"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **6 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-9110`, `RFC-8058`, `RFC-8058` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 358 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `tick.int.test.ts` to `tick.ts`, `require.ts`, `devDependencies`, `mx.ts`, `import.test.ts`, `vitest`, `sidebar.tsx`, `ref_node_path`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.ts`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-9110` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0532724505327245 - nodes in this community are weakly interconnected._
- **Why does `next` connect `require.ts` to `tick.ts`, `dependencies`, `devDependencies`, `(app)/page.tsx`, `callout.tsx`, `sidebar.tsx`, `import-flow.tsx`, `toast.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `tick.int.test.ts` to `tick.ts`, `import.spec.ts`, `dependencies`, `devDependencies`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05879692446856626 - nodes in this community are weakly interconnected._