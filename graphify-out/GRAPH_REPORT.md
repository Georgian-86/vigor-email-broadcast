# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 259 files · ~159,614 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1730 nodes · 5171 edges · 79 communities (67 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6eae012f`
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
- package.json
- alert-dialog.tsx
- flagLinks
- css-color.ts
- types.ts
- campaign.spec.ts
- mailboxes.ts
- db.ts
- oauth-callback.int.test.ts
- schedule.int.test.ts
- PRD — Vigor Outreach (internal cold-email tool)
- admin.spec.ts
- import.test.ts
- tick/route.ts
- inventory.tsx
- (app)/page.tsx
- convert
- db/server.ts
- import/actions.ts
- cleanStyle
- signature-policy.ts
- cleanSignature
- Button
- add-contacts.int.test.ts
- oauth.ts
- recent.ts
- TemplateForm
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- pg
- geist
- suppression-tools.tsx
- result-copy.ts
- ui/page.tsx
- date-fns@^4.4.0
- @radix-ui/react-slot
- tick.int.test.ts
- token.ts
- preview.ts
- vitest
- react-dom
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
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `3. Data model (Postgres)` --references--> `classifyCandidates()`  [INFERRED]
  docs/02-architecture.md → src/lib/campaign/candidates.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (79 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.06
Nodes (56): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), estimateSchedule(), pad() (+48 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.08
Nodes (41): Global Constraints, setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), SignatureSectionProps, EmailPreview() (+33 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (23): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+15 more)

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

### Community 13 - "app/layout.tsx"
Cohesion: 0.08
Nodes (31): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+23 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.12
Nodes (48): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+40 more)

### Community 18 - "require.ts"
Cohesion: 0.08
Nodes (39): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+31 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (28): 6. Security, Task 7: Gmail client + MIME builder, decodeKey(), dryRunSender(), Env, gmailSenderFor(), client(), GmailSendError (+20 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (48): RFC-5321, Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+40 more)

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
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "tick.ts"
Cohesion: 0.08
Nodes (34): TestMailboxDeps, audit(), auditWith(), AbortReason, assertTickConfig(), ClaimedRow, classifySendError(), Config (+26 more)

### Community 27 - "react"
Cohesion: 0.11
Nodes (30): class-variance-authority, lucide-react, react, CHOICES, FIELDS, Stage, Upload, Draft (+22 more)

### Community 28 - "signature.ts"
Cohesion: 0.10
Nodes (30): googleapis, refreshSignatureAction(), AuthUser, devUser(), endsWithDomain(), Env, ForbiddenError, resolveUser() (+22 more)

### Community 29 - "add-contacts.ts"
Cohesion: 0.24
Nodes (12): AddContactsResult, AddRefusalReason, Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+4 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (26): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+18 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.08
Nodes (43): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+35 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.15
Nodes (18): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+10 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), InternalStream, MAX_ROWS (+6 more)

