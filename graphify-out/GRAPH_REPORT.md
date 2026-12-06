# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 205 files · ~100,900 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1338 nodes · 3802 edges · 80 communities (62 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9c1e880c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- require.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- cn
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- clsx
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- GmailConfigError
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- db/server.ts
- unsubscribe.spec.ts
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- template/queries.ts
- new/page.tsx
- tick.ts
- actions.int.test.ts
- campaign.spec.ts
- UiInventory
- token.ts
- dailyCap
- middleware.ts
- route.int.test.ts
- admin.spec.ts
- geist
- Button
- tick.int.test.ts
- draft.ts
- senderFor
- mailboxes/actions.ts
- ImportFlow
- vitest
- commit.ts
- auditWith
- buildMime
- mailboxes.ts
- GmailAuthError
- limits.test.ts
- theme-toggle.tsx
- import-flow.tsx
- Phase 2 backlog (deferred from Phase 1 reviews)
- campaigns/actions.ts
- ui/page.tsx
- vitest
- button.test.tsx
- InternalStream
- template-preview.tsx
- template-form.tsx
- date-fns-tz
- papaparse
- u/layout.tsx
- tickDeps
- parse5
- @radix-ui/react-toast
- react-dom@19.1.0

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `Callout()` - 41 edges
5. `vitest` - 41 edges
6. `next` - 40 edges
7. `react` - 39 edges
8. `withUser()` - 37 edges
9. `requireUser()` - 37 edges
10. `lucide-react` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- None detected.

## Communities (80 total, 18 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.13
Nodes (24): Task 9: Pacing — caps, warm-up, windows, gaps, assertTimezone(), canSend(), CanSendResult, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv(), gapBounds(), isWithinWindow() (+16 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+22 more)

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

### Community 13 - "cn"
Cohesion: 0.19
Nodes (14): react, OverviewPage(), FieldProps, controlClasses, SelectOption, SelectProps, SHAPES, Stat() (+6 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.07
Nodes (77): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), saveContactsAction(), CampaignPage() (+69 more)

### Community 18 - "types.ts"
Cohesion: 0.09
Nodes (23): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow (+15 more)

### Community 19 - "clsx"
Cohesion: 0.20
Nodes (6): clsx@^2.1.1, @supabase/supabase-js@^2.120.0, engines, node, clsx, @supabase/supabase-js

### Community 20 - "client.ts"
Cohesion: 0.11
Nodes (21): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, NO_RETRY, NotAllowedMailbox (+13 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+29 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.14
Nodes (7): OUT, THEMES, VIEWPORTS, files(), root, scanned, TOKEN_SOURCE

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.17
Nodes (14): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), suggestMapping() (+6 more)

### Community 26 - "TemplateForm"
Cohesion: 0.10
Nodes (28): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations() (+20 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.27
Nodes (7): GmailConfigError, decryptToken(), encryptToken(), Env, loadKey(), TokenDecryptError, env

### Community 28 - "tick.int.test.ts"
Cohesion: 0.16
Nodes (14): D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN (+6 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.10
Nodes (28): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+20 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "db/server.ts"
Cohesion: 0.33
Nodes (6): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.17
Nodes (7): OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 34 - "parse.ts"
Cohesion: 0.15
Nodes (17): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+9 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "template/queries.ts"
Cohesion: 0.26
Nodes (11): metadata, TemplatePage(), withUser(), getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+3 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.13
Nodes (18): metadata, STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, CampaignListRow, campaignPreviewContacts() (+10 more)

### Community 40 - "tick.ts"
Cohesion: 0.10
Nodes (21): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+13 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.13
Nodes (25): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+17 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "UiInventory"
Cohesion: 0.18
Nodes (34): AddMailboxDialog(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, RemoveSuppressionButton(), UploadSuppressionsDialog(), CAMPAIGN_STATUSES (+26 more)

### Community 44 - "token.ts"
Cohesion: 0.18
Nodes (12): ConfirmPage(), DonePage(), metadata, UnsubCard(), loadConfig(), Env, mac(), makeUnsubToken() (+4 more)

### Community 45 - "dailyCap"
Cohesion: 0.25
Nodes (9): estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active, monday (+1 more)

### Community 46 - "middleware.ts"
Cohesion: 0.14
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+12 more)

### Community 47 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "Button"
Cohesion: 0.16
Nodes (26): lucide-react, next, ModeStep(), next(), OPTIONS, ScheduleButton(), ScheduleStep(), next() (+18 more)

### Community 51 - "tick.int.test.ts"
Cohesion: 0.10
Nodes (18): Task 10: Engine tick (claim → check → render → send → record), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+10 more)

### Community 52 - "draft.ts"
Cohesion: 0.20
Nodes (16): CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule() (+8 more)

### Community 54 - "mailboxes/actions.ts"
Cohesion: 0.25
Nodes (8): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), submit(), TestMailboxButton(), run(), status()

