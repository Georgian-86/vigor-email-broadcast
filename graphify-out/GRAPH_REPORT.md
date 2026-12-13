# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 284 files · ~184,165 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1994 nodes · 5850 edges · 100 communities (87 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 122 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2b9f986f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- PRD — Vigor Outreach (internal cold-email tool)
- recent.ts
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
- table.tsx
- postcss.config.mjs
- require.ts
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- gc/route.ts
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- Sender
- react
- signature.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- store.ts
- preview.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- (app)/page.tsx
- sniff.test.ts
- flagLinks
- css-color.ts
- types.ts
- campaign.spec.ts
- types.ts
- db.ts
- oauth-callback.int.test.ts
- schedule.int.test.ts
- mailboxes.ts
- admin.spec.ts
- Button
- db/server.ts
- inventory.tsx
- attachments-section.tsx
- requireUser
- cn
- import/actions.ts
- route.int.test.ts
- signature-policy.ts
- mime.ts
- Callout
- add-contacts.int.test.ts
- oauth.ts
- gc.int.test.ts
- templates/actions.ts
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- pg
- senderFor
- inventory.tsx
- result-copy.ts
- auditWith
- import/actions.ts
- mailboxes/page.tsx
- tick.int.test.ts
- token.ts
- withService
- vitest
- campaigns/actions.ts
- cache.ts
- client.test.ts
- template-form.tsx
- supabase-store.test.ts
- assertPath
- new/page.tsx
- Review Focus
- template/queries.ts
- mx.ts
- attachments.spec.ts
- import.spec.ts
- package.json
- add-contacts.ts
- htmlPolicyViolations
- attachments.int.test.ts
- toast.tsx
- senderFor
- InternalStream
- @radix-ui/react-dialog
- @radix-ui/react-toast
- @types/node@^22.20.7
- @types/react@^19

