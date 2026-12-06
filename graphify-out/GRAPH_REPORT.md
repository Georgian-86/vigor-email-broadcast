# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 219 files · ~114,844 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1454 nodes · 4167 edges · 90 communities (74 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5be2bac4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- template/queries.ts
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
- suppressions/page.tsx
- postcss.config.mjs
- types.ts
- import-flow.tsx
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- save.ts
- GmailConfigError
- vitest
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- pg
- htmlPolicyViolations
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- tick/route.ts
- new/page.tsx
- mailboxes.ts
- require.ts
- campaign.spec.ts
- disposable-email-domains
- db.ts
- connect.ts
- middleware.ts
- require.ts
- admin.spec.ts
- suppression-tools.tsx
- next
- cn
- schedule.ts
- inventory.tsx
- oauth-store.ts
- import/actions.ts
- preview.ts
- tick.ts
- schedule.int.test.ts
- Callout
- campaigns/[id]/page.tsx
- GmailAuthError
- limits.test.ts
- campaigns/page.tsx
- campaigns/actions.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- route.int.test.ts
- unsubscribe.spec.ts
- oauth-callback.int.test.ts
- mailboxes/page.tsx
- InternalStream
- Button
- ref_node_fs
- ref_node_path
- geist
- token.ts
- tick.int.test.ts
- withService
- TemplateForm
- email-preview.tsx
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
6. `withService()` - 43 edges
7. `Callout()` - 43 edges
8. `withUser()` - 39 edges
9. `requireUser()` - 39 edges
10. `react` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `3. Data model (Postgres)` --references--> `withService()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (90 total, 16 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.10
Nodes (32): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend() (+24 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.06
Nodes (40): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+32 more)

### Community 2 - "template/queries.ts"
Cohesion: 0.22
Nodes (11): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+3 more)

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
Cohesion: 0.12
Nodes (20): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, ConnectResult (+12 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.23
Nodes (19): metadata, REASON, SuppressionsPage(), Loading(), Checkbox(), ContactsStep(), Unresolved(), Rows() (+11 more)

### Community 18 - "types.ts"
Cohesion: 0.17
Nodes (11): AppEvent, Attachment, CampaignContact, CampaignContactStatus, CampaignMode, CampaignStep, Contact, ContactStatus (+3 more)

### Community 19 - "import-flow.tsx"
Cohesion: 0.13
Nodes (19): FIELDS, ImportFlow(), check(), fullMapping(), onFile(), save(), readFile(), Stage (+11 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (27): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), GmailSendError, MailboxAuth, MailboxNotConnected (+19 more)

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
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 26 - "save.ts"
Cohesion: 0.19
Nodes (16): SaveTemplateResult, duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+8 more)

### Community 27 - "GmailConfigError"
Cohesion: 0.17
Nodes (13): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), CONNECT_SCOPES, Env, exchangeCode(), MAILBOX_SCOPED (+5 more)

### Community 28 - "vitest"
Cohesion: 0.14
Nodes (5): vitest, ForbiddenError, ENV, D, closeDb()

### Community 29 - "sidebar.tsx"
Cohesion: 0.07
Nodes (38): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+30 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "pg"
Cohesion: 0.33
Nodes (5): pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 33 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 34 - "parse.ts"
Cohesion: 0.18
Nodes (14): exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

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
Cohesion: 0.14
Nodes (15): Task 4: Engine + tick route + Test connection, authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+7 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.13
Nodes (20): metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep, ELIGIBLE_LIMIT (+12 more)

### Community 40 - "mailboxes.ts"
Cohesion: 0.21
Nodes (12): Task 1: Migration 0008 — auth mode, OAuth status, private token table, AddMailboxResult, FORBIDDEN, addMailbox(), AddMailboxInput, Env, STATUSES, TestMailboxResult (+4 more)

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
Cohesion: 0.21
Nodes (12): assertTestDatabaseUrl(), CampaignWithMessage, createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN, resetDb(), root (+4 more)

### Community 45 - "connect.ts"
Cohesion: 0.16
Nodes (17): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+9 more)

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
Cohesion: 0.14
Nodes (37): addMailboxAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, STATUS_OPTIONS, TestMailboxButton(), run() (+29 more)

### Community 50 - "next"
Cohesion: 0.17
Nodes (19): class-variance-authority, lucide-react, next, react, Draft, LintPanel(), PreviewContact, ButtonProps (+11 more)

### Community 51 - "cn"
Cohesion: 0.17
Nodes (16): ScheduleStep(), StartForm(), Field(), controlClasses, Input, Select(), SelectOption, SelectProps (+8 more)

### Community 52 - "schedule.ts"
Cohesion: 0.12
Nodes (39): Task 11: Templates & campaign builder UI, audit(), auditWith(), CAMPAIGN_NAME_MAX, createDraftCampaign(), isId(), listEligibleContacts(), lockDraft() (+31 more)

### Community 53 - "inventory.tsx"
Cohesion: 0.15
Nodes (20): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), UiInventory() (+12 more)

### Community 54 - "oauth-store.ts"
Cohesion: 0.22
Nodes (12): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+4 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.16
Nodes (16): BAD_MAPPING, confirmImport(), Failure, parse(), parseUpload(), previewImport(), previewOptions(), UploadInfo (+8 more)

### Community 56 - "preview.ts"
Cohesion: 0.24
Nodes (8): buildImportPreview(), clean(), ColumnMapping, ContactRow, COOLDOWN_DAYS, PreviewOptions, sortByRow(), suppressionCandidates()

### Community 57 - "tick.ts"
Cohesion: 0.10
Nodes (27): Task 10: Engine tick (claim → check → render → send → record), Rulings, TestMailboxDeps, domainCapFromEnv(), MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow (+19 more)

### Community 58 - "schedule.int.test.ts"
Cohesion: 0.16
Nodes (9): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), status() (+1 more)

### Community 59 - "Callout"
Cohesion: 0.15
Nodes (18): DRAFT_OAUTH_COPY, ModeStep(), next(), OPTIONS, ScheduleButton(), TemplateStep(), next(), stepHref() (+10 more)

### Community 60 - "campaigns/[id]/page.tsx"
Cohesion: 0.19
Nodes (17): CampaignPage(), metadata, STATUS_ORDER, capNote(), ReviewStep(), Row(), DAY, DAY_NAMES (+9 more)

### Community 61 - "GmailAuthError"
Cohesion: 0.16
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect (+4 more)

### Community 62 - "limits.test.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 63 - "campaigns/page.tsx"
Cohesion: 0.19
Nodes (15): CampaignsPage(), metadata, ImportContactsPage(), maxDuration, metadata, metadata, TemplatesPage(), PageHeader() (+7 more)

### Community 64 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (22): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+14 more)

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
Cohesion: 0.20
Nodes (9): cookieFor(), deps(), ENV, NOW, Over, params(), q(), tokenRows() (+1 more)

### Community 69 - "mailboxes/page.tsx"
Cohesion: 0.16
Nodes (15): DisconnectMailboxForm(), MailboxesPage(), metadata, STATUS, Badge(), BadgeProps, BadgeTone, badgeVariants (+7 more)

### Community 71 - "Button"
Cohesion: 0.24
Nodes (13): ConnectForm(), dateFmt, DisconnectForm(), MyGmailCard(), metadata, OverviewPage(), Button, Stat() (+5 more)

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 75 - "token.ts"
Cohesion: 0.21
Nodes (10): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), UnsubscribeConfigError, unsubscribeSecret() (+2 more)

### Community 76 - "tick.int.test.ts"
Cohesion: 0.13
Nodes (9): ALL_DAYS, Call, deps(), ENV, events(), fakeSender(), senderFor(), q() (+1 more)

### Community 77 - "withService"
Cohesion: 0.29
Nodes (10): listMailboxes(), listOwners(), listSuppressions(), OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, withService() (+2 more)

### Community 78 - "TemplateForm"
Cohesion: 0.27
Nodes (8): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save()

### Community 79 - "email-preview.tsx"
Cohesion: 0.32
Nodes (6): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), usePalette()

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
- **7 isolated node(s):** `RFC-7636`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-5322` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 551 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `PRD — Vigor Outreach (internal cold-email tool)`, `devDependencies`, `connect/route.ts`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `save.ts`, `GmailConfigError`, `pg`, `htmlPolicyViolations`, `parse.ts`, `mx.ts`, `db.ts`, `middleware.ts`, `require.ts`, `next`, `cn`, `schedule.ts`, `inventory.tsx`, `oauth-store.ts`, `preview.ts`, `schedule.int.test.ts`, `limits.test.ts`, `route.int.test.ts`, `oauth-callback.int.test.ts`, `ref_node_fs`, `ref_node_path`, `token.ts`, `tick.int.test.ts`, `preview.int.test.ts`, `result-copy.ts`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **What connects `RFC-7636`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09957325746799431 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `route.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `schedule.int.test.ts`, `oauth-callback.int.test.ts`, `ref_node_path`, `campaign.spec.ts`, `require.ts`, `db.ts`, `tick.int.test.ts`, `admin.spec.ts`, `schedule.ts`, `oauth-store.ts`, `tick.ts`, `save.ts`, `vitest`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.057971014492753624 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `template/queries.ts`, `dependencies`, `devDependencies`, `connect/route.ts`, `suppressions/page.tsx`, `import-flow.tsx`, `save.ts`, `sidebar.tsx`, `new/page.tsx`, `mailboxes.ts`, `require.ts`, `connect.ts`, `middleware.ts`, `require.ts`, `suppression-tools.tsx`, `cn`, `inventory.tsx`, `Callout`, `campaigns/[id]/page.tsx`, `limits.test.ts`, `campaigns/page.tsx`, `campaigns/actions.ts`, `Button`, `token.ts`, `require.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._