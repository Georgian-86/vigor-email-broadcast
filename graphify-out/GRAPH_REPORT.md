# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 243 files · ~138,185 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1598 nodes · 4713 edges · 75 communities (62 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4fe9972`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- sidebar.tsx
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- htmlPolicyViolations
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- connect/route.ts
- inventory.tsx
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- commit.ts
- requireUser
- signature.ts
- toast.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- schedule.ts
- buildMime
- parse.ts
- @playwright/test
- make-fixtures.ts
- mx.ts
- oauth-store.ts
- schedule.int.test.ts
- ui/page.tsx
- types.ts
- campaign.spec.ts
- package.json
- db.ts
- senderFor
- require.ts
- geist
- admin.spec.ts
- tick.ts
- @radix-ui/react-alert-dialog
- Button
- (app)/page.tsx
- mailboxes.ts
- withService
- copy.ts
- @supabase/ssr
- signature-policy.ts
- connect.ts
- template/queries.ts
- import.test.ts
- TemplateForm
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- inventory.tsx
- withUser
- vitest
- app/layout.tsx
- unsubscribe.spec.ts
- route.int.test.ts
- confirm/page.tsx
- ref_node_fs
- highlight.ts
- date-fns@^4.4.0
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 65 edges
2. `Button` - 64 edges
3. `vitest` - 56 edges
4. `withService()` - 55 edges
5. `next` - 48 edges
6. `UiInventory()` - 47 edges
7. `Callout()` - 45 edges
8. `requireUser()` - 44 edges
9. `react` - 44 edges
10. `lucide-react` - 43 edges

## Surprising Connections (you probably didn't know these)
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (75 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.08
Nodes (42): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, capNote(), ReviewStep(), Row(), estimateSchedule(), pad(), ScheduleEstimate (+34 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.13
Nodes (21): QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+13 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1 (+16 more)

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

### Community 13 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.07
Nodes (86): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+78 more)

### Community 18 - "connect/route.ts"
Cohesion: 0.06
Nodes (45): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+37 more)

### Community 19 - "inventory.tsx"
Cohesion: 0.08
Nodes (41): react, CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, contactLabel() (+33 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (42): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect (+34 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+29 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 26 - "commit.ts"
Cohesion: 0.27
Nodes (6): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row, draftCampaign()

### Community 27 - "requireUser"
Cohesion: 0.11
Nodes (30): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+22 more)

### Community 28 - "signature.ts"
Cohesion: 0.10
Nodes (25): googleapis, refreshSignatureAction(), refresh(), NO_RETRY, myOauthMailboxes(), READONLY_SCOPE, saveConnection(), signatureResultCopy() (+17 more)

### Community 29 - "toast.tsx"
Cohesion: 0.33
Nodes (5): ToastContext, ToastInput, ToastItem, ToastTone, TONE_ICON

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "schedule.ts"
Cohesion: 0.12
Nodes (29): Task 11: Templates & campaign builder UI, CampaignListRow, CampaignView, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption (+21 more)

### Community 33 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.12
Nodes (18): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+10 more)

### Community 35 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.17
Nodes (15): ForbiddenError, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, decryptToken(), encryptToken(), Env (+7 more)

### Community 39 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 41 - "types.ts"
Cohesion: 0.05
Nodes (62): Task 1: Migration 0008 — auth mode, OAuth status, private token table, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run() (+54 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, @radix-ui/react-dialog@^1.3.2, @radix-ui/react-toast@^1.3.2, @radix-ui/react-tooltip@^1.4.2, zod@^4.6.7, engines, node (+9 more)

### Community 44 - "db.ts"
Cohesion: 0.14
Nodes (18): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), UserRole, D, MIGRATION, seed(), assertTestDatabaseUrl() (+10 more)

