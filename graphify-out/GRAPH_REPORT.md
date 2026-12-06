# Graph Report - vigor-email-broadcast  (2026-12-06)

## Corpus Check
- 199 files · ~94,951 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1304 nodes · 3723 edges · 77 communities (63 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `96e7dcd9`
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
- Button
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- types.ts
- @radix-ui/react-dialog
- client.ts
- render.ts
- contrast.test.ts
- visual.spec.ts
- Vigor Outreach — Design System (DESIGN.md)
- import.test.ts
- TemplateForm
- preview.ts
- tick.int.test.ts
- sidebar.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- withService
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
- vitest
- middleware.ts
- route.int.test.ts
- admin.spec.ts
- geist
- template-form.tsx
- tick.int.test.ts
- draft.ts
- senderFor
- htmlPolicyViolations
- ImportFlow
- vitest
- prepare
- auditWith
- buildMime
- mailboxes.ts
- tick/route.ts
- limits.test.ts
- tailwind-merge
- toast.tsx
- zip-guard.test.ts
- campaigns/actions.ts
- login/page.tsx
- highlight.ts
- vitest
- InternalStream
- template-preview.tsx
- template-form.tsx
- suggestMapping
- @radix-ui/react-tabs
- new/page.tsx
- tickDeps

## God Nodes (most connected - your core abstractions)
1. `cn()` - 63 edges
2. `Button` - 52 edges
3. `UiInventory()` - 47 edges
4. `Callout()` - 41 edges
5. `next` - 40 edges
6. `vitest` - 39 edges
7. `react` - 39 edges
8. `requireUser()` - 37 edges
9. `lucide-react` - 37 edges
10. `withUser()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Tick (every minute)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Tick (every minute)` --references--> `canSend()`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/pacing.ts
- `Task 10: Engine tick (claim → check → render → send → record)` --references--> `runTick()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/engine/tick.ts

## Import Cycles
- None detected.

## Communities (77 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.10
Nodes (29): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, estimateSchedule(), pad(), ScheduleEstimate, seconds(), assertTimezone(), canSend() (+21 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "require.ts"
Cohesion: 0.15
Nodes (16): Task 3: Auth — Google sign-in restricted to company domain, GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn() (+8 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0 (+25 more)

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

### Community 13 - "Button"
Cohesion: 0.17
Nodes (23): saveScheduleAction(), next(), ModeStep(), next(), capNote(), ReviewStep(), Row(), ScheduleButton() (+15 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.06
Nodes (100): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), RemoveSuppressionButton() (+92 more)

### Community 18 - "types.ts"
Cohesion: 0.13
Nodes (19): MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, AppEvent, Attachment, CampaignContact (+11 more)

### Community 19 - "@radix-ui/react-dialog"
Cohesion: 0.14
Nodes (8): @radix-ui/react-dialog@^1.3.2, @radix-ui/react-slot@^1.5.1, @radix-ui/react-toast@^1.3.2, engines, node, @radix-ui/react-dialog, @radix-ui/react-slot, @radix-ui/react-toast

### Community 20 - "client.ts"
Cohesion: 0.10
Nodes (22): Task 7: Gmail client + MIME builder, decodeKey(), Env, GmailConfigError, gmailSenderFor(), client(), GmailSendError, NO_RETRY (+14 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+29 more)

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
Cohesion: 0.17
Nodes (12): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+4 more)

### Community 26 - "TemplateForm"
Cohesion: 0.18
Nodes (16): SaveTemplateResult, duplicateTemplate(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError, encoder (+8 more)

### Community 27 - "preview.ts"
Cohesion: 0.19
Nodes (12): BAD_MAPPING, Failure, UploadInfo, GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ContactRow, COOLDOWN_DAYS (+4 more)

### Community 28 - "tick.int.test.ts"
Cohesion: 0.16
Nodes (14): Row, D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN (+6 more)

### Community 29 - "sidebar.tsx"
Cohesion: 0.09
Nodes (29): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+21 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (24): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the minute-by-minute tick really works, 4. DATABASE_URL: which connection to use and why it is safe, 5. The database role must be able to become `authenticated` (+16 more)

### Community 32 - "withService"
Cohesion: 0.14
Nodes (19): pg, listMailboxes(), listOwners(), listSuppressions(), audit(), auditWith(), buildPoolConfig(), Env (+11 more)

### Community 33 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 34 - "parse.ts"
Cohesion: 0.21
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, ImportErrorCode, inflateWithinBudget(), MAX_ROWS (+6 more)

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
Cohesion: 0.31
Nodes (9): metadata, TemplatePage(), getTemplate(), PreviewContact, previewContacts(), Sender, senderFor(), TemplateListRow (+1 more)

### Community 39 - "new/page.tsx"
Cohesion: 0.15
Nodes (18): NewCampaignPage(), stepperSteps(), CampaignListRow, campaignPreviewContacts(), CampaignView, MailboxOption, MessageRow, myMailboxes() (+10 more)

### Community 40 - "tick.ts"
Cohesion: 0.10
Nodes (24): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, deliver() (+16 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.17
Nodes (18): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), AdminValidationError, addSuppression() (+10 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.11
Nodes (13): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, seed() (+5 more)

### Community 43 - "UiInventory"
Cohesion: 0.24
Nodes (22): testMailboxAction(), AddMailboxDialog(), STATUS_OPTIONS, TestMailboxButton(), run(), AddSuppressionDialog(), submit(), KIND_OPTIONS (+14 more)

### Community 44 - "token.ts"
Cohesion: 0.20
Nodes (11): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError (+3 more)

### Community 45 - "vitest"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 46 - "middleware.ts"
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 47 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 50 - "template-form.tsx"
Cohesion: 0.15
Nodes (18): class-variance-authority, lucide-react, react, OPTIONS, FIELDS, Stage, Upload, metadata (+10 more)

### Community 51 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (8): ALL_DAYS, Call, deps(), ENV, fakeSender(), senderFor(), seed(), createCampaignWithMessage()

### Community 52 - "draft.ts"
Cohesion: 0.26
Nodes (16): CAMPAIGN_NAME_MAX, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId(), listEligibleContacts(), lockDraft(), parseSchedule() (+8 more)

### Community 54 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 55 - "ImportFlow"
Cohesion: 0.18
Nodes (15): confirmImport(), parse(), parseUpload(), previewImport(), previewOptions(), validMapping(), ImportFlow(), check() (+7 more)

### Community 56 - "vitest"
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 57 - "prepare"
Cohesion: 0.32
Nodes (6): prepare(), cancel(), defer(), fail(), release(), suppressionCandidates()

### Community 58 - "auditWith"
Cohesion: 0.16
Nodes (22): Task 11: Templates & campaign builder UI, submit(), assertId(), CampaignError, CampaignErrorCode, CampaignRow, cancelCampaign(), COPY (+14 more)

### Community 59 - "buildMime"
Cohesion: 0.21
Nodes (14): Tick (every minute), assertHttps(), assertNoLineBreak(), buildMime(), escapeHtml(), hasLineBreak(), MimeError, normaliseMessageId() (+6 more)

### Community 60 - "mailboxes.ts"
Cohesion: 0.17
Nodes (14): addMailboxAction(), AddMailboxResult, FORBIDDEN, addMailbox(), AddMailboxInput, Env, readable(), STATUSES (+6 more)

### Community 61 - "tick/route.ts"
Cohesion: 0.17
Nodes (9): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, dryRunSender() (+1 more)

### Community 62 - "limits.test.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 64 - "toast.tsx"
Cohesion: 0.29
Nodes (7): ToastContext, ToastInput, ToastItem, toastPanel, ToastTone, ToastView(), TONE_ICON

### Community 65 - "zip-guard.test.ts"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 66 - "campaigns/actions.ts"
Cohesion: 0.24
Nodes (19): cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run() (+11 more)

### Community 67 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 68 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 71 - "template-preview.tsx"
Cohesion: 0.19
Nodes (14): TemplateStep(), contactLabel(), PreviewContact, TemplatePreview(), TemplatePreviewProps, EmailPreview(), EmailPreviewProps, Palette (+6 more)

### Community 72 - "template-form.tsx"
Cohesion: 0.21
Nodes (12): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+4 more)

### Community 75 - "new/page.tsx"
Cohesion: 0.21
Nodes (10): next, metadata, STEP_TITLE, StartForm(), STEP_LABEL, WIZARD_STEPS, WizardStep, metadata (+2 more)

## Knowledge Gaps
- **6 isolated node(s):** `RFC-8058`, `RFC-5321`, `RFC-9110`, `RFC-8058`, `RFC-5322` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 492 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `require.ts`, `devDependencies`, `inventory.tsx`, `client.ts`, `render.ts`, `contrast.test.ts`, `import.test.ts`, `TemplateForm`, `tick.int.test.ts`, `withService`, `mx.ts`, `actions.int.test.ts`, `token.ts`, `vitest`, `middleware.ts`, `route.int.test.ts`, `template-form.tsx`, `tick.int.test.ts`, `draft.ts`, `htmlPolicyViolations`, `vitest`, `prepare`, `auditWith`, `buildMime`, `limits.test.ts`, `zip-guard.test.ts`, `highlight.ts`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **What connects `RFC-8058`, `RFC-5321`, `RFC-9110` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10252100840336134 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `import.spec.ts`, `dependencies`, `devDependencies`, `TemplateForm`, `tick.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `route.int.test.ts`, `admin.spec.ts`, `tick.int.test.ts`, `draft.ts`, `auditWith`, `tick.int.test.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `new/page.tsx` to `require.ts`, `dependencies`, `devDependencies`, `Button`, `inventory.tsx`, `TemplateForm`, `sidebar.tsx`, `template/queries.ts`, `actions.int.test.ts`, `UiInventory`, `token.ts`, `middleware.ts`, `template-form.tsx`, `mailboxes.ts`, `limits.test.ts`, `campaigns/actions.ts`, `login/page.tsx`, `template-preview.tsx`, `template-form.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._