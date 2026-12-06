# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 220 files · ~115,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1454 nodes · 4184 edges · 86 communities (67 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 84 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ab3ccbb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- buildMime
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- connect/route.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- types.ts
- import-flow.tsx
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- GmailConfigError
- vitest
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- draft.ts
- commit.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- tick/route.ts
- new/page.tsx
- login/page.tsx
- require.ts
- campaign.spec.ts
- disposable-email-domains
- db.ts
- highlight.ts
- middleware.ts
- require.ts
- admin.spec.ts
- suppression-tools.tsx
- next
- cn
- schedule.ts
- ui/page.tsx
- oauth-store.ts
- import/actions.ts
- draft.int.test.ts
- tick.ts
- senderFor
- Callout
- dryRunSender
- GmailAuthError
- limits.test.ts
- tickDeps
- campaigns/actions.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- route.int.test.ts
- unsubscribe.spec.ts
- oauth-callback.int.test.ts
- Button
- ref_node_fs
- ref_node_path
- geist
- token.ts
- tick.int.test.ts
- withService
- require.ts
- preview.int.test.ts
- result-copy.ts
- u/layout.tsx
- googleapis
- parse5
- @radix-ui/react-alert-dialog
- @radix-ui/react-select
- @supabase/ssr
- @supabase/supabase-js@^2.120.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 56 edges
3. `UiInventory()` - 47 edges
4. `vitest` - 45 edges
5. `next` - 44 edges
6. `Callout()` - 43 edges
7. `withService()` - 43 edges
8. `react` - 40 edges
9. `withUser()` - 39 edges
10. `requireUser()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `3. Data model (Postgres)` --references--> `withService()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (86 total, 19 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.10
Nodes (29): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend() (+21 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "buildMime"
Cohesion: 0.19
Nodes (15): Tick (every minute), TickResult, assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError (+7 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, exceljs@^4.4.0, jszip@^3.10.2, lucide-react@^1.88.0 (+21 more)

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

### Community 13 - "connect/route.ts"
Cohesion: 0.08
Nodes (37): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+29 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.09
Nodes (62): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+54 more)

### Community 18 - "types.ts"
Cohesion: 0.13
Nodes (17): Task 1: Migration 0008 — auth mode, OAuth status, private token table, AddMailboxInput, MailboxRow, AppEvent, Attachment, CampaignContact, CampaignContactStatus, CampaignStep (+9 more)

### Community 19 - "import-flow.tsx"
Cohesion: 0.24
Nodes (8): FIELDS, Stage, Upload, MARK, STATE_TEXT, Step, Stepper(), StepState

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (26): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, MailboxNotConnected, NO_RETRY (+18 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+28 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.18
Nodes (5): OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.15
Nodes (15): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+7 more)

### Community 26 - "TemplateForm"
Cohesion: 0.07
Nodes (42): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, metadata, TemplatePage(), htmlToText(), kb(), TemplateForm() (+34 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.16
Nodes (13): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), CONNECT_SCOPES, Env, exchangeCode(), MAILBOX_SCOPED (+5 more)

### Community 28 - "vitest"
Cohesion: 0.12
Nodes (12): pg, vitest, ForbiddenError, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+4 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.07
Nodes (38): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+30 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "draft.ts"
Cohesion: 0.21
Nodes (14): Rulings, CAMPAIGN_NAME_MAX, ELIGIBLE_LIMIT, EligibleContact, isId(), lockDraft(), parseSchedule(), ScheduleInput (+6 more)

### Community 33 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 34 - "parse.ts"
Cohesion: 0.13
Nodes (16): exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+8 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "tick/route.ts"
Cohesion: 0.13
Nodes (21): Task 4: Engine + tick route + Test connection, authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+13 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.12
Nodes (26): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, CampaignListRow (+18 more)

### Community 40 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 41 - "require.ts"
Cohesion: 0.26
Nodes (13): Fail, FORBIDDEN, AdminValidationError, addSuppression(), bulkAddSuppressions(), BulkResult, checkReason(), insert() (+5 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "disposable-email-domains"
Cohesion: 0.14
Nodes (8): disposable-email-domains@^1.0.62, @radix-ui/react-slot@^1.5.1, tailwind-merge@^3.7.3, engines, node, disposable-email-domains, @radix-ui/react-slot, tailwind-merge

### Community 44 - "db.ts"
Cohesion: 0.16
Nodes (15): D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 46 - "middleware.ts"
Cohesion: 0.23
Nodes (10): POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, createSupabaseServerClient() (+2 more)

### Community 47 - "require.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "suppression-tools.tsx"
Cohesion: 0.13
Nodes (41): addMailboxAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, STATUS_OPTIONS, TestMailboxButton(), run() (+33 more)

### Community 50 - "next"
Cohesion: 0.15
Nodes (22): class-variance-authority, lucide-react, next, react, DRAFT_OAUTH_COPY, OPTIONS, Draft, LintPanel() (+14 more)

### Community 51 - "cn"
Cohesion: 0.14
Nodes (21): contactLabel(), TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+13 more)

### Community 52 - "schedule.ts"
Cohesion: 0.18
Nodes (22): Task 11: Templates & campaign builder UI, listEligibleContacts(), assertId(), CampaignError, CampaignErrorCode, CampaignRow, cancelCampaign(), COPY (+14 more)

### Community 54 - "oauth-store.ts"
Cohesion: 0.22
Nodes (12): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+4 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.16
Nodes (19): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+11 more)

### Community 56 - "draft.int.test.ts"
Cohesion: 0.47
Nodes (4): inCampaign(), q(), TPL, mailbox()

### Community 57 - "tick.ts"
Cohesion: 0.10
Nodes (31): Task 10: Engine tick (claim → check → render → send → record), TestMailboxDeps, audit(), auditWith(), MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow (+23 more)

### Community 59 - "Callout"
Cohesion: 0.13
Nodes (29): saveModeAction(), saveScheduleAction(), saveTemplateStepAction(), ModeStep(), next(), capNote(), ReviewStep(), Row() (+21 more)

### Community 61 - "GmailAuthError"
Cohesion: 0.16
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect (+4 more)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 64 - "campaigns/actions.ts"
Cohesion: 0.26
Nodes (17): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+9 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "oauth-callback.int.test.ts"
Cohesion: 0.22
Nodes (8): cookieFor(), deps(), ENV, NOW, Over, params(), q(), tokenRows()

### Community 71 - "Button"
Cohesion: 0.24
Nodes (15): removeSuppressionAction(), RemoveSuppressionButton(), remove(), DisconnectGmailButton(), ConnectForm(), dateFmt, MyGmailCard(), AlertDialog (+7 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 75 - "token.ts"
Cohesion: 0.21
Nodes (10): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), UnsubscribeConfigError, unsubscribeSecret() (+2 more)

### Community 76 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (8): ALL_DAYS, Call, deps(), ENV, events(), fakeSender(), senderFor(), q()

### Community 77 - "withService"
Cohesion: 0.29
Nodes (10): listMailboxes(), listOwners(), listSuppressions(), OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, withService() (+2 more)

### Community 80 - "require.ts"
Cohesion: 0.39
Nodes (7): currentUser(), devUser(), endsWithDomain(), Env, resolveUser(), SessionUser, supabaseSessionUser()

### Community 81 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 82 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-7636`, `RFC-5321`, `RFC-9110` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 551 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `buildMime`, `devDependencies`, `connect/route.ts`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `GmailConfigError`, `parse.ts`, `mx.ts`, `db.ts`, `highlight.ts`, `middleware.ts`, `require.ts`, `next`, `schedule.ts`, `ui/page.tsx`, `oauth-store.ts`, `draft.int.test.ts`, `limits.test.ts`, `route.int.test.ts`, `oauth-callback.int.test.ts`, `ref_node_fs`, `ref_node_path`, `token.ts`, `tick.int.test.ts`, `preview.int.test.ts`, `result-copy.ts`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-7636` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10420168067226891 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `dependencies`, `devDependencies`, `connect/route.ts`, `campaigns/[id]/page.tsx`, `import-flow.tsx`, `TemplateForm`, `sidebar.tsx`, `tick/route.ts`, `new/page.tsx`, `login/page.tsx`, `require.ts`, `middleware.ts`, `require.ts`, `suppression-tools.tsx`, `ui/page.tsx`, `Callout`, `limits.test.ts`, `campaigns/actions.ts`, `token.ts`, `require.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `draft.ts`, `route.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `oauth-callback.int.test.ts`, `ref_node_path`, `campaign.spec.ts`, `require.ts`, `db.ts`, `tick.int.test.ts`, `admin.spec.ts`, `schedule.ts`, `oauth-store.ts`, `draft.int.test.ts`, `tick.ts`, `TemplateForm`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._