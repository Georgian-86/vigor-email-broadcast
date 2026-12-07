# Graph Report - vigor-email-broadcast  (2026-12-07)

## Corpus Check
- 235 files · ~130,024 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1563 nodes · 4557 edges · 79 communities (63 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 92 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2043adb6`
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
- import-flow.tsx
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- template/queries.ts
- campaign-controls.tsx
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- db/server.ts
- format.ts
- withService
- new/page.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- oauth-callback.int.test.ts
- buildMime
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- import-flow.tsx
- schedule.ts
- withUser
- suppressions.ts
- campaign.spec.ts
- package.json
- db.ts
- senderFor
- require.ts
- date-fns@^4.4.0
- admin.spec.ts
- tick.ts
- signature-section.tsx
- Button
- preview-tabs.tsx
- require.ts
- requireUser
- limits.test.ts
- types.ts
- signature-policy.ts
- senderFor
- dailyCap
- testMailbox
- prepare
- preview.ts
- TemplateForm
- badge.tsx
- Phase 2 backlog (deferred from Phase 1 reviews)
- unsubscribe.spec.ts
- @playwright/test
- inventory.tsx
- ref_node_fs
- result-copy.ts
- InternalStream
- geist
- deps
- @radix-ui/react-slot
- token.ts
- react-dom
- tickDeps
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 65 edges
2. `Button` - 59 edges
3. `vitest` - 53 edges
4. `withService()` - 51 edges
5. `UiInventory()` - 47 edges
6. `next` - 46 edges
7. `Callout()` - 45 edges
8. `react` - 43 edges
9. `requireUser()` - 42 edges
10. `lucide-react` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (79 total, 16 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.15
Nodes (20): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), gapBounds() (+12 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.09
Nodes (31): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+23 more)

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

### Community 13 - "import-flow.tsx"
Cohesion: 0.17
Nodes (16): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+8 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.12
Nodes (46): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+38 more)

### Community 18 - "template/queries.ts"
Cohesion: 0.18
Nodes (12): metadata, TemplatePage(), Template, getTemplate(), listTemplates(), PreviewContact, previewContacts(), Sender (+4 more)

### Community 19 - "campaign-controls.tsx"
Cohesion: 0.24
Nodes (14): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, AlertDialog (+6 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (41): Task 7: Gmail client + MIME builder, decodeKey(), Env, GmailAuthError, gmailSenderFor(), client(), GmailSendError, NO_RETRY (+33 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+32 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.18
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.22
Nodes (7): DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, HEADERS, ROWS

### Community 26 - "db/server.ts"
Cohesion: 0.09
Nodes (30): pg, SaveTemplateResult, audit(), auditWith(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+22 more)

### Community 27 - "format.ts"
Cohesion: 0.17
Nodes (15): capNote(), ReviewStep(), Row(), DAY, DAY_NAMES, dayList(), formatLocalDay(), hhmm() (+7 more)

### Community 28 - "withService"
Cohesion: 0.10
Nodes (27): googleapis, authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+19 more)

### Community 29 - "new/page.tsx"
Cohesion: 0.14
Nodes (28): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+20 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "oauth-callback.int.test.ts"
Cohesion: 0.05
Nodes (61): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+53 more)

### Community 33 - "buildMime"
Cohesion: 0.22
Nodes (13): assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId(), OutgoingMail (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (16): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "import-flow.tsx"
Cohesion: 0.17
Nodes (12): FIELDS, ImportFlow(), Stage, Upload, ImportContactsPage(), maxDuration, metadata, MARK (+4 more)

### Community 39 - "schedule.ts"
Cohesion: 0.15
Nodes (24): Task 11: Templates & campaign builder UI, submit(), assertId(), CampaignError, CampaignErrorCode, CampaignRow, cancelCampaign(), COPY (+16 more)

### Community 40 - "withUser"
Cohesion: 0.20
Nodes (15): CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft(), parseSchedule(), ScheduleInput (+7 more)

### Community 41 - "suppressions.ts"
Cohesion: 0.12
Nodes (30): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+22 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

### Community 44 - "db.ts"
Cohesion: 0.09
Nodes (24): vitest, Row, D, ALL_DAYS, Call, deps(), ENV, seed() (+16 more)

### Community 46 - "require.ts"
Cohesion: 0.10
Nodes (23): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+15 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.15
Nodes (14): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, Config, emptyResult(), Env, MailboxRow (+6 more)

### Community 50 - "signature-section.tsx"
Cohesion: 0.14
Nodes (18): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview(), EmailPreviewProps (+10 more)

### Community 51 - "Button"
Cohesion: 0.11
Nodes (41): class-variance-authority, lucide-react, next, react, ModeStep(), next(), OPTIONS, ScheduleButton() (+33 more)

### Community 52 - "preview-tabs.tsx"
Cohesion: 0.36
Nodes (10): day, name(), PreviewTabs(), contactLabel(), TemplatePreview(), TemplatePreviewProps, Tabs, TabsContent() (+2 more)

### Community 53 - "require.ts"
Cohesion: 0.09
Nodes (24): addMailboxAction(), AddMailboxResult, FORBIDDEN, addMailbox(), AddMailboxInput, Env, STATUSES, TestMailboxDeps (+16 more)

### Community 54 - "requireUser"
Cohesion: 0.26
Nodes (18): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+10 more)

### Community 55 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "types.ts"
Cohesion: 0.15
Nodes (12): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact, ContactStatus (+4 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (44): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, READONLY_SCOPE, cleanHref(), CleanSignature, cleanSignature() (+36 more)

### Community 59 - "dailyCap"
Cohesion: 0.23
Nodes (10): Rulings, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active (+2 more)

### Community 60 - "testMailbox"
Cohesion: 0.09
Nodes (20): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+12 more)

### Community 61 - "prepare"
Cohesion: 0.25
Nodes (9): Tick (every minute), canSend(), prepare(), cancel(), defer(), fail(), release(), TickResult (+1 more)

### Community 62 - "preview.ts"
Cohesion: 0.16
Nodes (14): classifyRow(), normalizeEmail(), buildImportPreview(), clean(), ColumnMapping, ContactRow, COOLDOWN_DAYS, ImportPreview (+6 more)

### Community 63 - "TemplateForm"
Cohesion: 0.08
Nodes (29): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save() (+21 more)

### Community 64 - "badge.tsx"
Cohesion: 0.20
Nodes (9): BadgeProps, BadgeTone, badgeVariants, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, CampaignStatus (+1 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.40
Nodes (4): From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 67 - "@playwright/test"
Cohesion: 0.22
Nodes (3): pool, @playwright/test@^1.65.2, @playwright/test

### Community 68 - "inventory.tsx"
Cohesion: 0.12
Nodes (42): AddMailboxDialog(), AUTH_OPTIONS, STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+34 more)

### Community 69 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 75 - "token.ts"
Cohesion: 0.11
Nodes (22): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+14 more)

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-7636`, `RFC-9110`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `devDependencies`, `client.ts`, `render.ts`, `contrast.test.ts`, `vitest`, `import.test.ts`, `db/server.ts`, `format.ts`, `withService`, `oauth-callback.int.test.ts`, `buildMime`, `parse.ts`, `mx.ts`, `schedule.ts`, `package.json`, `require.ts`, `signature-section.tsx`, `Button`, `require.ts`, `limits.test.ts`, `signature-policy.ts`, `dailyCap`, `prepare`, `preview.ts`, `TemplateForm`, `inventory.tsx`, `ref_node_fs`, `result-copy.ts`, `token.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-7636` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14855072463768115 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `oauth-callback.int.test.ts`, `import.spec.ts`, `@playwright/test`, `dependencies`, `schedule.ts`, `withUser`, `suppressions.ts`, `campaign.spec.ts`, `package.json`, `db.ts`, `admin.spec.ts`, `tick.ts`, `client.ts`, `require.ts`, `withService`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `sidebar.tsx`, `dependencies`, `campaigns/[id]/page.tsx`, `template/queries.ts`, `campaign-controls.tsx`, `db/server.ts`, `withService`, `new/page.tsx`, `oauth-callback.int.test.ts`, `import-flow.tsx`, `suppressions.ts`, `package.json`, `require.ts`, `signature-section.tsx`, `require.ts`, `requireUser`, `limits.test.ts`, `inventory.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._