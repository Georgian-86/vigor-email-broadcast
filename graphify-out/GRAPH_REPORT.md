# Graph Report - vigor-email-broadcast  (2026-12-05)

## Corpus Check
- 24 files · ~9,334 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .ico 1)

## Summary
- 224 nodes · 247 edges · 18 communities (12 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c9423e9b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Review Focus
- PRD — Vigor Outreach (internal cold-email tool)
- Vigor Outreach — Technical Architecture
- Vigor Outreach
- package.json
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- layout.tsx
- eslint.config.mjs
- scripts
- vitest
- postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Review Focus` - 14 edges
3. `PRD — Vigor Outreach (internal cold-email tool)` - 10 edges
4. `Vigor Outreach — Technical Architecture` - 10 edges
5. `scripts` - 9 edges
6. `tailwind` - 6 edges
7. `aliases` - 6 edges
8. `test` - 5 edges
9. `postgres` - 5 edges
10. `next` - 5 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (18 total, 6 thin omitted)

### Community 0 - "Review Focus"
Cohesion: 0.11
Nodes (17): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+9 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 2 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.13
Nodes (13): 1. Stack, 2. System overview, 3. Data model (Postgres), 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 6. Security, 7. Deployment & one-time setup, 8. Code layout (+5 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (38): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, exceljs@^4.4.0, googleapis@^191.0.0 (+30 more)

### Community 5 - "devDependencies"
Cohesion: 0.07
Nodes (27): devDependencies, eslint@^9, eslint-config-next@15.5.29, @playwright/test@^1.65.2, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2 (+19 more)

### Community 6 - "test"
Cohesion: 0.08
Nodes (23): DATABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, jobs, test, name, on, pull_request (+15 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "layout.tsx"
Cohesion: 0.17
Nodes (6): nextConfig, next@15.5.29, next, geistMono, geistSans, metadata

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `layout.tsx` to `package.json`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Review Focus` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `package.json` to `layout.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Vigor Outreach — Technical Architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `devDependencies` connect `devDependencies` to `vitest`, `package.json`, `eslint.config.mjs`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07073170731707316 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._