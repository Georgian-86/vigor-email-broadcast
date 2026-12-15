# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 328 files · ~242,681 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2331 nodes · 7082 edges · 117 communities (103 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 178 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9d64d3ef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- campaigns/[id]/page.tsx
- token.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- contacts/page.tsx
- eslint.config.mjs
- scripts
- cn
- postcss.config.mjs
- package.json
- plain.test.ts
- client.ts
- render.ts
- tick.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- pg
- requireUser
- dailyCap
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- inventory.tsx
- parse.ts
- require.ts
- withService
- unsubscribe.spec.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- client.test.ts
- pg
- cleanImage
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- import/actions.ts
- campaign/queries.ts
- attachments/limits.ts
- withUser
- followup-editor.ts
- signature.ts
- app/layout.tsx
- signature-policy.ts
- suppression-tools.tsx
- mime.ts
- vitest
- connect.ts
- sidebar.tsx
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- campaigns/actions.ts
- copy.ts
- mailboxes/page.tsx
- Button
- senderFor
- Review Focus
- prepare
- db/followups.int.test.ts
- attachments.int.test.ts
- cache.ts
- status-sentence.ts
- next-step-card.tsx
- supabase-store.test.ts
- assertPath
- lucide-react
- senderFor
- auditWith
- gc.int.test.ts
- attachments.spec.ts
- import.spec.ts
- types.ts
- dryRunSender
- db/server.ts
- campaign-controls.tsx
- message-id.ts
- cleanStyle
- preview.int.test.ts
- (app)/page.tsx
- Sender
- make-fixtures.ts
- route.int.test.ts
- @playwright/test
- add-contacts.int.test.ts
- ist.ts
- UnsubCard
- template-form.tsx
- u/layout.tsx
- store.ts
- parseUpload
- InternalStream
- FlaggedLink
- draft.ts
- htmlPolicyViolations
- clsx
- convert
- @radix-ui/react-alert-dialog
- @radix-ui/react-tooltip
- tailwind-merge

## God Nodes (most connected - your core abstractions)
1. `vitest` - 89 edges
2. `cn()` - 73 edges
3. `Button` - 73 edges
4. `withService()` - 67 edges
5. `withUser()` - 59 edges
6. `Callout()` - 57 edges
7. `react` - 57 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (117 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (22): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+14 more)

### Community 1 - "campaigns/[id]/page.tsx"
Cohesion: 0.11
Nodes (32): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, CampaignPage(), metadata, STATUS_ORDER, capNote(), ReviewStep(), Row(), FollowupAccessNotice() (+24 more)

