# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 308 files · ~214,510 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2164 nodes · 6511 edges · 107 communities (92 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 140 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `07d724a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- review-step.tsx
- campaigns/actions.ts
- Vigor Outreach
- package.json
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- app/layout.tsx
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- auditWith
- require.ts
- client.ts
- render.ts
- mailboxes.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- oauth.ts
- campaigns/actions.ts
- highlight.ts
- token-crypto.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- route.int.test.ts
- import/actions.ts
- parse.ts
- draft.ts
- Button
- client.test.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- preview-tabs.tsx
- db.ts
- types.ts
- schedule.ts
- suppressions.ts
- admin.spec.ts
- followup-progress.ts
- copy.ts
- followup-checks.int.test.ts
- templates/actions.ts
- my-gmail.ts
- followups-section.tsx
- mx.ts
- AuthUser
- signature-policy.ts
- UiInventory
- mime.ts
- add-contacts.int.test.ts
- signature.ts
- tick.ts
- template-form.tsx
- ref_node_path
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- store.ts
- require.ts
- prepare
- htmlPolicyViolations
- import-flow.tsx
- attachments.int.test.ts
- senderFor
- followups.ts
- withService
- db/followups.int.test.ts
- new/page.tsx
- cache.ts
- schedule.int.test.ts
- tick/route.ts
- supabase-store.test.ts
- assertPath
- Button
- GmailAuthError
- dailyCap
- Sender
- attachments.spec.ts
- import.spec.ts
- result-copy.ts
- reply-check.test.ts
- db/server.ts
- clsx
- convert
- senderFor
- InternalStream
- u/layout.tsx
- geist
- make-fixtures.ts
- date-fns@^4.4.0
- @radix-ui/react-slot
- middleware.ts
- ist.ts
- route.int.test.ts
- toHtml
- @radix-ui/react-alert-dialog
- @supabase/supabase-js

