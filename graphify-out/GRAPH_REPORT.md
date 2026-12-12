# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 245 files · ~144,490 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1648 nodes · 4828 edges · 88 communities (80 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d3f27693`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- email-preview.tsx
- CampaignControls
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- mailboxes/page.tsx
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- connect.ts
- require.ts
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- withService
- Callout
- signature.ts
- toast.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- new/page.tsx
- import-flow.tsx
- parse.ts
- draft.ts
- make-fixtures.ts
- mx.ts
- oauth-store.ts
- flagLinks
- css-color.ts
- actions.int.test.ts
- campaign.spec.ts
- types.ts
- db.ts
- tick.int.test.ts
- schedule.int.test.ts
- review-step.tsx
- admin.spec.ts
- tick.ts
- campaigns/[id]/page.tsx
- template-editor.tsx
- (app)/page.tsx
- htmlPolicyViolations
- db/server.ts
- import/actions.ts
- login/page.tsx
- signature-policy.ts
- my-gmail.ts
- contacts-step.tsx
- connect.ts
- client.test.ts
- import.test.ts
- TemplateForm
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- convert
- suppression-tools.tsx
- InternalStream
- result-copy.ts
- Review Focus
- app/layout.tsx
- tick/route.ts
- token.ts
- import.test.ts
- vitest
- template/queries.ts
- dailyCap
- AuthUser
- signature.int.test.ts
- limits.test.ts
- prepare
- u/layout.tsx
- reject.ts
- draft.int.test.ts
- @radix-ui/react-tooltip
- toHtml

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
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `canSend()`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/pacing.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (88 total, 8 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.16
Nodes (19): Task 9: Pacing — caps, warm-up, windows, gaps, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S, DOMAIN_DAILY_CAP_DEFAULT (+11 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.05
Nodes (51): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+43 more)

### Community 2 - "CampaignControls"
Cohesion: 0.40
Nodes (10): cancelAction(), createDraftAction(), pauseAction(), refresh(), resumeAction(), run(), scheduleAction(), CampaignControls() (+2 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, geist@^1.9.2, lucide-react@^1.88.0, next@15.5.29 (+31 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (31): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+23 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "mailboxes/page.tsx"
Cohesion: 0.21
Nodes (28): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), Loading(), Unresolved() (+20 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.11
Nodes (35): day, name(), PreviewTabs(), DisconnectGmailButton(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel() (+27 more)

### Community 18 - "connect.ts"
Cohesion: 0.07
Nodes (42): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+34 more)

### Community 19 - "require.ts"
Cohesion: 0.12
Nodes (24): Task 3: Auth — Google sign-in restricted to company domain, @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env (+16 more)

### Community 20 - "client.ts"
Cohesion: 0.15
Nodes (15): Task 7: Gmail client + MIME builder, decodeKey(), Env, gmailSenderFor(), client(), NO_RETRY, NotAllowedMailbox, oauthErrorOf() (+7 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+29 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "vitest"
Cohesion: 0.14
Nodes (6): pool, OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.38
Nodes (4): mapping, noAddr(), preview(), resolver()

### Community 26 - "withService"
Cohesion: 0.11
Nodes (30): 3. Data model (Postgres), Rulings, Task 4: Engine + tick route + Test connection, addMailbox(), AUTH_MODES, Env, readable(), STATUSES (+22 more)

### Community 27 - "Callout"
Cohesion: 0.13
Nodes (28): saveScheduleAction(), saveTemplateStepAction(), CHOICES, ScheduleStep(), next(), StartForm(), submit(), TemplateStep() (+20 more)

### Community 28 - "signature.ts"
Cohesion: 0.14
Nodes (17): googleapis@^191.0.0, googleapis, refresh(), signatureResultCopy(), Env, fetchSendAsSignature(), importSignatureAtConnect(), ownedMailbox() (+9 more)

### Community 29 - "toast.tsx"
Cohesion: 0.25
Nodes (8): class-variance-authority, ToastContext, ToastInput, ToastItem, toastPanel, ToastTone, ToastView(), TONE_ICON

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.13
Nodes (27): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+19 more)

### Community 33 - "import-flow.tsx"
Cohesion: 0.11
Nodes (27): confirmImport(), parse(), parseUpload(), previewImport(), previewOptions(), validMapping(), FIELDS, ImportFlow() (+19 more)

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "draft.ts"
Cohesion: 0.20
Nodes (18): Task 6: UI, Done, Failure, ScheduleResult, CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId() (+10 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.18
Nodes (14): GmailAuthError, oauthSenderFor(), gmailFor(), refreshAccessToken(), decryptToken(), encryptToken(), Env, loadKey() (+6 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.17
Nodes (18): Fail, FORBIDDEN, AdminValidationError, SuppressionRow, addSuppression(), bulkAddSuppressions(), BulkResult, checkReason() (+10 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.09
Nodes (24): AddMailboxResult, FORBIDDEN, AddMailboxInput, changeMailboxAuthMode(), listMailboxes(), listOwners(), listSuppressions(), MailboxRow (+16 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (18): D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+10 more)

### Community 45 - "tick.int.test.ts"
Cohesion: 0.13
Nodes (9): TestMailboxDeps, TickDeps, Sender, ALL_DAYS, Call, deps(), ENV, fakeSender() (+1 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 47 - "review-step.tsx"
Cohesion: 0.19
Nodes (17): capNote(), ReviewStep(), Row(), DAY, DAY_NAMES, dayList(), formatLocalDay(), formatWhen() (+9 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.11
Nodes (18): MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, DEFAULT_DEADLINE_MS, deliver() (+10 more)

### Community 50 - "campaigns/[id]/page.tsx"
Cohesion: 0.15
Nodes (16): CampaignPage(), metadata, STATUS_ORDER, BadgeTone, Stat(), StatGroup(), StatProps, CAMPAIGN (+8 more)

### Community 51 - "template-editor.tsx"
Cohesion: 0.29
Nodes (6): MARK, TemplateEditor, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 52 - "(app)/page.tsx"
Cohesion: 0.14
Nodes (27): lucide-react, next, react, saveModeAction(), ModeStep(), next(), OPTIONS, ScheduleButton() (+19 more)

### Community 53 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 54 - "db/server.ts"
Cohesion: 0.09
Nodes (19): pool, pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+11 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.15
Nodes (13): BAD_MAPPING, Failure, UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode (+5 more)

### Community 56 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "my-gmail.ts"
Cohesion: 0.18
Nodes (15): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), READONLY_SCOPE, CleanSignature, cleanSignature() (+7 more)

### Community 59 - "contacts-step.tsx"
Cohesion: 0.21
Nodes (11): saveContactsAction(), Checkbox(), ContactsStep(), next(), ContactsPage(), day(), metadata, EmptyState() (+3 more)

### Community 60 - "connect.ts"
Cohesion: 0.13
Nodes (14): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+6 more)

### Community 61 - "client.test.ts"
Cohesion: 0.12
Nodes (12): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+4 more)

### Community 62 - "import.test.ts"
Cohesion: 0.18
Nodes (13): classifyRow(), DISPOSABLE, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview(), clean() (+5 more)

### Community 63 - "TemplateForm"
Cohesion: 0.12
Nodes (25): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+17 more)

### Community 64 - "schedule.ts"
Cohesion: 0.23
Nodes (14): Task 11: Templates & campaign builder UI, assertId(), CampaignErrorCode, CampaignRow, cancelCampaign(), COPY, lockCampaign(), pauseCampaign() (+6 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 67 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.16
Nodes (35): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+27 more)

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 71 - "Review Focus"
Cohesion: 0.14
Nodes (13): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+5 more)

### Community 72 - "app/layout.tsx"
Cohesion: 0.11
Nodes (24): metadata, RootLayout(), viewport, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE (+16 more)

### Community 73 - "tick/route.ts"
Cohesion: 0.20
Nodes (13): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, domainCapFromEnv() (+5 more)

### Community 74 - "token.ts"
Cohesion: 0.09
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

### Community 75 - "import.test.ts"
Cohesion: 0.15
Nodes (9): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, ROLE_LOCAL_PARTS, suggestMapping(), HEADERS (+1 more)

### Community 76 - "vitest"
Cohesion: 0.20
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 77 - "template/queries.ts"
Cohesion: 0.23
Nodes (12): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), previewSignature() (+4 more)

### Community 78 - "dailyCap"
Cohesion: 0.21
Nodes (11): Task 5.5: Design system tokens, UI primitives, app shell, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay() (+3 more)

### Community 79 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 80 - "signature.int.test.ts"
Cohesion: 0.29
Nodes (3): saveConnection(), connect(), ENV

### Community 81 - "limits.test.ts"
Cohesion: 0.43
Nodes (4): nextConfig, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 82 - "prepare"
Cohesion: 0.33
Nodes (7): nextGapSeconds(), nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release()

### Community 84 - "reject.ts"
Cohesion: 0.40
Nodes (3): deleteProfile(), rejectSignIn(), SignOutClient

### Community 85 - "draft.int.test.ts"
Cohesion: 0.47
Nodes (4): inCampaign(), q(), TPL, mailbox()

### Community 86 - "@radix-ui/react-tooltip"
Cohesion: 0.33
Nodes (4): date-fns@^4.4.0, @radix-ui/react-tooltip@^1.4.2, date-fns, @radix-ui/react-tooltip

### Community 87 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-9110`, `RFC-8058`, `RFC-5321` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 608 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `inventory.tsx`, `connect.ts`, `require.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `withService`, `signature.ts`, `mx.ts`, `oauth-store.ts`, `actions.int.test.ts`, `db.ts`, `tick.int.test.ts`, `schedule.int.test.ts`, `review-step.tsx`, `template-editor.tsx`, `(app)/page.tsx`, `htmlPolicyViolations`, `db/server.ts`, `my-gmail.ts`, `connect.ts`, `client.test.ts`, `import.test.ts`, `TemplateForm`, `result-copy.ts`, `token.ts`, `import.test.ts`, `dailyCap`, `signature.int.test.ts`, `limits.test.ts`, `reject.ts`, `draft.int.test.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-9110` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0546448087431694 - nodes in this community are weakly interconnected._
- **Why does `next` connect `(app)/page.tsx` to `dependencies`, `devDependencies`, `mailboxes/page.tsx`, `inventory.tsx`, `connect.ts`, `require.ts`, `Callout`, `new/page.tsx`, `import-flow.tsx`, `draft.ts`, `actions.int.test.ts`, `types.ts`, `review-step.tsx`, `campaigns/[id]/page.tsx`, `login/page.tsx`, `contacts-step.tsx`, `TemplateForm`, `suppression-tools.tsx`, `app/layout.tsx`, `token.ts`, `template/queries.ts`, `limits.test.ts`, `u/layout.tsx`, `reject.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `dependencies`, `devDependencies`, `vitest`, `withService`, `signature.ts`, `draft.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `db.ts`, `tick.int.test.ts`, `schedule.int.test.ts`, `admin.spec.ts`, `tick.ts`, `TemplateForm`, `schedule.ts`, `import.spec.ts`, `vitest`, `signature.int.test.ts`, `draft.int.test.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._