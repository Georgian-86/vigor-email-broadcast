# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 245 files · ~143,427 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1641 nodes · 4820 edges · 78 communities (66 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 96 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ebab0e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- campaigns/actions.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- signature-section.tsx
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- require.ts
- buildMime
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- commit.ts
- Callout
- signature.ts
- toast.tsx
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- new/page.tsx
- route.int.test.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- mx.ts
- oauth-store.ts
- flagLinks
- css-color.ts
- actions.int.test.ts
- campaign.spec.ts
- disposable-email-domains
- db.ts
- tick.int.test.ts
- schedule.int.test.ts
- @playwright/test
- admin.spec.ts
- tick.ts
- oauth-callback.int.test.ts
- react
- (app)/page.tsx
- htmlPolicyViolations
- withService
- import/actions.ts
- login/page.tsx
- signature-policy.ts
- cleanSignature
- FlaggedLink
- connect.ts
- button.test.tsx
- import.test.ts
- TemplateForm
- clsx
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- convert
- suppression-tools.tsx
- InternalStream
- result-copy.ts
- @radix-ui/react-select
- app/layout.tsx
- unsubscribe.spec.ts
- token.ts
- @radix-ui/react-tabs
- ref_node_fs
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
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (78 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.07
Nodes (51): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), estimateSchedule(), pad() (+43 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.16
Nodes (24): cancelAction(), Done, Failure, pauseAction(), refresh(), resumeAction(), run(), saveContactsAction() (+16 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, exceljs@^4.4.0, googleapis@^191.0.0, jszip@^3.10.2, lucide-react@^1.88.0 (+21 more)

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

### Community 13 - "signature-section.tsx"
Cohesion: 0.20
Nodes (18): ReconnectToImport(), SignatureSection(), EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml() (+10 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.05
Nodes (114): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+106 more)

### Community 18 - "require.ts"
Cohesion: 0.05
Nodes (53): @supabase/ssr@^0.12.7, @supabase/ssr, clear(), dynamic, GET(), done(), runtime, back() (+45 more)

### Community 19 - "buildMime"
Cohesion: 0.17
Nodes (16): Tick (every 5 s since 0010; idle ticks exit after one cheap query), nodemailer@^10.6.3, nodemailer, TickResult, assertHttps(), assertNoLineBreak(), buildMime(), hasLineBreak() (+8 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (35): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), decodeKey(), dryRunSender() (+27 more)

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
Cohesion: 0.32
Nodes (5): ColumnMapping, mapping, noAddr(), preview(), resolver()

### Community 26 - "commit.ts"
Cohesion: 0.33
Nodes (5): CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row

### Community 27 - "Callout"
Cohesion: 0.18
Nodes (21): createDraftAction(), saveModeAction(), saveScheduleAction(), saveTemplateStepAction(), ModeStep(), next(), ScheduleStep(), next() (+13 more)

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (24): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), myOauthMailboxes() (+16 more)

### Community 29 - "toast.tsx"
Cohesion: 0.33
Nodes (5): ToastContext, ToastInput, ToastItem, ToastTone, TONE_ICON

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.08
Nodes (25): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+17 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.07
Nodes (56): Task 11: Templates & campaign builder UI, LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS (+48 more)

### Community 33 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 34 - "parse.ts"
Cohesion: 0.15
Nodes (17): exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+9 more)