### Community 55 - "ImportFlow"
Cohesion: 0.17
Nodes (17): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+9 more)

### Community 56 - "vitest"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 57 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 58 - "auditWith"
Cohesion: 0.15
Nodes (26): Task 11: Templates & campaign builder UI, pg, reviewCheck(), assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow (+18 more)

### Community 59 - "buildMime"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 60 - "mailboxes.ts"
Cohesion: 0.24
Nodes (15): Task 4: Engine + tick route + Test connection, addMailbox(), Env, readable(), STATUSES, testMailbox(), TestMailboxResult, validDate() (+7 more)

### Community 61 - "GmailAuthError"
Cohesion: 0.10
Nodes (17): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+9 more)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 63 - "theme-toggle.tsx"
Cohesion: 0.53
Nodes (4): readTheme(), subscribe(), ThemeToggle(), Tooltip()

### Community 64 - "import-flow.tsx"
Cohesion: 0.13
Nodes (14): class-variance-authority, FIELDS, Stage, Upload, MARK, STATE_TEXT, Step, Stepper() (+6 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.50
Nodes (3): From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "campaigns/actions.ts"
Cohesion: 0.24
Nodes (17): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+9 more)

### Community 68 - "vitest"
Cohesion: 0.16
Nodes (4): vitest, highlightSegments(), SCAN, Segment

### Community 71 - "template-preview.tsx"
Cohesion: 0.18
Nodes (14): contactLabel(), PreviewContact, TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP (+6 more)

### Community 72 - "template-form.tsx"
Cohesion: 0.21
Nodes (10): Draft, htmlToText(), kb(), TemplateForm(), onFile(), LintPanel(), Dropzone(), DropzoneProps (+2 more)

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-5322` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 508 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `pg` connect `auditWith` to `db/server.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `vitest`, `tick.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `tick.int.test.ts`, `route.int.test.ts`, `admin.spec.ts`, `tick.int.test.ts`, `draft.ts`, `TemplateForm`, `mailboxes.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13227513227513227 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `pacing.ts`, `require.ts`, `devDependencies`, `client.ts`, `render.ts`, `contrast.test.ts`, `visual.spec.ts`, `import.test.ts`, `TemplateForm`, `GmailConfigError`, `tick.int.test.ts`, `db/server.ts`, `parse.ts`, `mx.ts`, `tick.ts`, `actions.int.test.ts`, `token.ts`, `dailyCap`, `middleware.ts`, `route.int.test.ts`, `tick.int.test.ts`, `draft.ts`, `vitest`, `auditWith`, `buildMime`, `limits.test.ts`, `ui/page.tsx`, `button.test.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `require.ts`, `dependencies`, `devDependencies`, `cn`, `inventory.tsx`, `TemplateForm`, `sidebar.tsx`, `template/queries.ts`, `new/page.tsx`, `actions.int.test.ts`, `UiInventory`, `token.ts`, `middleware.ts`, `mailboxes/actions.ts`, `limits.test.ts`, `import-flow.tsx`, `campaigns/actions.ts`, `ui/page.tsx`, `template-form.tsx`, `u/layout.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._