## God Nodes (most connected - your core abstractions)
1. `vitest` - 69 edges
2. `Button` - 68 edges
3. `cn()` - 67 edges
4. `withService()` - 62 edges
5. `Callout()` - 53 edges
6. `next` - 52 edges
7. `requireUser()` - 51 edges
8. `withUser()` - 50 edges
9. `react` - 48 edges
10. `UiInventory()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (100 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.06
Nodes (53): Task 5.5: Design system tokens, UI primitives, app shell, date-fns-tz, capNote(), ReviewStep(), Row(), estimateSchedule(), pad(), ScheduleEstimate (+45 more)

### Community 1 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (24): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+16 more)

### Community 2 - "recent.ts"
Cohesion: 0.16
Nodes (14): 3. Data model (Postgres), recentContactsAction(), RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, recentContacts() (+6 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29, pg@^8.23.1 (+14 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+14 more)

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
Nodes (32): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+24 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "table.tsx"
Cohesion: 0.25
Nodes (18): SuppressionsPage(), Loading(), Unresolved(), Rows(), Loading(), Checkbox(), ContactPicker(), daysAgo() (+10 more)

### Community 18 - "require.ts"
Cohesion: 0.07
Nodes (37): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+29 more)

### Community 19 - "resolveUser"
Cohesion: 0.10
Nodes (27): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+19 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (22): Task 7: Gmail client + MIME builder, DraftData, draftIds(), Env, gmailSenderFor(), client(), mediaDraftParams(), mediaSendParams() (+14 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+28 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "gc/route.ts"
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "Sender"
Cohesion: 0.36
Nodes (4): TestMailboxDeps, deliver(), SendJob, Sender

### Community 27 - "react"
Cohesion: 0.15
Nodes (16): react, AUTH_OPTIONS, STATUS_OPTIONS, CHOICES, StartForm(), Field(), FieldProps, controlClasses (+8 more)

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (23): googleapis@^191.0.0, googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), ForbiddenError, NO_RETRY (+15 more)

### Community 29 - "upload.ts"
Cohesion: 0.12
Nodes (23): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+15 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "store.ts"
Cohesion: 0.16
Nodes (14): dynamic, PUT(), runtime, ATTACHMENT_LIMITS, Env, isNotFound(), isPendingPath(), isPendingPathFor() (+6 more)

### Community 33 - "preview.ts"
Cohesion: 0.14
Nodes (13): GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, clean(), ContactRow, InvalidReason, NewRow (+5 more)

### Community 34 - "parse.ts"
Cohesion: 0.12
Nodes (21): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString() (+13 more)

### Community 35 - "draft.ts"
Cohesion: 0.15
Nodes (26): LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, eligibleRows() (+18 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "(app)/page.tsx"
Cohesion: 0.18
Nodes (19): react-dom, ReconnectToImport(), SignatureSection(), EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+11 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.08
Nodes (27): sanitiseFilename(), ATTACHMENT_ACCEPT, ATTACHMENT_TYPES, ATTACHMENT_WARNING, AttachmentMime, DOCX_MIME, LimitCheck, LimitCode (+19 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "types.ts"
Cohesion: 0.16
Nodes (21): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), submit(), SuppressionRow, addSuppression() (+13 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.13
Nodes (16): SignatureSectionProps, AppEvent, Attachment, CampaignContact, CampaignContactStatus, CampaignStep, Contact, ContactStatus (+8 more)

### Community 44 - "db.ts"
Cohesion: 0.11
Nodes (15): D, ENV, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "oauth-callback.int.test.ts"
Cohesion: 0.16
Nodes (17): POST(), revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken() (+9 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.16
Nodes (17): Task 11: Templates & campaign builder UI, submit(), assertId(), CampaignError, cancelCampaign(), lockCampaign(), pauseCampaign(), resumeCampaign() (+9 more)

### Community 47 - "mailboxes.ts"
Cohesion: 0.10
Nodes (28): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), run(), run(), uploadSuppressionsAction() (+20 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "Button"
Cohesion: 0.15
Nodes (25): lucide-react, KIND_OPTIONS, REASON_OPTIONS, RemoveSuppressionButton(), remove(), DisconnectGmailButton(), AppError(), ConnectForm() (+17 more)

### Community 50 - "db/server.ts"
Cohesion: 0.08
Nodes (20): pool, pool, pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS (+12 more)

### Community 51 - "inventory.tsx"
Cohesion: 0.11
Nodes (25): CampaignPage(), metadata, STATUS_ORDER, CampaignsPage(), metadata, QuotaCard(), BadgeTone, FILL (+17 more)

### Community 52 - "attachments-section.tsx"
Cohesion: 0.44
Nodes (8): AttachmentsSection(), onFile(), putFile(), checkAttachmentLimits(), formatMB(), formatSize(), mimeForFilename(), signedUploadRequest()

### Community 53 - "requireUser"
Cohesion: 0.13
Nodes (24): AddContactsPage(), metadata, parseUpload(), ImportFlow(), onFile(), readFile(), ImportContactsPage(), maxDuration (+16 more)

### Community 54 - "cn"
Cohesion: 0.15
Nodes (21): FIELDS, Stage, Upload, day, name(), PreviewTabs(), Dropzone(), MARK (+13 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 56 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 57 - "signature-policy.ts"
Cohesion: 0.06
Nodes (44): boxOffset(), boxValues(), cleanHref(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle() (+36 more)

### Community 58 - "mime.ts"
Cohesion: 0.16
Nodes (20): nodemailer@^10.6.3, nodemailer, isAttachmentMime(), assertAttachments(), assertHttps(), assertNoLineBreak(), buildMime(), buildMimeMessage() (+12 more)

### Community 59 - "Callout"
Cohesion: 0.16
Nodes (21): TestMailboxButton(), saveContactsAction(), AddContactsForm(), ContactsStep(), next(), ScheduleButton(), WizardFooter(), LoginButton() (+13 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "oauth.ts"
Cohesion: 0.13
Nodes (15): RFC-7636, decodeKey(), GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env (+7 more)

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "templates/actions.ts"
Cohesion: 0.12
Nodes (25): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, remove(), storeFromEnv() (+17 more)

### Community 64 - "schedule.ts"
Cohesion: 0.13
Nodes (21): AttachmentSummary, CampaignListRow, CampaignView, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption (+13 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "pg"
Cohesion: 0.10
Nodes (10): OUT, THEMES, token, RFC-8058, VIEWPORTS, OUT, THEMES, VIEWPORTS (+2 more)

### Community 68 - "inventory.tsx"
Cohesion: 0.20
Nodes (24): AddMailboxDialog(), ChangeAuthModeButton(), AddSuppressionDialog(), UploadSuppressionsDialog(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel() (+16 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 70 - "auditWith"
Cohesion: 0.16
Nodes (16): Rulings, Task 4: Engine + tick route + Test connection, auditWith(), classifySendError(), nextUtcMidnight(), parkForReconnect(), prepare(), cancel() (+8 more)

### Community 71 - "import/actions.ts"
Cohesion: 0.14
Nodes (19): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+11 more)

### Community 72 - "mailboxes/page.tsx"
Cohesion: 0.19
Nodes (15): MailboxesPage(), metadata, STATUS, metadata, REASON, Badge(), BadgeProps, badgeVariants (+7 more)

### Community 73 - "tick.int.test.ts"
Cohesion: 0.06
Nodes (40): Task 10: Engine tick (claim → check → render → send → record), AbortReason, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, AttachmentFetcher, ClaimedRow, Config (+32 more)

### Community 74 - "token.ts"
Cohesion: 0.14
Nodes (18): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+10 more)

### Community 75 - "withService"
Cohesion: 0.16
Nodes (14): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Global Constraints, dynamic, json(), maxDuration, POST(), runtime, audit() (+6 more)

### Community 76 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.24
Nodes (16): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+8 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 80 - "template-form.tsx"
Cohesion: 0.16
Nodes (19): saveTemplateStepAction(), TemplateStep(), next(), duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb() (+11 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "new/page.tsx"
Cohesion: 0.12
Nodes (23): next, saveModeAction(), saveScheduleAction(), ModeStep(), next(), OPTIONS, LATER_DEFAULTS, metadata (+15 more)

### Community 84 - "Review Focus"
Cohesion: 0.13
Nodes (18): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+10 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.15
Nodes (20): metadata, TemplatePage(), Template, myOauthMailboxes(), CleanSignature, cleanSignature(), mailboxDomain(), SIGNATURE_MAX_BYTES (+12 more)

### Community 86 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "package.json"
Cohesion: 0.14
Nodes (13): clsx@^2.1.1, papaparse@^5.7.1, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-slot@^1.5.1, engines, node, name, private (+5 more)

### Community 90 - "add-contacts.ts"
Cohesion: 0.17
Nodes (19): addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+11 more)

### Community 91 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 93 - "toast.tsx"
Cohesion: 0.24
Nodes (9): class-variance-authority, ToastContext, Toaster(), ToastInput, ToastItem, toastPanel, ToastTone, ToastView() (+1 more)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 719 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `recent.ts`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `react`, `signature.ts`, `upload.ts`, `preview.ts`, `parse.ts`, `draft.ts`, `(app)/page.tsx`, `sniff.test.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `mailboxes.ts`, `Button`, `db/server.ts`, `attachments-section.tsx`, `import/actions.ts`, `route.int.test.ts`, `mime.ts`, `add-contacts.int.test.ts`, `oauth.ts`, `gc.int.test.ts`, `templates/actions.ts`, `inventory.tsx`, `result-copy.ts`, `tick.int.test.ts`, `token.ts`, `cache.ts`, `client.test.ts`, `supabase-store.test.ts`, `template/queries.ts`, `mx.ts`, `package.json`, `htmlPolicyViolations`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06144393241167435 - nodes in this community are weakly interconnected._
- **Why does `next` connect `new/page.tsx` to `pacing.ts`, `dependencies`, `app/layout.tsx`, `require.ts`, `resolveUser`, `react`, `signature.ts`, `(app)/page.tsx`, `types.ts`, `mailboxes.ts`, `Button`, `inventory.tsx`, `attachments-section.tsx`, `requireUser`, `cn`, `import/actions.ts`, `Callout`, `templates/actions.ts`, `inventory.tsx`, `import/actions.ts`, `mailboxes/page.tsx`, `token.ts`, `campaigns/actions.ts`, `template-form.tsx`, `template/queries.ts`, `package.json`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `PRD — Vigor Outreach (internal cold-email tool)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `dependencies`, `signature.ts`, `upload.ts`, `draft.ts`, `types.ts`, `campaign.spec.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `mailboxes.ts`, `admin.spec.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`, `gc.int.test.ts`, `templates/actions.ts`, `schedule.ts`, `tick.int.test.ts`, `withService`, `vitest`, `attachments.spec.ts`, `import.spec.ts`, `package.json`, `add-contacts.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._