### Community 2 - "token.ts"
Cohesion: 0.24
Nodes (9): ConfirmPage(), loadConfig(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError, unsubscribeSecret(), verifyUnsubToken() (+1 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+15 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+14 more)

### Community 6 - "test"
Cohesion: 0.07
Nodes (26): NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, POSTGRES_DB, POSTGRES_PASSWORD, TEST_DATABASE_URL, jobs, test, name (+18 more)

### Community 11 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 12 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 13 - "contacts/page.tsx"
Cohesion: 0.15
Nodes (14): ImportFlow(), check(), fullMapping(), save(), ImportContactsPage(), maxDuration, metadata, ContactsPage() (+6 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "cn"
Cohesion: 0.31
Nodes (18): Loading(), Unresolved(), CampaignsPage(), metadata, Rows(), Loading(), FollowupProgressTable(), TONE (+10 more)

### Community 18 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-slot@^1.5.1, zod@^4.6.7, @tailwindcss/postcss@^4, @types/react-dom@^19, engines, node, name (+7 more)

### Community 19 - "plain.test.ts"
Cohesion: 0.11
Nodes (27): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), BadgeTone, CAMPAIGN, HELP_STATUSES, MESSAGE, Spec, StatusBadgeProps, CAMPAIGN_STATUS (+19 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (38): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds() (+30 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+32 more)

### Community 22 - "tick.ts"
Cohesion: 0.08
Nodes (33): WindowConfig, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, deferMailboxFollowups() (+25 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (26): Task 10: Engine tick (claim → check → render → send → record), maxDuration, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S (+18 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "pg"
Cohesion: 0.11
Nodes (7): pool, pool, pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 26 - "requireUser"
Cohesion: 0.24
Nodes (16): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), duplicateTemplateAction(), finalizeAttachmentAction(), removeAttachmentAction(), saveTemplateAction(), SaveTemplateResult (+8 more)

### Community 27 - "dailyCap"
Cohesion: 0.19
Nodes (12): Risks, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), MailboxPacingInput, utcDay() (+4 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.15
Nodes (18): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+10 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.20
Nodes (12): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+4 more)

### Community 33 - "inventory.tsx"
Cohesion: 0.10
Nodes (35): react, CHOICES, CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS (+27 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (17): nextConfig, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, assertSafeZip(), cellText(), cellToString(), Field, ImportError (+9 more)

### Community 35 - "require.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 36 - "withService"
Cohesion: 0.11
Nodes (26): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Task 4: Engine + tick route + Test connection, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), dynamic (+18 more)

### Community 37 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 38 - "sniff.test.ts"
Cohesion: 0.11
Nodes (18): centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF, plausibleLocal() (+10 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.14
Nodes (10): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "client.test.ts"
Cohesion: 0.08
Nodes (28): 6. Security, GmailSendError, oauthSenderFor(), gmailFor(), sendErrorOf(), SendingDisabled, decryptToken(), encryptToken() (+20 more)

### Community 44 - "pg"
Cohesion: 0.12
Nodes (19): ADD_CONTACTS_MAX, D, oauthBox(), campaign(), message(), q(), assertTestDatabaseUrl(), CampaignWithMessage (+11 more)

### Community 45 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 46 - "schedule.ts"
Cohesion: 0.13
Nodes (28): 3. Data model (Postgres), addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL() (+20 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.11
Nodes (29): AddMailboxResult, FORBIDDEN, addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction() (+21 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (27): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+19 more)

### Community 50 - "import/actions.ts"
Cohesion: 0.10
Nodes (25): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+17 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.16
Nodes (18): ACCESS_RANK, AttachmentSummary, CampaignListRow, ContactProgressRow, FollowupSummaryRow, FollowupView, HomeCampaignRow, MailboxOption (+10 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.18
Nodes (12): sanitiseFilename(), ATTACHMENT_ACCEPT, ATTACHMENT_TYPES, ATTACHMENT_WARNING, AttachmentMime, checkAttachmentLimits(), DOCX_MIME, formatMB() (+4 more)

### Community 53 - "withUser"
Cohesion: 0.11
Nodes (30): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+22 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.07
Nodes (52): saveFollowupsAction(), FollowupsPanel(), initial(), save(), FollowupsSection(), newTemplate(), toggle(), FollowupsSectionProps (+44 more)

### Community 55 - "signature.ts"
Cohesion: 0.08
Nodes (32): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), NO_RETRY, isUuid(), myOauthMailboxes(), saveConnection() (+24 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.13
Nodes (16): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+8 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (26): CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, escAttr(), escText(), FONT_SIZE_KEYWORDS, IMG_STYLE_PROPS (+18 more)

### Community 58 - "suppression-tools.tsx"
Cohesion: 0.23
Nodes (27): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+19 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (58): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+50 more)

### Community 60 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 61 - "connect.ts"
Cohesion: 0.08
Nodes (38): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+30 more)

### Community 62 - "sidebar.tsx"
Cohesion: 0.12
Nodes (22): QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+14 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.10
Nodes (30): Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY, lockedCopy() (+22 more)

### Community 64 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.11
Nodes (8): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seed(), seeded, SHA, TEMPLATE_NAMES

### Community 67 - "gc/route.ts"
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 68 - "require.ts"
Cohesion: 0.08
Nodes (34): clear(), dynamic, GET(), done(), runtime, dynamic, POST(), runtime (+26 more)

### Community 69 - "campaigns/actions.ts"
Cohesion: 0.12
Nodes (19): AddContactsActionResult, Done, Failure, recentContactsAction(), SaveFollowupsResult, ScheduleResult, AddContactsResult, RECENT_CONTACT_DAYS (+11 more)

### Community 70 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 71 - "mailboxes/page.tsx"
Cohesion: 0.13
Nodes (27): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), metadata, TemplatesPage() (+19 more)

### Community 72 - "Button"
Cohesion: 0.13
Nodes (35): next, createDraftAction(), saveContactsAction(), saveModeAction(), saveTemplateStepAction(), AddContactsForm(), ContactsStep(), next() (+27 more)

### Community 74 - "Review Focus"
Cohesion: 0.40
Nodes (6): Review Focus, Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), CampaignRow

### Community 75 - "prepare"
Cohesion: 0.29
Nodes (7): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.17
Nodes (19): CampaignRow(), campaignProgressState(), campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay() (+11 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.27
Nodes (9): react-dom, draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), READY, render() (+1 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.14
Nodes (13): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, putFile(), signedUploadRequest(), BUCKET, ALLOWED, handle(), json() (+5 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "lucide-react"
Cohesion: 0.14
Nodes (16): class-variance-authority, lucide-react, FIELDS, Stage, Upload, ReconnectToImport(), ButtonProps, DropzoneProps (+8 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "auditWith"
Cohesion: 0.14
Nodes (23): Task 11: Templates & campaign builder UI, audit(), auditWith(), setCampaignTemplateWith(), isId(), mapGuardErrors(), saveTemplateStep(), setFollowupSteps() (+15 more)

### Community 86 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "types.ts"
Cohesion: 0.12
Nodes (23): AddMailboxInput, MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, AppEvent, Attachment (+15 more)

### Community 91 - "db/server.ts"
Cohesion: 0.15
Nodes (14): getPool(), inTransaction(), COOKIE_MAX_AGE_S, encodeCookie(), cookieFor(), deps(), ENV, loadAuthsViaService() (+6 more)

### Community 92 - "campaign-controls.tsx"
Cohesion: 0.12
Nodes (26): RemoveSuppressionButton(), addContactsAction(), cancelAction(), pauseAction(), refresh(), resumeAction(), run(), scheduleAction() (+18 more)

### Community 93 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 94 - "cleanStyle"
Cohesion: 0.33
Nodes (6): boxOffset(), boxValues(), cleanStyle(), opaqueBackground(), readableFontSize(), sizeOk()

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "(app)/page.tsx"
Cohesion: 0.19
Nodes (15): NoMailboxCard(), dailyLimitHelp(), firstName(), HomePage(), metadata, HomeSummary, homeSummary(), DAILY_LIMIT_TOTAL() (+7 more)

### Community 97 - "Sender"
Cohesion: 0.27
Nodes (6): TestMailboxDeps, deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 100 - "@playwright/test"
Cohesion: 0.10
Nodes (10): OUT, PEOPLE, pool, THEMES, VIEWPORTS, OUT, THEMES, VIEWPORTS (+2 more)

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.31
Nodes (12): name(), PreviewTabs(), recentLabel(), APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatDayIST() (+4 more)

### Community 103 - "UnsubCard"
Cohesion: 0.60
Nodes (3): DonePage(), metadata, UnsubCard()

### Community 104 - "template-form.tsx"
Cohesion: 0.11
Nodes (20): Draft, htmlToText(), kb(), TemplateForm(), onFile(), CreateTemplateResult, kb(), NewFollowupTemplateForm() (+12 more)

### Community 106 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 107 - "parseUpload"
Cohesion: 0.50
Nodes (4): parseUpload(), onFile(), readFile(), suggestMapping()

### Community 109 - "FlaggedLink"
Cohesion: 0.67
Nodes (3): SignatureSectionProps, MyGmailSignature, FlaggedLink

### Community 110 - "draft.ts"
Cohesion: 0.13
Nodes (20): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Rulings (decided without asking, per the owner's "no interruptions"), Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, saveScheduleAction(), AddContactsPage(), metadata (+12 more)

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-5321` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 827 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `campaigns/[id]/page.tsx`, `token.ts`, `devDependencies`, `package.json`, `plain.test.ts`, `client.ts`, `render.ts`, `tick.int.test.ts`, `pg`, `dailyCap`, `mx.ts`, `upload.ts`, `auth/callback/route.ts`, `inventory.tsx`, `parse.ts`, `require.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `client.test.ts`, `pg`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `import/actions.ts`, `attachments/limits.ts`, `withUser`, `followup-editor.ts`, `signature.ts`, `mime.ts`, `connect.ts`, `sidebar.tsx`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `campaigns/actions.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `lucide-react`, `auditWith`, `gc.int.test.ts`, `db/server.ts`, `campaign-controls.tsx`, `message-id.ts`, `preview.int.test.ts`, `(app)/page.tsx`, `route.int.test.ts`, `add-contacts.int.test.ts`, `ist.ts`, `template-form.tsx`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.152) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `package.json`, `tick.ts`, `tick.int.test.ts`, `upload.ts`, `campaign.spec.ts`, `pg`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `signature.ts`, `vitest`, `followup-checks.int.test.ts`, `followups.spec.ts`, `require.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `auditWith`, `gc.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `db/server.ts`, `route.int.test.ts`, `@playwright/test`, `add-contacts.int.test.ts`, `draft.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `campaigns/[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10931174089068826 - nodes in this community are weakly interconnected._