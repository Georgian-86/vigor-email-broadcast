# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 45 files · ~14,726 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 312 nodes · 409 edges · 31 communities (17 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `71b4934a`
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
- next
- eslint.config.mjs
- scripts
- @supabase/ssr
- postcss.config.mjs
- types.ts
- package.json
- clsx
- date-fns@^4.4.0
- disposable-email-domains@^1.0.62
- lucide-react@^1.88.0
- papaparse@^5.7.1
- googleapis@^191.0.0
- @types/node@^22.20.7
- @types/react@^19
- @vitest/coverage-v8@^5.1.2
- db.ts

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Review Focus` - 14 edges
3. `PRD — Vigor Outreach (internal cold-email tool)` - 10 edges
4. `Vigor Outreach — Technical Architecture` - 10 edges
5. `scripts` - 9 edges
6. `vitest` - 9 edges
7. `next` - 8 edges
8. `resolveUser()` - 7 edges
9. `devAuthEmail()` - 6 edges
10. `aliases` - 6 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `GET()` --calls--> `hdFromUser()`  [EXTRACTED]
  src/app/auth/callback/route.ts → src/lib/auth/domain.ts
- `GET()` --calls--> `isAllowedUser()`  [EXTRACTED]
  src/app/auth/callback/route.ts → src/lib/auth/domain.ts
- `GET()` --calls--> `createSupabaseServerClient()`  [EXTRACTED]
  src/app/auth/callback/route.ts → src/lib/supabase/server.ts
- `LoginPage()` --calls--> `LoginButton()`  [EXTRACTED]
  src/app/login/page.tsx → src/app/login/login-button.tsx

## Import Cycles
- None detected.

## Communities (31 total, 14 thin omitted)

### Community 0 - "Review Focus"
Cohesion: 0.11
Nodes (17): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+9 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "require.ts"
Cohesion: 0.14
Nodes (20): assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, assertAdmin(), AuthUser (+12 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, exceljs@^4.4.0, next@15.5.29, nodemailer@^10.6.3, pg@^8.23.1, react@19.1.0 (+11 more)

### Community 5 - "devDependencies"
Cohesion: 0.11
Nodes (18): devDependencies, eslint-config-next@15.5.29, @eslint/eslintrc@^3, @playwright/test@^1.65.2, @tailwindcss/postcss@^4, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+10 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "next"
Cohesion: 0.16
Nodes (11): nextConfig, next, GET(), geistMono, geistSans, metadata, DomainClaims, hdFromUser() (+3 more)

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
Nodes (11): eslint@^9, tailwindcss@^4, @types/react-dom@^19, engines, node, name, private, version (+3 more)

### Community 20 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, tailwind-merge@^3.7.3, clsx, tailwind-merge

### Community 32 - "db.ts"
Cohesion: 0.14
Nodes (15): pg, vitest, getPool(), inTransaction(), withUser(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+7 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `db.ts` to `PRD — Vigor Outreach (internal cold-email tool)`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `1. Stack` connect `PRD — Vigor Outreach (internal cold-email tool)` to `db.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `require.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._