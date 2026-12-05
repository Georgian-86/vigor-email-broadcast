# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 61 files · ~21,826 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .csv 3, (none) 2, .example 1)

## Summary
- 421 nodes · 604 edges · 36 communities (23 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e2dd361`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Review Focus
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
- middleware.ts
- postcss.config.mjs
- types.ts
- package.json
- clsx
- render.ts
- import.test.ts
- @playwright/test
- Vigor Outreach — Design System (DESIGN.md)
- mx.ts
- layout.tsx
- LoginButton
- class-variance-authority@^0.7.1
- googleapis@^191.0.0
- disposable-email-domains.d.ts
- db.ts
- jszip
- eslint-config-next@15.5.29
- @types/react-dom@^19

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Review Focus` - 16 edges
3. `vitest` - 14 edges
4. `resolveUser()` - 10 edges
5. `PRD — Vigor Outreach (internal cold-email tool)` - 10 edges
6. `Vigor Outreach — Technical Architecture` - 10 edges
7. `scripts` - 9 edges
8. `next` - 9 edges
9. `lintTemplate()` - 8 edges
10. `Vigor Outreach — Design System (DESIGN.md)` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5: Import — parse, normalise, classify` --references--> `checkMx()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/mx.ts
- `Review Focus` --references--> `titleCaseName()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (36 total, 13 thin omitted)

### Community 0 - "Review Focus"
Cohesion: 0.12
Nodes (15): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+7 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.11
Nodes (26): Task 3: Auth — Google sign-in restricted to company domain, Task 5.5: Design system tokens, UI primitives, app shell, nextConfig, next, GET(), DomainClaims, hdFromUser(), isAllowedUser() (+18 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1, pg@^8.23.1 (+11 more)

### Community 5 - "devDependencies"
Cohesion: 0.10
Nodes (21): devDependencies, eslint@^9, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+13 more)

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
Cohesion: 0.21
Nodes (13): assertSafeZip(), cellText(), cellToString(), ImportError, ImportErrorCode, MAX_BYTES, MAX_ROWS, parseCsv() (+5 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "middleware.ts"
Cohesion: 0.30
Nodes (8): assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, config, middleware()

### Community 18 - "types.ts"
Cohesion: 0.10
Nodes (19): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignMode, CampaignStatus, CampaignStep (+11 more)

### Community 19 - "package.json"
Cohesion: 0.14
Nodes (13): exceljs@^4.4.0, lucide-react@^1.88.0, @supabase/supabase-js@^2.120.0, zod@^4.6.7, engines, node, name, private (+5 more)

### Community 20 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, tailwind-merge@^3.7.3, clsx, tailwind-merge

### Community 21 - "render.ts"
Cohesion: 0.11
Nodes (25): Task 4: Template engine — placeholders, fallbacks, spintax, lint, ACRONYMS, LintIssue, lintTemplate(), SHORTENER_RE, SHORTENERS, SPAM_PHRASES, extractPlaceholders() (+17 more)

### Community 22 - "import.test.ts"
Cohesion: 0.09
Nodes (17): vitest@^5.1.2, vitest, classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail() (+9 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.14
Nodes (13): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+5 more)

### Community 25 - "mx.ts"
Cohesion: 0.24
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 26 - "layout.tsx"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

### Community 27 - "LoginButton"
Cohesion: 0.47
Nodes (3): LoginButton(), ERRORS, LoginPage()

### Community 32 - "db.ts"
Cohesion: 0.18
Nodes (15): pg, getPool(), inTransaction(), withUser(), D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+7 more)

## Knowledge Gaps
- **1 isolated node(s):** `RFC-5321`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 206 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `import.test.ts` to `db.ts`, `require.ts`, `middleware.ts`, `package.json`, `render.ts`?**
  _High betweenness centrality (0.223) - this node is a cross-community bridge._
- **What connects `RFC-5321` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `db.ts` to `PRD — Vigor Outreach (internal cold-email tool)`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `1. Stack` connect `PRD — Vigor Outreach (internal cold-email tool)` to `db.ts`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11092436974789915 - nodes in this community are weakly interconnected._