### Community 35 - "draft.ts"
Cohesion: 0.14
Nodes (21): AddContactsPage(), metadata, AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact (+13 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

### Community 38 - "alert-dialog.tsx"
Cohesion: 0.36
Nodes (10): RemoveSuppressionButton(), remove(), CampaignControls(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps (+2 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "types.ts"
Cohesion: 0.07
Nodes (44): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), onFile() (+36 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "mailboxes.ts"
Cohesion: 0.08
Nodes (37): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+29 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (19): ENV, D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+11 more)

### Community 45 - "oauth-callback.int.test.ts"
Cohesion: 0.11
Nodes (25): GmailConfigError, oauthSenderFor(), gmailFor(), revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection() (+17 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.15
Nodes (11): submit(), ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q() (+3 more)

### Community 47 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (23): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+15 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "import.test.ts"
Cohesion: 0.14
Nodes (10): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass (+2 more)

### Community 50 - "tick/route.ts"
Cohesion: 0.22
Nodes (12): Tick (every 5 s since 0010; idle ticks exit after one cheap query), authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime (+4 more)

### Community 51 - "inventory.tsx"
Cohesion: 0.10
Nodes (30): day, name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Row(), ROWS (+22 more)

### Community 52 - "(app)/page.tsx"
Cohesion: 0.23
Nodes (10): ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, NoMailboxCard(), metadata, OverviewPage(), Stat() (+2 more)

### Community 53 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 54 - "db/server.ts"
Cohesion: 0.18
Nodes (10): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+2 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "cleanStyle"
Cohesion: 0.20
Nodes (10): boxOffset(), boxValues(), cleanImageStyle(), cleanStyle(), declarations(), imageCssSize(), imagePx(), opaqueBackground() (+2 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (25): cleanImageSrc(), CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS, googleImage(), IMG_STYLE_PROPS (+17 more)

### Community 58 - "cleanSignature"
Cohesion: 0.24
Nodes (9): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), PreviewSignature, CO, ok() (+1 more)

### Community 59 - "Button"
Cohesion: 0.15
Nodes (28): next, AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), OPTIONS, ScheduleButton() (+20 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "oauth.ts"
Cohesion: 0.13
Nodes (15): RFC-7636, GmailAuthError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+7 more)

### Community 62 - "recent.ts"
Cohesion: 0.17
Nodes (11): PREVIEW_UNAVAILABLE, when, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage (+3 more)

### Community 63 - "TemplateForm"
Cohesion: 0.07
Nodes (39): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+31 more)

### Community 64 - "schedule.ts"
Cohesion: 0.21
Nodes (20): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, addContactsToCampaign(), ackCovers(), assertId(), assertRenders(), CampaignError, CampaignErrorCode (+12 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "pg"
Cohesion: 0.09
Nodes (14): pool, pool, FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle() (+6 more)

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.23
Nodes (29): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+21 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 73 - "tick.int.test.ts"
Cohesion: 0.14
Nodes (9): TickDeps, ALL_DAYS, Call, deps(), ENV, fakeSender(), senderFor(), msg() (+1 more)

### Community 74 - "token.ts"
Cohesion: 0.09
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

### Community 75 - "preview.ts"
Cohesion: 0.17
Nodes (12): RECENT_CONTACT_DAYS, buildImportPreview(), clean(), ColumnMapping, ContactRow, ImportPreview, NewRow, PreviewOptions (+4 more)

### Community 76 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-9110`, `RFC-8058`, `RFC-5321` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `react`, `signature.ts`, `draft.ts`, `package.json`, `mailboxes.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `import.test.ts`, `(app)/page.tsx`, `db/server.ts`, `import/actions.ts`, `cleanSignature`, `add-contacts.int.test.ts`, `oauth.ts`, `recent.ts`, `TemplateForm`, `result-copy.ts`, `ui/page.tsx`, `tick.int.test.ts`, `token.ts`, `preview.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-9110` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06153846153846154 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `schedule.ts`, `draft.ts`, `dependencies`, `package.json`, `types.ts`, `campaign.spec.ts`, `tick.int.test.ts`, `db.ts`, `oauth-callback.int.test.ts`, `add-contacts.int.test.ts`, `schedule.int.test.ts`, `admin.spec.ts`, `vitest`, `db/server.ts`, `tick.ts`, `signature.ts`, `add-contacts.ts`, `TemplateForm`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07910014513788098 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `email-preview.tsx`, `campaigns/actions.ts`, `dependencies`, `app/layout.tsx`, `inventory.tsx`, `require.ts`, `resolveUser`, `react`, `signature.ts`, `new/page.tsx`, `import/actions.ts`, `draft.ts`, `package.json`, `alert-dialog.tsx`, `types.ts`, `mailboxes.ts`, `(app)/page.tsx`, `import/actions.ts`, `TemplateForm`, `suppression-tools.tsx`, `ui/page.tsx`, `token.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._