### Community 46 - "require.ts"
Cohesion: 0.11
Nodes (25): GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims, hdFromUser(), isAllowedUser() (+17 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.06
Nodes (48): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 10: Engine tick (claim → check → render → send → record), Rulings, authorised(), digest(), dynamic, json(), maxDuration (+40 more)

### Community 51 - "Button"
Cohesion: 0.14
Nodes (28): class-variance-authority, lucide-react, next, saveTemplateStepAction(), OPTIONS, LATER_DEFAULTS, metadata, STEP_TITLE (+20 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.14
Nodes (23): RemoveSuppressionButton(), DisconnectGmailButton(), ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, OverviewPage(), setSignatureEnabledAction() (+15 more)

### Community 53 - "mailboxes.ts"
Cohesion: 0.16
Nodes (16): Task 4: Engine + tick route + Test connection, AUTH_MODES, Env, readable(), STATUSES, testMailbox(), TestMailboxResult, SkipReason (+8 more)

### Community 54 - "withService"
Cohesion: 0.15
Nodes (14): pg, audit(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+6 more)

### Community 55 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (39): parse5@^7.3.0, parse5, SignatureSectionProps, MyGmailSignature, cleanHref(), cleanStyle(), CNode, collapse() (+31 more)

### Community 60 - "connect.ts"
Cohesion: 0.13
Nodes (14): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+6 more)

### Community 61 - "template/queries.ts"
Cohesion: 0.21
Nodes (13): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), PreviewSignature (+5 more)

### Community 62 - "import.test.ts"
Cohesion: 0.14
Nodes (16): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+8 more)

### Community 63 - "TemplateForm"
Cohesion: 0.13
Nodes (26): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, Draft, htmlToText(), kb(), TemplateForm(), duplicate() (+18 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 68 - "inventory.tsx"
Cohesion: 0.26
Nodes (24): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+16 more)

### Community 69 - "withUser"
Cohesion: 0.18
Nodes (22): NewCampaignPage(), stepperSteps(), CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), listEligibleContacts() (+14 more)

### Community 70 - "vitest"
Cohesion: 0.18
Nodes (5): vitest, GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 72 - "app/layout.tsx"
Cohesion: 0.13
Nodes (18): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, SidebarProps (+10 more)

### Community 73 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 74 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 75 - "confirm/page.tsx"
Cohesion: 0.43
Nodes (5): ConfirmPage(), DonePage(), metadata, UnsubCard(), verifyUnsubToken()

### Community 76 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 77 - "highlight.ts"
Cohesion: 0.29
Nodes (6): MARK, TemplateEditor, TemplateEditorProps, highlightSegments(), SCAN, Segment

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-7636`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 591 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `devDependencies`, `htmlPolicyViolations`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `inventory.tsx`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `commit.ts`, `signature.ts`, `buildMime`, `parse.ts`, `mx.ts`, `oauth-store.ts`, `schedule.int.test.ts`, `ui/page.tsx`, `types.ts`, `package.json`, `db.ts`, `require.ts`, `tick.ts`, `Button`, `(app)/page.tsx`, `mailboxes.ts`, `withService`, `copy.ts`, `signature-policy.ts`, `connect.ts`, `import.test.ts`, `TemplateForm`, `withUser`, `route.int.test.ts`, `ref_node_fs`, `highlight.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07673469387755102 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `schedule.ts`, `import.spec.ts`, `@playwright/test`, `dependencies`, `withUser`, `oauth-store.ts`, `schedule.int.test.ts`, `vitest`, `types.ts`, `campaign.spec.ts`, `package.json`, `db.ts`, `route.int.test.ts`, `admin.spec.ts`, `tick.ts`, `connect/route.ts`, `signature.ts`, `TemplateForm`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `sidebar.tsx`, `dependencies`, `campaigns/[id]/page.tsx`, `connect/route.ts`, `requireUser`, `signature.ts`, `ui/page.tsx`, `types.ts`, `package.json`, `require.ts`, `(app)/page.tsx`, `copy.ts`, `template/queries.ts`, `TemplateForm`, `inventory.tsx`, `app/layout.tsx`, `confirm/page.tsx`, `u/layout.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._