### Community 35 - "draft.ts"
Cohesion: 0.25
Nodes (14): CAMPAIGN_NAME_MAX, createDraftCampaign(), EligibleContact, isId(), lockDraft(), parseSchedule(), setCampaignContacts(), setCampaignMode() (+6 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 38 - "oauth-store.ts"
Cohesion: 0.16
Nodes (17): oauthSenderFor(), gmailFor(), revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken() (+9 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.15
Nodes (4): ForbiddenError, SignatureDeps, ENV, ENV

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "disposable-email-domains"
Cohesion: 0.20
Nodes (6): disposable-email-domains@^1.0.62, tailwind-merge@^3.7.3, engines, node, disposable-email-domains, tailwind-merge

### Community 44 - "db.ts"
Cohesion: 0.16
Nodes (16): D, MIGRATION, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+8 more)

### Community 45 - "tick.int.test.ts"
Cohesion: 0.09
Nodes (21): Task 10: Engine tick (claim → check → render → send → record), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+13 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (8): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps()

### Community 47 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "tick.ts"
Cohesion: 0.09
Nodes (37): Task 4: Engine + tick route + Test connection, AUTH_MODES, Env, readable(), STATUSES, testMailbox(), TestMailboxDeps, TestMailboxResult (+29 more)

### Community 50 - "oauth-callback.int.test.ts"
Cohesion: 0.18
Nodes (10): cookieFor(), deps(), ENV, loadAuthsViaService(), NOW, Over, params(), q() (+2 more)

### Community 51 - "react"
Cohesion: 0.11
Nodes (23): react, duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate() (+15 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.21
Nodes (18): class-variance-authority, lucide-react, next, react-dom, OPTIONS, CHOICES, WizardFooter(), AppError() (+10 more)

### Community 53 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 54 - "withService"
Cohesion: 0.13
Nodes (10): pg, vitest, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+2 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.13
Nodes (16): nextConfig, BAD_MAPPING, Failure, UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL (+8 more)

### Community 56 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 57 - "signature-policy.ts"
Cohesion: 0.09
Nodes (23): cleanImageSrc(), CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, escAttr(), escText(), FONT_SIZE_KEYWORDS (+15 more)

### Community 58 - "cleanSignature"
Cohesion: 0.28
Nodes (8): parse5@^7.3.0, parse5, cleanSignature(), SIGNATURE_MAX_BYTES, PreviewSignature, CO, ok(), okCo()

### Community 59 - "FlaggedLink"
Cohesion: 0.67
Nodes (3): SignatureSectionProps, MyGmailSignature, FlaggedLink

### Community 60 - "connect.ts"
Cohesion: 0.08
Nodes (33): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+25 more)

### Community 62 - "import.test.ts"
Cohesion: 0.19
Nodes (12): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, normalizeEmail(), buildImportPreview(), clean() (+4 more)

### Community 63 - "TemplateForm"
Cohesion: 0.17
Nodes (17): SaveTemplateResult, duplicateTemplate(), liveCampaignCount(), lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+9 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.33
Nodes (5): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 67 - "convert"
Cohesion: 0.16
Nodes (14): boxValueOk(), cleanHref(), cleanImage(), cleanStyle(), collapse(), convert(), imageCssSize(), imagePx() (+6 more)

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.06
Nodes (79): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS (+71 more)

### Community 70 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 72 - "app/layout.tsx"
Cohesion: 0.08
Nodes (35): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+27 more)

### Community 73 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 74 - "token.ts"
Cohesion: 0.20
Nodes (11): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError (+3 more)

### Community 76 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-7636`, `RFC-8058` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 603 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `withService` to `pacing.ts`, `devDependencies`, `signature-section.tsx`, `campaigns/[id]/page.tsx`, `require.ts`, `buildMime`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `signature.ts`, `route.int.test.ts`, `parse.ts`, `draft.ts`, `mx.ts`, `oauth-store.ts`, `actions.int.test.ts`, `db.ts`, `tick.int.test.ts`, `schedule.int.test.ts`, `tick.ts`, `oauth-callback.int.test.ts`, `react`, `(app)/page.tsx`, `htmlPolicyViolations`, `import/actions.ts`, `cleanSignature`, `connect.ts`, `button.test.tsx`, `import.test.ts`, `TemplateForm`, `result-copy.ts`, `token.ts`, `ref_node_fs`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `withService` to `dependencies`, `devDependencies`, `signature.ts`, `new/page.tsx`, `route.int.test.ts`, `draft.ts`, `oauth-store.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `db.ts`, `tick.int.test.ts`, `schedule.int.test.ts`, `@playwright/test`, `admin.spec.ts`, `tick.ts`, `oauth-callback.int.test.ts`, `TemplateForm`, `import.spec.ts`, `suppression-tools.tsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `next` connect `(app)/page.tsx` to `new/page.tsx`, `pacing.ts`, `campaigns/actions.ts`, `suppression-tools.tsx`, `dependencies`, `devDependencies`, `app/layout.tsx`, `token.ts`, `signature-section.tsx`, `campaigns/[id]/page.tsx`, `require.ts`, `react`, `u/layout.tsx`, `import/actions.ts`, `login/page.tsx`, `Callout`, `signature.ts`, `TemplateForm`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._