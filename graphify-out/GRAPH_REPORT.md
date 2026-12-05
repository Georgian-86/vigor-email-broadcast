# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 47 files · ~15,236 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 320 nodes · 431 edges · 31 communities (18 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b3b38244`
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
- layout.tsx
- eslint.config.mjs
- scripts
- @supabase/ssr
- postcss.config.mjs
- types.ts
- package.json
- clsx
- Vigor Outreach — Technical Architecture
- disposable-email-domains@^1.0.62
- @playwright/test
- papaparse@^5.7.1
- nodemailer@^10.6.3
- react-dom@19.1.0
- @eslint/eslintrc
- @types/pg@^8.23.1
- db.ts

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Review Focus` - 14 edges
3. `resolveUser()` - 10 edges
4. `PRD — Vigor Outreach (internal cold-email tool)` - 10 edges
5. `Vigor Outreach — Technical Architecture` - 10 edges
6. `vitest` - 10 edges
7. `next` - 9 edges
8. `scripts` - 9 edges
9. `withService()` - 7 edges
10. `hdFromUser()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `deleteProfile()` --calls--> `withService()`  [EXTRACTED]
  src/lib/auth/reject.ts → src/lib/db/server.ts
- `devUser()` --calls--> `withService()`  [EXTRACTED]
  src/lib/auth/require.ts → src/lib/db/server.ts
- `resolveUser()` --calls--> `withService()`  [EXTRACTED]
  src/lib/auth/require.ts → src/lib/db/server.ts
- `GET()` --calls--> `hdFromUser()`  [EXTRACTED]
  src/app/auth/callback/route.ts → src/lib/auth/domain.ts

## Import Cycles
- None detected.

## Communities (31 total, 13 thin omitted)

### Community 0 - "Review Focus"
Cohesion: 0.11
Nodes (17): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+9 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.13
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 2 - "require.ts"
Cohesion: 0.10
Nodes (30): nextConfig, next@15.5.29, next, GET(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+22 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, exceljs@^4.4.0, googleapis@^191.0.0, lucide-react@^1.88.0, pg@^8.23.1 (+10 more)

### Community 5 - "devDependencies"
Cohesion: 0.11
Nodes (19): devDependencies, eslint@^9, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/react@^19, @types/react-dom@^19 (+11 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "layout.tsx"
Cohesion: 0.33
Nodes (3): geistMono, geistSans, metadata

### Community 14 - "eslint.config.mjs"
Cohesion: 0.29
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "@supabase/ssr"
Cohesion: 0.32
Nodes (5): @supabase/ssr@^0.12.7, @supabase/ssr, LoginButton(), ERRORS, LoginPage()

### Community 18 - "types.ts"
Cohesion: 0.10
Nodes (19): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignMode, CampaignStatus, CampaignStep (+11 more)

### Community 19 - "package.json"
Cohesion: 0.17
Nodes (11): @supabase/supabase-js@^2.120.0, eslint-config-next@15.5.29, tailwindcss@^4, engines, node, name, private, version (+3 more)

### Community 20 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, tailwind-merge@^3.7.3, clsx, tailwind-merge

### Community 21 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.11
Nodes (19): 1. Stack, 2. System overview, 3. Data model (Postgres), 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 6. Security, 7. Deployment & one-time setup, 8. Code layout (+11 more)

### Community 32 - "db.ts"
Cohesion: 0.14
Nodes (14): vitest@^5.1.2, pg, vitest, D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage() (+6 more)

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `Vigor Outreach — Technical Architecture` to `db.ts`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `Vigor Outreach — Technical Architecture` connect `Vigor Outreach — Technical Architecture` to `PRD — Vigor Outreach (internal cold-email tool)`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09634146341463415 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._