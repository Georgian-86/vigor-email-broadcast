# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 343 files · ~261,207 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .csv 5, (none) 2, .example 1)

## Summary
- 2464 nodes · 7492 edges · 119 communities (106 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 181 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4df9ff06`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- format.ts
- token.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- sidebar.tsx
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- mobile.spec.ts
- campaigns/[id]/page.tsx
- client.ts
- render.ts
- tick.ts
- signature-section.tsx
- Vigor Outreach — Design System (DESIGN.md)
- schedule.ts
- Button
- vitest
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- require.ts
- require.ts
- parse.ts
- oauth-callback.int.test.ts
- mailboxes.ts
- import.spec.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- suppressions.ts
- vitest
- signature.ts
- import/actions.ts
- templates/actions.ts
- admin.spec.ts
- followup-progress.ts
- preview.int.test.ts
- campaign/queries.ts
- attachments/limits.ts
- templates/[id]/page.tsx
- followups-section.tsx
- review-step.tsx
- store.ts
- signature-policy.ts
- UiInventory
- withUser
- tick.int.test.ts
- oauth-callback.int.test.ts
- oauth-store.ts
- mime.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- add-contacts.ts
- mailboxes/page.tsx
- copy.ts
- campaigns/page.tsx
- status-sentence.ts
- types.ts
- HomePage
- tick/route.ts
- ref_node_path
- Sender
- cache.ts
- status-sentence.ts
- Button
- supabase-store.test.ts
- assertPath
- review-controls.tsx
- senderFor
- schedule.int.test.ts
- db/server.ts
- attachments.spec.ts
- prepare
- upload.int.test.ts
- client.test.ts
- db/followups.int.test.ts
- template-form.tsx
- oauthSenderFor
- add-contacts.int.test.ts
- followup-view.int.test.ts
- message-id.ts
- actions.int.test.ts
- make-fixtures.ts
- ImportFlow
- @playwright/test
- home.spec.ts
- ist.ts
- helpers.ts
- contacts/page.tsx
- package.json
- clsx
- campaigns/actions.ts
- InternalStream
- template/queries.ts
- Skeleton
- htmlPolicyViolations
- attachments.int.test.ts
- @radix-ui/react-alert-dialog
- @radix-ui/react-tooltip
- tailwind-merge
- Review Focus
- TestMailboxButton
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `vitest` - 97 edges
2. `cn()` - 76 edges
3. `Button` - 71 edges
4. `withService()` - 66 edges
5. `react` - 63 edges
6. `withUser()` - 61 edges
7. `Callout()` - 55 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 52 edges

## Surprising Connections (you probably didn't know these)
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (119 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.12
Nodes (24): date-fns-tz, hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults(), ALWAYS_OPEN, assertTimezone(), canSend() (+16 more)

### Community 1 - "format.ts"
Cohesion: 0.17
Nodes (13): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote(), RECENT_PREFIX (+5 more)

### Community 2 - "token.ts"
Cohesion: 0.08
Nodes (27): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, insert(), ConfirmPage() (+19 more)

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

### Community 13 - "sidebar.tsx"
Cohesion: 0.07
Nodes (36): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+28 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.09
Nodes (42): react, FIELDS, Stage, Upload, CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel() (+34 more)

### Community 18 - "mobile.spec.ts"
Cohesion: 0.09
Nodes (17): campaign(), CAMPAIGNS, devUserId(), EMPTY, MOBILE, OUT, PAGES, PEOPLE (+9 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.07
Nodes (52): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), FollowupsPanel(), CampaignPage(), metadata, STATUS_ORDER, dailyLimitHelp(), AttentionList(), CAMPAIGN (+44 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (31): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env (+23 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (47): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+39 more)

### Community 22 - "tick.ts"
Cohesion: 0.08
Nodes (31): blobPath(), AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, defaultFetcher() (+23 more)

### Community 23 - "signature-section.tsx"
Cohesion: 0.06
Nodes (41): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+33 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.16
Nodes (31): Task 11: Templates & campaign builder UI, auditWith(), addContactsToCampaign(), AddRefusalReason, ackCovers(), ReviewCheck, reviewCheck(), assertFollowupsRender() (+23 more)

### Community 26 - "Button"
Cohesion: 0.08
Nodes (31): class-variance-authority, lucide-react, metadata, draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep() (+23 more)

### Community 27 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.21
Nodes (16): LimitCode, AttachmentStore, newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+8 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.10
Nodes (26): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+18 more)

### Community 33 - "require.ts"
Cohesion: 0.12
Nodes (20): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, currentUser() (+12 more)

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "oauth-callback.int.test.ts"
Cohesion: 0.10
Nodes (27): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+19 more)

### Community 36 - "mailboxes.ts"
Cohesion: 0.14
Nodes (17): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Task 4: Engine + tick route + Test connection, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), AUTH_MODES, Env (+9 more)

### Community 37 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (20): AttachmentMime, centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF (+12 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.17
Nodes (8): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, suggestMapping(), HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "suppressions.ts"
Cohesion: 0.17
Nodes (23): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), remove(), SuppressionRow (+15 more)

### Community 44 - "vitest"
Cohesion: 0.10
Nodes (20): D, TPL, q(), steps(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage() (+12 more)

### Community 45 - "signature.ts"
Cohesion: 0.11
Nodes (22): refreshSignatureAction(), setSignatureEnabledAction(), refresh(), ForbiddenError, NO_RETRY, isUuid(), loadAuths(), signatureResultCopy() (+14 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.21
Nodes (12): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+4 more)

### Community 47 - "templates/actions.ts"
Cohesion: 0.13
Nodes (23): AttachmentActionResult, duplicateTemplateAction(), SaveTemplateResult, duplicate(), TemplateAttachment, duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY (+15 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.15
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (27): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), followupCounts() (+19 more)

### Community 50 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 51 - "campaign/queries.ts"
Cohesion: 0.10
Nodes (26): AddContactsPage(), metadata, ELIGIBLE_LIMIT, ACCESS_RANK, AttachmentSummary, CampaignAttention, CampaignListRow, CampaignRowRaw (+18 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "templates/[id]/page.tsx"
Cohesion: 0.36
Nodes (8): metadata, TemplatePage(), wizardReturn(), listIn(), listTemplateAttachments(), getTemplate(), previewContacts(), senderFor()

### Community 54 - "followups-section.tsx"
Cohesion: 0.11
Nodes (38): initial(), choose(), FollowupsSection(), newTemplate(), toggle(), FollowupsSectionProps, CreateTemplate, Switch() (+30 more)

### Community 55 - "review-step.tsx"
Cohesion: 0.11
Nodes (33): people(), ReviewStep(), Row(), FollowupAccessNotice(), gmailStateFromAccess(), estimateSchedule(), pad(), ScheduleEstimate (+25 more)

### Community 56 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.06
Nodes (44): boxOffset(), boxValues(), cleanHref(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle() (+36 more)

### Community 58 - "UiInventory"
Cohesion: 0.17
Nodes (31): AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run(), STATUS_OPTIONS, AddSuppressionDialog(), submit() (+23 more)

### Community 59 - "withUser"
Cohesion: 0.11
Nodes (36): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Risks, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, AddableContact (+28 more)

### Community 60 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (25): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+17 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.10
Nodes (25): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+17 more)

### Community 62 - "oauth-store.ts"
Cohesion: 0.13
Nodes (16): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, decryptToken(), encryptToken(), Env, loadKey() (+8 more)

### Community 63 - "mime.ts"
Cohesion: 0.17
Nodes (18): Global Constraints, isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText(), hasLineBreak() (+10 more)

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
Cohesion: 0.23
Nodes (9): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), storeFromEnv(), cronAuthorised() (+1 more)

### Community 68 - "add-contacts.ts"
Cohesion: 0.08
Nodes (31): 3. Data model (Postgres), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason, Row (+23 more)

### Community 69 - "mailboxes/page.tsx"
Cohesion: 0.13
Nodes (19): metadata, STATUS, metadata, REASON, SuppressionsPage(), PageHeader(), PageHeaderProps, Badge() (+11 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.16
Nodes (35): MailboxesPage(), Unresolved(), name(), PreviewTabs(), Rows(), ContactsPage(), Loading(), metadata (+27 more)

### Community 72 - "status-sentence.ts"
Cohesion: 0.17
Nodes (17): Task 9: Pacing — caps, warm-up, windows, gaps, campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural() (+9 more)

### Community 73 - "types.ts"
Cohesion: 0.13
Nodes (16): AddMailboxInput, MailboxRow, AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignMode (+8 more)

### Community 74 - "HomePage"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 75 - "tick/route.ts"
Cohesion: 0.22
Nodes (11): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), emptyResult(), hasDueWork() (+3 more)

### Community 77 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.15
Nodes (17): CampaignsPage(), firstName(), HomePage(), CampaignRow(), campaignProgressState(), FILL, Meter(), MeterProps (+9 more)

### Community 80 - "Button"
Cohesion: 0.11
Nodes (47): next, saveTemplateStepAction(), AddContactsForm(), EmailStep(), next(), firstLine(), newEmailHref(), Signature (+39 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "review-controls.tsx"
Cohesion: 0.14
Nodes (23): RemoveSuppressionButton(), saveModeAction(), CampaignControls(), hoursSummary(), key(), ReviewControls(), saveMode(), setMode() (+15 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.13
Nodes (9): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps() (+1 more)

### Community 86 - "db/server.ts"
Cohesion: 0.16
Nodes (8): pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction(), ENV

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "prepare"
Cohesion: 0.22
Nodes (8): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback, suppressionCandidates()

### Community 89 - "upload.int.test.ts"
Cohesion: 0.19
Nodes (7): GC_AGE_MS, blob(), q(), sha(), lock(), q(), memoryStore()

### Community 90 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 91 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 92 - "template-form.tsx"
Cohesion: 0.13
Nodes (17): react-dom, saveTemplateAction(), Draft, htmlToText(), join(), kb(), longNote(), TemplateForm() (+9 more)

### Community 93 - "oauthSenderFor"
Cohesion: 0.23
Nodes (9): googleapis, GmailSendError, oauthSenderFor(), gmailFor(), sendErrorOf(), tokenAad(), ENV, KEY (+1 more)

### Community 94 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 95 - "followup-view.int.test.ts"
Cohesion: 0.18
Nodes (13): followupAccess(), person(), q(), oauthBox(), q(), sendCamp(), setup(), msg() (+5 more)

### Community 96 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 97 - "actions.int.test.ts"
Cohesion: 0.19
Nodes (9): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, AdminValidationError, addMailbox(), changeMailboxAuthMode(), MAX_CSV_BYTES (+1 more)

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "ImportFlow"
Cohesion: 0.23
Nodes (10): parseUpload(), ImportFlow(), check(), fullMapping(), onFile(), save(), readFile(), ImportContactsPage() (+2 more)

### Community 100 - "@playwright/test"
Cohesion: 0.14
Nodes (6): pool, OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 101 - "home.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, PEOPLE, pool, THEMES, VIEWPORTS

### Community 102 - "ist.ts"
Cohesion: 0.25
Nodes (13): MyGmailCard(), gmailStateOf(), GmailStatusLine(), at(), APP_TIME_ZONE, asDate(), formatAgoIST(), formatDateTimeIST() (+5 more)

### Community 103 - "helpers.ts"
Cohesion: 0.28
Nodes (6): noSideScroll(), smallTouchTargets(), TOUCH_MIN, Check, checkPage(), settle()

### Community 104 - "contacts/page.tsx"
Cohesion: 0.36
Nodes (6): capitalize(), metadata, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), ContactStatus

### Community 105 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-slot@^1.5.1, zod@^4.6.7, @tailwindcss/postcss@^4, @types/react-dom@^19, engines, node, name (+7 more)

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.10
Nodes (35): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+27 more)

### Community 109 - "template/queries.ts"
Cohesion: 0.12
Nodes (22): SignatureSectionProps, MailboxOauthStatus, Template, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), CleanSignature, cleanSignature() (+14 more)

### Community 110 - "Skeleton"
Cohesion: 0.60
Nodes (3): Loading(), SHAPES, Skeleton()

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 112 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 116 - "Review Focus"
Cohesion: 0.40
Nodes (6): Review Focus, Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), CampaignRow

### Community 117 - "TestMailboxButton"
Cohesion: 1.00
Nodes (3): testMailboxAction(), TestMailboxButton(), run()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-822` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 873 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `token.ts`, `devDependencies`, `sidebar.tsx`, `inventory.tsx`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `signature-section.tsx`, `schedule.ts`, `Button`, `mx.ts`, `require.ts`, `require.ts`, `oauth-callback.int.test.ts`, `mailboxes.ts`, `sniff.test.ts`, `import.test.ts`, `vitest`, `signature.ts`, `templates/actions.ts`, `followup-progress.ts`, `preview.int.test.ts`, `attachments/limits.ts`, `followups-section.tsx`, `review-step.tsx`, `withUser`, `tick.int.test.ts`, `oauth-callback.int.test.ts`, `oauth-store.ts`, `mime.ts`, `contrast.test.ts`, `copy.ts`, `campaigns/page.tsx`, `status-sentence.ts`, `HomePage`, `cache.ts`, `status-sentence.ts`, `Button`, `supabase-store.test.ts`, `review-controls.tsx`, `schedule.int.test.ts`, `db/server.ts`, `prepare`, `upload.int.test.ts`, `client.test.ts`, `db/followups.int.test.ts`, `template-form.tsx`, `oauthSenderFor`, `add-contacts.int.test.ts`, `followup-view.int.test.ts`, `message-id.ts`, `actions.int.test.ts`, `ist.ts`, `package.json`, `campaigns/actions.ts`, `template/queries.ts`, `htmlPolicyViolations`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `dependencies`, `mobile.spec.ts`, `tick.ts`, `schedule.ts`, `vitest`, `upload.ts`, `oauth-callback.int.test.ts`, `import.spec.ts`, `campaign.spec.ts`, `suppressions.ts`, `vitest`, `signature.ts`, `templates/actions.ts`, `admin.spec.ts`, `withUser`, `tick.int.test.ts`, `oauth-store.ts`, `followups.spec.ts`, `add-contacts.ts`, `ref_node_path`, `schedule.int.test.ts`, `attachments.spec.ts`, `upload.int.test.ts`, `db/followups.int.test.ts`, `add-contacts.int.test.ts`, `followup-view.int.test.ts`, `actions.int.test.ts`, `@playwright/test`, `home.spec.ts`, `package.json`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `token.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08232118758434548 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `token.ts`, `dependencies`, `sidebar.tsx`, `inventory.tsx`, `campaigns/[id]/page.tsx`, `Button`, `require.ts`, `require.ts`, `oauth-callback.int.test.ts`, `suppressions.ts`, `signature.ts`, `import/actions.ts`, `templates/actions.ts`, `campaign/queries.ts`, `attachments/limits.ts`, `templates/[id]/page.tsx`, `followups-section.tsx`, `review-step.tsx`, `UiInventory`, `mailboxes/page.tsx`, `copy.ts`, `campaigns/page.tsx`, `status-sentence.ts`, `review-controls.tsx`, `template-form.tsx`, `actions.int.test.ts`, `contacts/page.tsx`, `package.json`, `campaigns/actions.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._