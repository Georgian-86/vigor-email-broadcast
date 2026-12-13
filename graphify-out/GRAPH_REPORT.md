# Graph Report - vigor-email-broadcast  (2026-12-12)

## Corpus Check
- 255 files · ~154,463 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1708 nodes · 5076 edges · 86 communities (69 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 98 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `64350404`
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
- PRD — Vigor Outreach (internal cold-email tool)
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
- mailboxes.ts
- react
- signature.ts
- routes.test.ts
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
- actions.int.test.ts
- campaign.spec.ts
- types.ts
- db.ts
- senderFor
- schedule.int.test.ts
- review-step.tsx
- admin.spec.ts
- tick.ts
- TemplateForm
- template-editor.tsx
- (app)/page.tsx
- htmlPolicyViolations
- db/server.ts
- import/actions.ts
- login/page.tsx
- signature-policy.ts
- cleanSignature
- Button
- add-contacts.int.test.ts
- client.test.ts
- preview.ts
- TemplateForm
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- import.spec.ts
- list.int.test.ts
- suppression-tools.tsx
- InternalStream
- dryRunSender
- actions.int.test.ts
- app/layout.tsx
- withService
- token.ts
- import.test.ts
- vitest
- template/queries.ts
- dailyCap
- deps
- clsx
- @radix-ui/react-tooltip
- prepare
- u/layout.tsx
- @supabase/supabase-js@^2.120.0
- date-fns@^4.4.0

## God Nodes (most connected - your core abstractions)
1. `Button` - 66 edges
2. `cn()` - 65 edges
3. `vitest` - 59 edges
4. `withService()` - 57 edges
5. `next` - 51 edges
6. `Callout()` - 49 edges
7. `requireUser()` - 48 edges
8. `UiInventory()` - 47 edges
9. `react` - 47 edges
10. `withUser()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (86 total, 17 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (22): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+14 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.12
Nodes (28): Global Constraints, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml(), sentHtml() (+20 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.17
Nodes (29): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+21 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29, papaparse@^5.7.1, pg@^8.23.1 (+14 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/pg@^8.23.1 (+16 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (24): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+16 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.05
Nodes (111): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+103 more)

### Community 18 - "connect.ts"
Cohesion: 0.07
Nodes (41): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+33 more)

### Community 19 - "require.ts"
Cohesion: 0.05
Nodes (47): geist@^1.9.2, @supabase/ssr@^0.12.7, geist, @supabase/ssr, AppLayout(), GET(), POST(), metadata (+39 more)

### Community 20 - "client.ts"
Cohesion: 0.12
Nodes (25): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 7: Gmail client + MIME builder, decodeKey(), Env, GmailAuthError, gmailSenderFor(), client(), NotAllowedMailbox (+17 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (47): RFC-5321, Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init (+39 more)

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

### Community 26 - "mailboxes.ts"
Cohesion: 0.10
Nodes (25): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+17 more)

### Community 27 - "react"
Cohesion: 0.13
Nodes (22): class-variance-authority, lucide-react, react, Draft, LintPanel(), PreviewContact, ButtonProps, CalloutProps (+14 more)

### Community 28 - "signature.ts"
Cohesion: 0.14
Nodes (14): googleapis@^191.0.0, googleapis, refresh(), NO_RETRY, signatureResultCopy(), Env, fetchSendAsSignature(), importSignatureAtConnect() (+6 more)

### Community 29 - "routes.test.ts"
Cohesion: 0.11
Nodes (20): dynamic, POST(), runtime, refreshSignatureAction(), setSignatureEnabledAction(), toggle(), currentUser(), ForbiddenError (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (26): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+18 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.11
Nodes (27): AddContactsPage(), metadata, contactLabel(), TemplatePreviewProps, ELIGIBLE_LIMIT, eligibleRows(), listAddableContacts(), listEligibleContacts() (+19 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.12
Nodes (20): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+12 more)

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (14): jszip@^3.10.2, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

### Community 35 - "draft.ts"
Cohesion: 0.29
Nodes (7): AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, parseSchedule(), ScheduleInput, setCampaignSchedule()

### Community 36 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 37 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-slot@^1.5.1, tailwind-merge@^3.7.3, zod@^4.6.7, @types/papaparse@^5.5.2, engines, node, name (+7 more)

### Community 38 - "alert-dialog.tsx"
Cohesion: 0.32
Nodes (10): RemoveSuppressionButton(), remove(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants (+2 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "actions.int.test.ts"
Cohesion: 0.12
Nodes (32): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, submit(), run(), addSuppressionAction(), Fail (+24 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.10
Nodes (23): Task 1: Migration 0008 — auth mode, OAuth status, private token table, SignatureSectionProps, AddMailboxInput, MailboxRow, AppEvent, Attachment, CampaignContact, CampaignContactStatus (+15 more)

### Community 44 - "db.ts"
Cohesion: 0.09
Nodes (23): D, ALL_DAYS, Call, ENV, msg(), seed(), send(), assertTestDatabaseUrl() (+15 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.11
Nodes (14): TickDeps, inCampaign(), q(), TPL, ALL_DAYS, draft(), ENV, fakeSender() (+6 more)

### Community 47 - "review-step.tsx"
Cohesion: 0.25
Nodes (13): capNote(), ReviewStep(), Row(), DAY, DAY_NAMES, dayList(), formatLocalDay(), hhmm() (+5 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (12): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+4 more)

### Community 49 - "tick.ts"
Cohesion: 0.09
Nodes (25): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, ClaimedRow, classifySendError(), Config, DEFAULT_DEADLINE_MS (+17 more)

### Community 50 - "TemplateForm"
Cohesion: 0.20
Nodes (7): htmlToText(), kb(), TemplateForm(), onFile(), TemplatePreview(), TemplateEditor, lintTemplate()

### Community 51 - "template-editor.tsx"
Cohesion: 0.31
Nodes (5): MARK, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 52 - "(app)/page.tsx"
Cohesion: 0.16
Nodes (16): ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, NoMailboxCard(), metadata, OverviewPage(), ReconnectToImport() (+8 more)

### Community 53 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 54 - "db/server.ts"
Cohesion: 0.13
Nodes (15): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction(), cookieFor(), deps() (+7 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (41): boxOffset(), boxValues(), cleanHref(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle() (+33 more)

### Community 58 - "cleanSignature"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), CO (+2 more)

### Community 59 - "Button"
Cohesion: 0.14
Nodes (33): next, RecentView, AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), OPTIONS (+25 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "client.test.ts"
Cohesion: 0.12
Nodes (17): GmailConfigError, encryptToken(), Env, loadKey(), TokenDecryptError, allowed, draftsCreate, gmailFactory (+9 more)

### Community 62 - "preview.ts"
Cohesion: 0.16
Nodes (12): RECENT_CONTACT_DAYS, RECENT_LOOKUP_MAX, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentMessage, buildImportPreview(), clean(), ContactRow (+4 more)

### Community 63 - "TemplateForm"
Cohesion: 0.14
Nodes (21): duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), duplicateTemplate(), liveCampaignCount(), lockedCopy() (+13 more)

### Community 64 - "schedule.ts"
Cohesion: 0.19
Nodes (22): Task 11: Templates & campaign builder UI, auditWith(), ADD_CONTACTS_MAX, addContactsToCampaign(), AddRefusalReason, Candidate, assertId(), assertRenders() (+14 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.28
Nodes (22): testMailboxAction(), AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), run(), AddSuppressionDialog() (+14 more)

### Community 72 - "app/layout.tsx"
Cohesion: 0.19
Nodes (15): @radix-ui/react-dialog, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+7 more)

### Community 73 - "withService"
Cohesion: 0.11
Nodes (22): authorised(), digest(), dynamic, json(), maxDuration, POST(), runtime, listMailboxes() (+14 more)

### Community 74 - "token.ts"
Cohesion: 0.08
Nodes (28): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+20 more)

### Community 75 - "import.test.ts"
Cohesion: 0.19
Nodes (11): Task 6: Contacts import flow + suppression check (UI + server action), classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail() (+3 more)

### Community 76 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 77 - "template/queries.ts"
Cohesion: 0.21
Nodes (14): metadata, TemplatePage(), Template, mailboxDomain(), getTemplate(), mailboxSignature(), PreviewContact, previewContacts() (+6 more)

### Community 78 - "dailyCap"
Cohesion: 0.23
Nodes (10): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active (+2 more)

### Community 82 - "prepare"
Cohesion: 0.40
Nodes (6): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-5322`, `RFC-5322`, `RFC-5321`, `RFC-7636`, `RFC-9110` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 628 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `inventory.tsx`, `connect.ts`, `require.ts`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `mailboxes.ts`, `react`, `signature.ts`, `routes.test.ts`, `parse.ts`, `package.json`, `db.ts`, `schedule.int.test.ts`, `template-editor.tsx`, `(app)/page.tsx`, `htmlPolicyViolations`, `db/server.ts`, `import/actions.ts`, `cleanSignature`, `add-contacts.int.test.ts`, `client.test.ts`, `preview.ts`, `TemplateForm`, `list.int.test.ts`, `actions.int.test.ts`, `withService`, `token.ts`, `import.test.ts`, `dailyCap`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-5322`, `RFC-5321` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `campaigns/actions.ts`, `dependencies`, `inventory.tsx`, `connect.ts`, `require.ts`, `react`, `routes.test.ts`, `new/page.tsx`, `import/actions.ts`, `package.json`, `actions.int.test.ts`, `review-step.tsx`, `(app)/page.tsx`, `import/actions.ts`, `login/page.tsx`, `TemplateForm`, `suppression-tools.tsx`, `app/layout.tsx`, `token.ts`, `template/queries.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11746031746031746 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `admin.spec.ts` to `schedule.ts`, `import.spec.ts`, `draft.ts`, `dependencies`, `package.json`, `list.int.test.ts`, `actions.int.test.ts`, `actions.int.test.ts`, `campaign.spec.ts`, `withService`, `db.ts`, `vitest`, `add-contacts.int.test.ts`, `schedule.int.test.ts`, `tick.ts`, `db/server.ts`, `signature.ts`, `TemplateForm`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._