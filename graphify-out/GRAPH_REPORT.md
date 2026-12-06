# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 223 files · ~120,115 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1474 nodes · 4263 edges · 84 communities (66 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 91 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c9fc59de`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tick.ts
- PRD — Vigor Outreach (internal cold-email tool)
- sidebar.tsx
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- connect.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- template/queries.ts
- next
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- save.ts
- vitest
- withService
- new/page.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- oauth-callback.int.test.ts
- review-step.tsx
- parse.ts
- import.spec.ts
- make-fixtures.ts
- mx.ts
- connect/route.ts
- schedule.ts
- withUser
- require.ts
- campaign.spec.ts
- nodemailer
- db.ts
- highlight.ts
- middleware.ts
- auth/callback/route.ts
- admin.spec.ts
- suppression-tools.tsx
- template-preview.tsx
- login/page.tsx
- require.ts
- tick.ts
- campaigns/actions.ts
- limits.test.ts
- InternalStream
- htmlPolicyViolations
- senderFor
- buildMime
- senderFromEnv
- preview.int.test.ts
- preview.ts
- TemplateForm
- toast.tsx
- Phase 2 backlog (deferred from Phase 1 reviews)
- vitest
- unsubscribe.spec.ts
- inventory.tsx
- Button
- ScheduleStep
- ui/page.tsx
- ref_node_fs
- ref_node_path
- geist
- token.ts
- tick.int.test.ts
- tickDeps
- disposable-email-domains
- parse5
- @radix-ui/react-alert-dialog
- @radix-ui/react-toast
- zod@^4.6.7
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 56 edges
3. `vitest` - 48 edges
4. `UiInventory()` - 47 edges
5. `next` - 44 edges
6. `withService()` - 43 edges
7. `Callout()` - 43 edges
8. `lucide-react` - 40 edges
9. `react` - 40 edges
10. `withUser()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (84 total, 18 thin omitted)

### Community 0 - "tick.ts"
Cohesion: 0.09
Nodes (36): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN, assertTimezone() (+28 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "sidebar.tsx"
Cohesion: 0.10
Nodes (29): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+21 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, googleapis@^191.0.0, jszip@^3.10.2, lucide-react@^1.88.0 (+22 more)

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

### Community 13 - "connect.ts"
Cohesion: 0.16
Nodes (17): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+9 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.05
Nodes (96): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), saveContactsAction(), CampaignPage() (+88 more)

### Community 18 - "template/queries.ts"
Cohesion: 0.24
Nodes (10): metadata, TemplatePage(), Template, getTemplate(), PreviewContact, previewContacts(), Sender, senderFor() (+2 more)

### Community 19 - "next"
Cohesion: 0.18
Nodes (27): lucide-react, next, react, saveModeAction(), saveTemplateStepAction(), Checkbox(), ModeStep(), next() (+19 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (40): Task 7: Gmail client + MIME builder, googleapis, decodeKey(), Env, GmailAuthError, GmailConfigError, gmailSenderFor(), client() (+32 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+28 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "import.test.ts"
Cohesion: 0.19
Nodes (11): Task 6: Contacts import flow + suppression check (UI + server action), classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail() (+3 more)

### Community 26 - "save.ts"
Cohesion: 0.17
Nodes (17): SaveTemplateResult, duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+9 more)

### Community 27 - "vitest"
Cohesion: 0.13
Nodes (15): RFC-7636, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode(), MAILBOX_SCOPED (+7 more)

### Community 28 - "withService"
Cohesion: 0.14
Nodes (21): Global Constraints, pg, audit(), auditWith(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+13 more)

### Community 29 - "new/page.tsx"
Cohesion: 0.13
Nodes (20): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "oauth-callback.int.test.ts"
Cohesion: 0.18
Nodes (11): encodeCookie(), cookieFor(), deps(), ENV, loadAuthsViaService(), NOW, Over, params() (+3 more)

### Community 33 - "review-step.tsx"
Cohesion: 0.19
Nodes (15): capNote(), ReviewStep(), Row(), DAY, DAY_NAMES, dayList(), formatLocalDay(), hhmm() (+7 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (15): exceljs@^4.4.0, exceljs, assertSafeZip(), cellText(), cellToString(), Field, ImportError, ImportErrorCode (+7 more)

### Community 35 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "connect/route.ts"
Cohesion: 0.14
Nodes (13): back(), dynamic, POST(), runtime, COOKIE_MAX_AGE_S, randomState(), completeConnect, currentUser (+5 more)

### Community 39 - "schedule.ts"
Cohesion: 0.15
Nodes (25): Task 11: Templates & campaign builder UI, ReviewCheck, reviewCheck(), assertId(), assertSendableTemplate(), CampaignError, CampaignErrorCode, CampaignRow (+17 more)

### Community 40 - "withUser"
Cohesion: 0.26
Nodes (16): CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule(), setCampaignContacts() (+8 more)

### Community 41 - "require.ts"
Cohesion: 0.07
Nodes (39): Fail, FORBIDDEN, AdminValidationError, addMailbox(), AddMailboxInput, validDate(), MailboxRow, SuppressionRow (+31 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "nodemailer"
Cohesion: 0.20
Nodes (6): nodemailer@^10.6.3, react-dom@19.1.0, engines, node, nodemailer, react-dom

### Community 44 - "db.ts"
Cohesion: 0.09
Nodes (30): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, UserRole (+22 more)

### Community 45 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 46 - "middleware.ts"
Cohesion: 0.20
Nodes (12): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+4 more)

### Community 47 - "auth/callback/route.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "suppression-tools.tsx"
Cohesion: 0.14
Nodes (38): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, STATUS_OPTIONS (+30 more)

### Community 50 - "template-preview.tsx"
Cohesion: 0.21
Nodes (13): contactLabel(), TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+5 more)

### Community 51 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 52 - "require.ts"
Cohesion: 0.20
Nodes (14): dynamic, POST(), runtime, currentUser(), devUser(), endsWithDomain(), Env, ForbiddenError (+6 more)

### Community 53 - "tick.ts"
Cohesion: 0.11
Nodes (23): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, Config, deliver(), emptyResult() (+15 more)

### Community 54 - "campaigns/actions.ts"
Cohesion: 0.28
Nodes (14): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+6 more)

### Community 55 - "limits.test.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 57 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 59 - "buildMime"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 60 - "senderFromEnv"
Cohesion: 0.09
Nodes (23): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+15 more)

### Community 61 - "preview.int.test.ts"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 62 - "preview.ts"
Cohesion: 0.15
Nodes (15): BAD_MAPPING, Failure, UploadInfo, GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ParsedSheet, buildImportPreview() (+7 more)

### Community 63 - "TemplateForm"
Cohesion: 0.27
Nodes (8): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save()

### Community 64 - "toast.tsx"
Cohesion: 0.29
Nodes (6): class-variance-authority, ToastContext, ToastInput, ToastItem, ToastTone, TONE_ICON

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.40
Nodes (4): From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 67 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "inventory.tsx"
Cohesion: 0.10
Nodes (26): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), readTheme() (+18 more)

### Community 69 - "Button"
Cohesion: 0.21
Nodes (14): RemoveSuppressionButton(), DisconnectGmailButton(), ConnectForm(), dateFmt, AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps (+6 more)

### Community 70 - "ScheduleStep"
Cohesion: 0.67
Nodes (3): saveScheduleAction(), ScheduleStep(), next()

### Community 72 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 73 - "ref_node_path"
Cohesion: 0.29
Nodes (3): pool, @playwright/test@^1.65.2, @playwright/test

### Community 75 - "token.ts"
Cohesion: 0.18
Nodes (12): ConfirmPage(), DonePage(), metadata, UnsubCard(), loadConfig(), Env, mac(), makeUnsubToken() (+4 more)

### Community 76 - "tick.int.test.ts"
Cohesion: 0.10
Nodes (17): Task 10: Engine tick (claim → check → render → send → record), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+9 more)

## Knowledge Gaps
- **7 isolated node(s):** `RFC-7636`, `RFC-5321`, `RFC-5322`, `RFC-5322`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 557 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `tick.ts`, `devDependencies`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `save.ts`, `vitest`, `withService`, `oauth-callback.int.test.ts`, `review-step.tsx`, `parse.ts`, `mx.ts`, `connect/route.ts`, `schedule.ts`, `withUser`, `require.ts`, `db.ts`, `highlight.ts`, `middleware.ts`, `auth/callback/route.ts`, `tick.ts`, `limits.test.ts`, `htmlPolicyViolations`, `buildMime`, `senderFromEnv`, `preview.int.test.ts`, `Button`, `ui/page.tsx`, `ref_node_fs`, `token.ts`, `tick.int.test.ts`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `RFC-7636`, `RFC-5321`, `RFC-5322` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09175377468060394 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `oauth-callback.int.test.ts`, `import.spec.ts`, `dependencies`, `devDependencies`, `schedule.ts`, `withUser`, `ref_node_path`, `campaign.spec.ts`, `require.ts`, `db.ts`, `tick.int.test.ts`, `admin.spec.ts`, `tick.ts`, `save.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `sidebar.tsx`, `dependencies`, `devDependencies`, `connect.ts`, `campaigns/[id]/page.tsx`, `template/queries.ts`, `save.ts`, `new/page.tsx`, `review-step.tsx`, `connect/route.ts`, `require.ts`, `middleware.ts`, `auth/callback/route.ts`, `suppression-tools.tsx`, `login/page.tsx`, `require.ts`, `campaigns/actions.ts`, `limits.test.ts`, `Button`, `ui/page.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `sidebar.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09615384615384616 - nodes in this community are weakly interconnected._