## God Nodes (most connected - your core abstractions)
1. `vitest` - 81 edges
2. `Button` - 72 edges
3. `cn()` - 69 edges
4. `withService()` - 65 edges
5. `withUser()` - 55 edges
6. `Callout()` - 55 edges
7. `next` - 54 edges
8. `requireUser()` - 52 edges
9. `react` - 51 edges
10. `auditWith()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (107 total, 15 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.15
Nodes (21): Task 9: Pacing — caps, warm-up, windows, gaps, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S, DOMAIN_DAILY_CAP_DEFAULT (+13 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.15
Nodes (21): capNote(), ReviewStep(), Row(), FollowupAccessNotice(), AttachmentList(), followupSummary(), DAY, DAY_NAMES (+13 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.21
Nodes (9): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+1 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1 (+22 more)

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
Nodes (23): @radix-ui/react-dialog, QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+15 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.11
Nodes (52): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+44 more)

### Community 18 - "auditWith"
Cohesion: 0.18
Nodes (20): 3. Data model (Postgres), auditWith(), ADD_CONTACTS_MAX, AddContactsResult, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate (+12 more)

### Community 19 - "require.ts"
Cohesion: 0.21
Nodes (13): GET(), POST(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, devUser(), endsWithDomain() (+5 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (31): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env (+23 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

### Community 22 - "mailboxes.ts"
Cohesion: 0.12
Nodes (22): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+14 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.09
Nodes (22): ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS, SEND_ATTACHMENT_TIMEOUT_MS (+14 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.09
Nodes (27): RFC-7636, decodeKey(), GmailConfigError, CallbackParams, ConnectCookie, ConnectDeps, ConnectError, defaultDeps() (+19 more)

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.19
Nodes (25): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+17 more)

### Community 27 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 28 - "token-crypto.ts"
Cohesion: 0.33
Nodes (6): decryptToken(), encryptToken(), Env, loadKey(), TokenDecryptError, env

### Community 29 - "upload.ts"
Cohesion: 0.23
Nodes (17): newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY, createAttachmentUpload() (+9 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.08
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.13
Nodes (19): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+11 more)

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (14): jszip@^3.10.2, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

### Community 35 - "draft.ts"
Cohesion: 0.22
Nodes (13): LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, eligibleRows(), isId() (+5 more)

### Community 36 - "Button"
Cohesion: 0.13
Nodes (23): RemoveSuppressionButton(), DisconnectGmailButton(), MyGmailCard(), NoMailboxCard(), metadata, OverviewPage(), ReconnectToImport(), SignatureSection() (+15 more)

### Community 37 - "client.test.ts"
Cohesion: 0.06
Nodes (31): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+23 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (20): AttachmentMime, centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF (+12 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.12
Nodes (19): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+11 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "preview-tabs.tsx"
Cohesion: 0.15
Nodes (19): name(), PreviewTabs(), contactLabel(), TemplatePreview(), Badge(), BadgeProps, BadgeTone, badgeVariants (+11 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (22): vitest, D, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+14 more)

### Community 45 - "types.ts"
Cohesion: 0.17
Nodes (11): AppEvent, Attachment, Campaign, CampaignContact, CampaignStep, Contact, ContactStatus, Mailbox (+3 more)

### Community 46 - "schedule.ts"
Cohesion: 0.16
Nodes (24): Task 11: Templates & campaign builder UI, ReviewCheck, reviewCheck(), assertFollowupsRender(), assertId(), assertRenders(), assertSendableFollowup(), assertSendableTemplate() (+16 more)

### Community 47 - "suppressions.ts"
Cohesion: 0.15
Nodes (23): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+15 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (12): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+4 more)

### Community 49 - "followup-progress.ts"
Cohesion: 0.17
Nodes (12): followupProgress(), Progress, ProgressInput, ProgressMessage, stopped(), WAITING, followupStopReason(), messageNote() (+4 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "followup-checks.int.test.ts"
Cohesion: 0.17
Nodes (17): createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), setFollowupSteps(), inCampaign(), q(), TPL, draft() (+9 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "my-gmail.ts"
Cohesion: 0.18
Nodes (15): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), READONLY_SCOPE, CleanSignature, cleanSignature() (+7 more)

### Community 54 - "followups-section.tsx"
Cohesion: 0.09
Nodes (31): FollowupsPanel(), save(), metadata, RootLayout(), viewport, FollowupsSection(), toggle(), Toaster() (+23 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "UiInventory"
Cohesion: 0.12
Nodes (41): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+33 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (56): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+48 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.09
Nodes (25): googleapis@^191.0.0, googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid() (+17 more)

### Community 62 - "tick.ts"
Cohesion: 0.10
Nodes (22): MailboxPacingInput, AbortReason, AttachmentFetcher, ChainRow, ClaimedRow, Config, Env, MailboxRow (+14 more)

### Community 63 - "template-form.tsx"
Cohesion: 0.13
Nodes (22): AttachmentActionResult, saveTemplateAction(), SaveTemplateResult, save(), TemplateAttachment, duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY (+14 more)

### Community 64 - "ref_node_path"
Cohesion: 0.07
Nodes (20): OUT, THEMES, VIEWPORTS, blob(), q(), sha(), contrast(), css (+12 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.11
Nodes (8): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seed(), seeded, SHA, TEMPLATE_NAMES

### Community 67 - "store.ts"
Cohesion: 0.08
Nodes (25): dynamic, PUT(), runtime, dynamic, json(), maxDuration, POST(), runtime (+17 more)

### Community 68 - "require.ts"
Cohesion: 0.09
Nodes (30): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+22 more)

### Community 69 - "prepare"
Cohesion: 0.16
Nodes (12): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Rulings, classifySendError(), nextUtcMidnight(), prepare(), cancel(), defer(), fail() (+4 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "import-flow.tsx"
Cohesion: 0.22
Nodes (9): FIELDS, Stage, Upload, DropzoneState, MARK, STATE_TEXT, Step, Stepper() (+1 more)

### Community 72 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 74 - "followups.ts"
Cohesion: 0.24
Nodes (14): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+6 more)

### Community 75 - "withService"
Cohesion: 0.18
Nodes (13): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, deleteProfile() (+5 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "new/page.tsx"
Cohesion: 0.08
Nodes (46): AddContactsPage(), metadata, LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL (+38 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.27
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 80 - "tick/route.ts"
Cohesion: 0.20
Nodes (14): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest(), assertTickConfig() (+6 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.17
Nodes (10): signedUploadRequest(), BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen (+2 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.08
Nodes (55): class-variance-authority, lucide-react, next, react, AddContactsForm(), ContactsStep(), next(), ModeStep() (+47 more)

### Community 84 - "GmailAuthError"
Cohesion: 0.26
Nodes (9): GmailAuthError, oauthSenderFor(), gmailFor(), sendErrorOf(), refreshAccessToken(), tokenAad(), ENV, KEY (+1 more)

### Community 85 - "dailyCap"
Cohesion: 0.19
Nodes (12): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), WindowConfig (+4 more)

### Community 86 - "Sender"
Cohesion: 0.19
Nodes (8): TestMailboxDeps, checkReplies(), deliver(), parkForReconnect(), record(), ReplyCheck, SendJob, Sender

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 90 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 91 - "db/server.ts"
Cohesion: 0.11
Nodes (18): ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+10 more)

### Community 92 - "clsx"
Cohesion: 0.20
Nodes (6): clsx@^2.1.1, @radix-ui/react-tooltip@^1.4.2, engines, node, clsx, @radix-ui/react-tooltip

### Community 93 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 101 - "middleware.ts"
Cohesion: 0.30
Nodes (8): assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, config, middleware()

### Community 102 - "ist.ts"
Cohesion: 0.38
Nodes (6): date-fns-tz, scheduleZoneDefaults(), APP_TIME_ZONE, asDate(), formatDateTimeIST(), formatTimeIST()

### Community 103 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 104 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-822`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 776 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `review-step.tsx`, `campaigns/actions.ts`, `devDependencies`, `require.ts`, `client.ts`, `render.ts`, `mailboxes.ts`, `tick.int.test.ts`, `oauth.ts`, `highlight.ts`, `token-crypto.ts`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `Button`, `client.test.ts`, `sniff.test.ts`, `import.test.ts`, `schedule.ts`, `followup-progress.ts`, `copy.ts`, `followup-checks.int.test.ts`, `templates/actions.ts`, `my-gmail.ts`, `followups-section.tsx`, `mx.ts`, `UiInventory`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `ref_node_path`, `require.ts`, `prepare`, `htmlPolicyViolations`, `attachments.int.test.ts`, `followups.ts`, `withService`, `db/followups.int.test.ts`, `cache.ts`, `schedule.int.test.ts`, `supabase-store.test.ts`, `Button`, `GmailAuthError`, `dailyCap`, `result-copy.ts`, `reply-check.test.ts`, `db/server.ts`, `middleware.ts`, `ist.ts`, `route.int.test.ts`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `review-step.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `admin.spec.ts` to `package.json`, `devDependencies`, `auditWith`, `mailboxes.ts`, `tick.int.test.ts`, `oauth.ts`, `upload.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `suppressions.ts`, `followup-checks.int.test.ts`, `add-contacts.int.test.ts`, `signature.ts`, `tick.ts`, `template-form.tsx`, `ref_node_path`, `followups.spec.ts`, `attachments.int.test.ts`, `followups.ts`, `db/followups.int.test.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `db/server.ts`, `route.int.test.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._