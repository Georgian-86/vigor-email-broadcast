# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 259 files · ~158,365 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1728 nodes · 5163 edges · 77 communities (66 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2875937d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- email-preview.tsx
- campaigns/actions.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- app/layout.tsx
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- require.ts
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- vitest
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- tick.ts
- react
- signature.ts
- add-contacts.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- new/page.tsx
- import/actions.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- parse5
- alert-dialog.tsx
- flagLinks
- css-color.ts
- actions.int.test.ts
- campaign.spec.ts
- types.ts
- db.ts
- route.int.test.ts
- senderFor
- mx.ts
- admin.spec.ts
- zip-guard.test.ts
- my-gmail.ts
- cn
- (app)/page.tsx
- convert
- pool-config.ts
- import/actions.ts
- login/page.tsx
- signature-policy.ts
- cleanSignature
- Button
- add-contacts.int.test.ts
- oauth.ts
- recent.ts
- TemplateForm
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- geist
- suppression-tools.tsx
- tickDeps
- app/layout.tsx
- tick.int.test.ts
- token.ts
- import.test.ts
- vitest
- clsx
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `Button` - 66 edges
2. `cn()` - 65 edges
3. `vitest` - 60 edges
4. `withService()` - 57 edges
5. `Callout()` - 51 edges
6. `next` - 51 edges
7. `requireUser()` - 48 edges
8. `UiInventory()` - 47 edges
9. `react` - 47 edges
10. `withUser()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 5: Import — parse, normalise, classify` --references--> `checkMx()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/mx.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `3. Data model (Postgres)` --references--> `addContactsToCampaign()`  [INFERRED]
  docs/02-architecture.md → src/lib/campaign/add-contacts.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (77 total, 11 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.06
Nodes (58): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), parseSchedule(), estimateSchedule() (+50 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.05
Nodes (49): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+41 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (24): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+16 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+24 more)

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

### Community 13 - "app/layout.tsx"
Cohesion: 0.13
Nodes (17): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, SidebarProps (+9 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.06
Nodes (88): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+80 more)

### Community 18 - "require.ts"
Cohesion: 0.05
Nodes (62): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+54 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (22): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+14 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (42): 6. Security, Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 7: Gmail client + MIME builder, TickResult, decodeKey(), dryRunSender(), Env, gmailSenderFor() (+34 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+28 more)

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
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "tick.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Task 4: Engine + tick route + Test connection, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), AUTH_MODES (+29 more)

### Community 27 - "react"
Cohesion: 0.15
Nodes (22): class-variance-authority, lucide-react, next, react, OPTIONS, CHOICES, Draft, LintPanel() (+14 more)

### Community 28 - "signature.ts"
Cohesion: 0.10
Nodes (24): googleapis@^191.0.0, googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), isUuid(), myOauthMailboxes() (+16 more)

### Community 29 - "add-contacts.ts"
Cohesion: 0.20
Nodes (14): ADD_CONTACTS_MAX, AddContactsResult, AddRefusalReason, Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), Refusal, RefusalReason (+6 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (26): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+18 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.08
Nodes (43): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+35 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.16
Nodes (14): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions() (+6 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), InternalStream, MAX_ROWS (+6 more)

### Community 35 - "draft.ts"
Cohesion: 0.16
Nodes (18): AddContactsPage(), metadata, AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact (+10 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "parse5"
Cohesion: 0.14
Nodes (8): parse5@^7.3.0, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-tabs@^1.2.2, engines, node, parse5, @radix-ui/react-alert-dialog, @radix-ui/react-tabs

### Community 38 - "alert-dialog.tsx"
Cohesion: 0.25
Nodes (15): RemoveSuppressionButton(), DisconnectGmailButton(), ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, ReconnectToImport(), SignatureSection() (+7 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.08
Nodes (43): 3. Data model (Postgres), Task 1: Migration 0008 — auth mode, OAuth status, private token table, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), run() (+35 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.10
Nodes (20): BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, AppEvent, Attachment, Campaign (+12 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (15): D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "route.int.test.ts"
Cohesion: 0.21
Nodes (13): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+5 more)

### Community 47 - "mx.ts"
Cohesion: 0.26
Nodes (9): RFC-5321, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver, Timeout (+1 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (12): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+4 more)

### Community 49 - "zip-guard.test.ts"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 50 - "my-gmail.ts"
Cohesion: 0.38
Nodes (6): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, READONLY_SCOPE, FlaggedLink

### Community 51 - "cn"
Cohesion: 0.12
Nodes (21): contactLabel(), TemplatePreview(), TemplatePreviewProps, controlClasses, SelectOption, SelectProps, SHAPES, Switch() (+13 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.25
Nodes (10): NoMailboxCard(), metadata, OverviewPage(), Stat(), StatGroup(), StatProps, GmailNotice, gmailNotice() (+2 more)

### Community 53 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 54 - "pool-config.ts"
Cohesion: 0.40
Nodes (4): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "cleanSignature"
Cohesion: 0.22
Nodes (10): CleanSignature, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), PreviewSignature, CO (+2 more)

### Community 59 - "Button"
Cohesion: 0.17
Nodes (22): AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), ScheduleButton(), ScheduleStep(), next() (+14 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "oauth.ts"
Cohesion: 0.11
Nodes (22): RFC-7636, Review Focus, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError (+14 more)

### Community 62 - "recent.ts"
Cohesion: 0.21
Nodes (9): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+1 more)

### Community 63 - "TemplateForm"
Cohesion: 0.09
Nodes (33): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+25 more)

### Community 64 - "schedule.ts"
Cohesion: 0.15
Nodes (27): Task 11: Templates & campaign builder UI, submit(), addContactsToCampaign(), assertId(), assertRenders(), assertSendableTemplate(), CampaignError, CampaignErrorCode (+19 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.18
Nodes (32): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+24 more)

### Community 72 - "app/layout.tsx"
Cohesion: 0.17
Nodes (17): @radix-ui/react-dialog, QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+9 more)

### Community 73 - "tick.int.test.ts"
Cohesion: 0.09
Nodes (24): Task 10: Engine tick (claim → check → render → send → record), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+16 more)

### Community 74 - "token.ts"
Cohesion: 0.11
Nodes (17): OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage(), metadata (+9 more)

### Community 75 - "import.test.ts"
Cohesion: 0.14
Nodes (17): recentContacts(), classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail() (+9 more)

### Community 76 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-7636`, `RFC-5321`, `RFC-9110` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `inventory.tsx`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `tick.ts`, `react`, `signature.ts`, `draft.ts`, `actions.int.test.ts`, `db.ts`, `route.int.test.ts`, `mx.ts`, `zip-guard.test.ts`, `cn`, `(app)/page.tsx`, `pool-config.ts`, `import/actions.ts`, `cleanSignature`, `add-contacts.int.test.ts`, `oauth.ts`, `recent.ts`, `TemplateForm`, `schedule.ts`, `suppression-tools.tsx`, `tick.int.test.ts`, `token.ts`, `import.test.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-7636` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `admin.spec.ts` to `schedule.ts`, `import.spec.ts`, `draft.ts`, `dependencies`, `devDependencies`, `actions.int.test.ts`, `campaign.spec.ts`, `tick.int.test.ts`, `db.ts`, `vitest`, `add-contacts.int.test.ts`, `route.int.test.ts`, `require.ts`, `pool-config.ts`, `tick.ts`, `signature.ts`, `add-contacts.ts`, `TemplateForm`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05493863237872589 - nodes in this community are weakly interconnected._
- **Why does `next` connect `react` to `pacing.ts`, `campaigns/actions.ts`, `dependencies`, `devDependencies`, `app/layout.tsx`, `inventory.tsx`, `require.ts`, `resolveUser`, `signature.ts`, `new/page.tsx`, `import/actions.ts`, `draft.ts`, `alert-dialog.tsx`, `actions.int.test.ts`, `(app)/page.tsx`, `import/actions.ts`, `login/page.tsx`, `Button`, `TemplateForm`, `suppression-tools.tsx`, `app/layout.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._