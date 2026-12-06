# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 128 files · ~46,039 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 833 nodes · 1722 edges · 47 communities (33 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a44a5914`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- unsubscribe.spec.ts
- PRD — Vigor Outreach (internal cold-email tool)
- callback/route.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- pacing.ts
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
- preview.ts
- geist
- mime.ts
- next
- sidebar.tsx
- disposable-email-domains.d.ts
- actions.ts
- withService
- vitest
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- require.ts
- middleware.ts
- @radix-ui/react-dialog
- @radix-ui/react-select
- @playwright/test
- @supabase/ssr
- @supabase/supabase-js@^2.120.0
- date-fns@^4.4.0
- jszip

## God Nodes (most connected - your core abstractions)
1. `cn()` - 55 edges
2. `UiInventory()` - 47 edges
3. `vitest` - 27 edges
4. `ImportFlow()` - 26 edges
5. `react` - 25 edges
6. `Button` - 18 edges
7. `lucide-react` - 18 edges
8. `next` - 17 edges
9. `compilerOptions` - 16 edges
10. `Review Focus` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Task 5.5: Design system tokens, UI primitives, app shell` --references--> `requireUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/require.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 3: Auth — Google sign-in restricted to company domain` --references--> `isAllowedUser()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/auth/domain.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `renderTemplate()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/template/render.ts

## Import Cycles
- None detected.

## Communities (47 total, 14 thin omitted)

### Community 0 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (26): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+18 more)

### Community 2 - "callback/route.ts"
Cohesion: 0.25
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, rejectSignIn(), SignOutClient, createSupabaseServerClient()

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, clsx@^2.1.1, date-fns-tz@^3.2.0, exceljs@^4.4.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+17 more)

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

### Community 13 - "pacing.ts"
Cohesion: 0.15
Nodes (19): assertTimezone(), canSend(), CanSendResult, dailyCap(), DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), isWithinWindow(), MAILBOX_HARD_CAP (+11 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (102): lucide-react, react, FIELDS, ImportFlow(), Stage, Upload, ImportContactsPage(), maxDuration (+94 more)

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (23): CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign, CampaignContact (+15 more)

### Community 19 - "package.json"
Cohesion: 0.11
Nodes (17): class-variance-authority@^0.7.1, disposable-email-domains@^1.0.62, @radix-ui/react-tabs@^1.2.2, @radix-ui/react-toast@^1.3.2, @radix-ui/react-tooltip@^1.4.2, zod@^4.6.7, engines, node (+9 more)

### Community 20 - "client.test.ts"
Cohesion: 0.08
Nodes (23): decodeKey(), dryRunSender(), Env, GmailConfigError, gmailSenderFor(), client(), GmailSendError, NO_RETRY (+15 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 11: Templates & campaign builder UI, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+32 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.22
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.ts"
Cohesion: 0.16
Nodes (14): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview(), clean() (+6 more)

### Community 27 - "mime.ts"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 28 - "next"
Cohesion: 0.22
Nodes (5): nextConfig, next, DevUiPage(), metadata, metadata

### Community 29 - "sidebar.tsx"
Cohesion: 0.08
Nodes (37): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+29 more)

### Community 31 - "actions.ts"
Cohesion: 0.11
Nodes (23): BAD_MAPPING, confirmImport(), Failure, parseUpload(), previewImport(), previewOptions(), UploadInfo, validMapping() (+15 more)

### Community 32 - "withService"
Cohesion: 0.20
Nodes (14): audit(), auditWith(), deleteProfile(), getPool(), inTransaction(), withService(), withUser(), CampaignAccessError (+6 more)

### Community 33 - "vitest"
Cohesion: 0.05
Nodes (47): RFC-9110, pg, vitest, ConfirmPage(), DonePage(), metadata, Ctx, GET() (+39 more)

### Community 34 - "parse.ts"
Cohesion: 0.19
Nodes (14): parse(), assertSafeZip(), cellText(), cellToString(), Field, ImportError, MAX_BYTES, MAX_ROWS (+6 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "require.ts"
Cohesion: 0.22
Nodes (10): Task 3: Auth — Google sign-in restricted to company domain, assertAdmin(), devUser(), endsWithDomain(), Env, ForbiddenError, requireAdmin(), resolveUser() (+2 more)

### Community 39 - "middleware.ts"
Cohesion: 0.30
Nodes (8): assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, config, middleware()

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5321`, `RFC-5322`, `RFC-5322`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 341 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `callback/route.ts`, `devDependencies`, `mx.ts`, `middleware.ts`, `pacing.ts`, `inventory.tsx`, `package.json`, `client.test.ts`, `render.ts`, `contrast.test.ts`, `preview.ts`, `mime.ts`, `next`?**
  _High betweenness centrality (0.250) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5321`, `RFC-5322` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `vitest`, `callback/route.ts`, `dependencies`, `require.ts`, `middleware.ts`, `inventory.tsx`, `package.json`, `sidebar.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withService` to `PRD — Vigor Outreach (internal cold-email tool)`, `preview.ts`, `vitest`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._