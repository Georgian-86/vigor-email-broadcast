# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 337 files · ~254,239 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2410 nodes · 7391 edges · 108 communities (95 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 180 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b85e3659`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- format.ts
- unsubscribe.spec.ts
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
- signature-section.tsx
- postcss.config.mjs
- followups.ts
- campaigns/[id]/page.tsx
- client.ts
- render.ts
- tick.ts
- new/page.tsx
- Vigor Outreach — Design System (DESIGN.md)
- schedule.ts
- Callout
- pg
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- require.ts
- inventory.tsx
- parse.ts
- followup-view.int.test.ts
- client.test.ts
- import.spec.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- signature.ts
- pg
- oauth-store.ts
- import/actions.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- campaign/queries.ts
- attachments/limits.ts
- template/queries.ts
- followup-editor.ts
- plan-summary.test.ts
- store.ts
- signature-policy.ts
- UiInventory
- draft.int.test.ts
- db/server.ts
- oauth-callback.int.test.ts
- campaigns/[id]/page.tsx
- withUser
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- my-gmail.ts
- campaigns/actions.ts
- copy.ts
- campaigns/page.tsx
- Button
- senderFor
- Review Focus
- schedule-defaults.ts
- db/followups.int.test.ts
- attachments.int.test.ts
- cache.ts
- status-sentence.ts
- next-step-card.tsx
- supabase-store.test.ts
- assertPath
- review-controls.tsx
- senderFor
- schedule.int.test.ts
- upload.int.test.ts
- attachments.spec.ts
- date-fns@^4.4.0
- types.ts
- disposable-email-domains
- utils.ts
- parse5
- @radix-ui/react-alert-dialog
- @supabase/supabase-js
- preview.int.test.ts
- requireUser
- tailwind-merge
- make-fixtures.ts
- @playwright/test
- add-contacts.int.test.ts
- ist.ts
- templates/actions.ts
- campaigns/actions.ts
- InternalStream
- cleanSignature
- htmlPolicyViolations
- convert

## God Nodes (most connected - your core abstractions)
1. `vitest` - 95 edges
2. `cn()` - 74 edges
3. `Button` - 71 edges
4. `withService()` - 67 edges
5. `react` - 62 edges
6. `withUser()` - 61 edges
7. `Callout()` - 55 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 51 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (108 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.10
Nodes (32): Task 9: Pacing — caps, warm-up, windows, gaps, Rulings, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, dailyCap() (+24 more)

### Community 1 - "format.ts"
Cohesion: 0.17
Nodes (12): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote(), RECENT_PREFIX (+4 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.08
Nodes (27): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+19 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (28): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, geist@^1.9.2, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+20 more)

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

### Community 13 - "sidebar.tsx"
Cohesion: 0.08
Nodes (31): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+23 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "signature-section.tsx"
Cohesion: 0.05
Nodes (55): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+47 more)

### Community 18 - "followups.ts"
Cohesion: 0.24
Nodes (14): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS, validateFollowupSteps() (+6 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.10
Nodes (32): dayList(), tzLabel(), ATTACHMENT_FAILURE, CAMPAIGN_FACT, CAMPAIGN_STATUS, clock(), CONTACT_STATUS, DRAFTS_STAY (+24 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (48): Task 7: Gmail client + MIME builder, googleapis@^191.0.0, googleapis, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey() (+40 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (41): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+33 more)

### Community 22 - "tick.ts"
Cohesion: 0.04
Nodes (72): dynamic, json(), maxDuration, POST(), runtime, TestMailboxDeps, MailboxPacingInput, AbortReason (+64 more)

### Community 23 - "new/page.tsx"
Cohesion: 0.10
Nodes (35): EmailStep(), firstLine(), newEmailHref(), Signature, metadata, Progress(), STEP_TITLE, stepperSteps() (+27 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.16
Nodes (27): Task 11: Templates & campaign builder UI, addContactsToCampaign(), ReviewCheck, reviewCheck(), assertFollowupsRender(), assertId(), assertRenders(), assertSendableFollowup() (+19 more)

### Community 26 - "Callout"
Cohesion: 0.17
Nodes (21): saveContactsAction(), AddContactsForm(), PeopleStep(), next(), ScheduleButton(), schedule(), skippedLine(), Unresolved() (+13 more)

### Community 27 - "pg"
Cohesion: 0.09
Nodes (10): pool, pool, OUT, PEOPLE, pool, THEMES, VIEWPORTS, @playwright/test@^1.65.2 (+2 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.29
Nodes (15): LimitCode, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+7 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.11
Nodes (21): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+13 more)

### Community 33 - "inventory.tsx"
Cohesion: 0.14
Nodes (28): name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS (+20 more)

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+5 more)

### Community 35 - "followup-view.int.test.ts"
Cohesion: 0.14
Nodes (19): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, createDraftCampaign(), setCampaignMode() (+11 more)

### Community 36 - "client.test.ts"
Cohesion: 0.05
Nodes (32): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+24 more)

### Community 37 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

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
Cohesion: 0.17
Nodes (10): Task 6: Contacts import flow + suppression check (UI + server action), jszip@^3.10.2, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping() (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.09
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "signature.ts"
Cohesion: 0.10
Nodes (25): refreshSignatureAction(), setSignatureEnabledAction(), SignatureSection(), refresh(), toggle(), isUuid(), myOauthMailboxes(), saveConnection() (+17 more)

### Community 44 - "pg"
Cohesion: 0.10
Nodes (22): D, q(), steps(), campaign(), message(), q(), assertTestDatabaseUrl(), CampaignWithMessage (+14 more)

### Community 45 - "oauth-store.ts"
Cohesion: 0.13
Nodes (14): DisconnectDeps, Env, decryptToken(), encryptToken(), Env, loadKey(), TokenDecryptError, allowed (+6 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.14
Nodes (18): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+10 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.07
Nodes (55): Task 1: Migration 0008 — auth mode, OAuth status, private token table, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run() (+47 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.10
Nodes (28): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), followupCounts() (+20 more)

### Community 50 - "preview.ts"
Cohesion: 0.20
Nodes (10): buildImportPreview(), clean(), ColumnMapping, ContactRow, ImportPreview, NewRow, PreviewOptions, RecentBadge (+2 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.10
Nodes (31): AddContactsPage(), metadata, NewCampaignPage(), today(), ELIGIBLE_LIMIT, ACCESS_RANK, AttachmentSummary, CampaignAttention (+23 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.19
Nodes (15): metadata, TemplatePage(), wizardReturn(), listIn(), listTemplateAttachments(), Template, getTemplate(), mailboxSignature() (+7 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.10
Nodes (39): next, saveTemplateStepAction(), FollowupsPanel(), initial(), save(), Choice, FollowupsStep(), choose() (+31 more)

### Community 55 - "plan-summary.test.ts"
Cohesion: 0.14
Nodes (15): Risks, estimateSchedule(), pad(), seconds(), PlanSummaryArgs, active, monday, WEEKDAYS (+7 more)

### Community 56 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "UiInventory"
Cohesion: 0.12
Nodes (41): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+33 more)

### Community 59 - "draft.int.test.ts"
Cohesion: 0.25
Nodes (6): person(), q(), inCampaign(), q(), TPL, mailbox()

### Community 60 - "db/server.ts"
Cohesion: 0.11
Nodes (18): ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction() (+10 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.05
Nodes (55): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+47 more)

### Community 62 - "campaigns/[id]/page.tsx"
Cohesion: 0.10
Nodes (33): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), CampaignPage(), metadata, STATUS_ORDER, CampaignsPage(), metadata, AttentionList(), CampaignRow() (+25 more)

### Community 63 - "withUser"
Cohesion: 0.18
Nodes (23): AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+15 more)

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
Cohesion: 0.15
Nodes (12): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+4 more)

### Community 68 - "my-gmail.ts"
Cohesion: 0.38
Nodes (6): SignatureSectionProps, MailboxRow, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, FlaggedLink

### Community 69 - "campaigns/actions.ts"
Cohesion: 0.17
Nodes (13): 3. Data model (Postgres), recentContactsAction(), RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, recentContacts() (+5 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.16
Nodes (32): SuppressionsPage(), Loading(), Rows(), ContactsPage(), metadata, Loading(), metadata, TemplatesPage() (+24 more)

### Community 72 - "Button"
Cohesion: 0.10
Nodes (35): class-variance-authority, lucide-react, react, RemoveSuppressionButton(), remove(), FIELDS, Stage, Upload (+27 more)

### Community 74 - "Review Focus"
Cohesion: 0.40
Nodes (6): Review Focus, Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), CampaignRow

### Community 75 - "schedule-defaults.ts"
Cohesion: 0.52
Nodes (5): hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults(), isAlwaysOpen()

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.20
Nodes (15): campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural(), safeNextWindow() (+7 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.27
Nodes (9): resumeStep(), draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), READY, render() (+1 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "review-controls.tsx"
Cohesion: 0.12
Nodes (19): react-dom, saveModeAction(), next(), hoursSummary(), key(), ReviewControls(), saveMode(), setMode() (+11 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "upload.int.test.ts"
Cohesion: 0.20
Nodes (8): blob(), q(), sha(), lock(), q(), upload(), tpl(), memoryStore()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 89 - "types.ts"
Cohesion: 0.09
Nodes (31): MailboxesPage(), metadata, STATUS, metadata, REASON, QuotaCard(), Badge(), BadgeProps (+23 more)

### Community 90 - "disposable-email-domains"
Cohesion: 0.20
Nodes (6): disposable-email-domains@^1.0.62, @radix-ui/react-select@^2.4.2, engines, node, disposable-email-domains, @radix-ui/react-select

### Community 91 - "utils.ts"
Cohesion: 0.20
Nodes (8): controlClasses, SelectOption, SelectProps, MARK, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "requireUser"
Cohesion: 0.13
Nodes (21): parseUpload(), ImportFlow(), onFile(), readFile(), ImportContactsPage(), maxDuration, metadata, NoMailboxCard() (+13 more)

### Community 98 - "make-fixtures.ts"
Cohesion: 0.13
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 100 - "@playwright/test"
Cohesion: 0.11
Nodes (9): OUT, THEMES, VIEWPORTS, vitest, MIGRATION, files(), root, scanned (+1 more)

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.23
Nodes (16): ScheduleEstimate, at(), firstSendAt(), joinAnd(), PlanSummary, planSummary(), SEND_TIME_CHECK, WindowConfig (+8 more)

### Community 104 - "templates/actions.ts"
Cohesion: 0.14
Nodes (18): AttachmentActionResult, SaveTemplateResult, TemplateAttachment, duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY, lockedCopy(), saveTemplate() (+10 more)

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.17
Nodes (22): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+14 more)

### Community 109 - "cleanSignature"
Cohesion: 0.22
Nodes (10): CleanSignature, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), PreviewSignature, CO (+2 more)

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-5322`, `RFC-822`, `RFC-5322`, `RFC-9110`, `RFC-8058` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 847 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `@playwright/test` to `pacing.ts`, `format.ts`, `unsubscribe.spec.ts`, `devDependencies`, `signature-section.tsx`, `followups.ts`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `tick.ts`, `new/page.tsx`, `schedule.ts`, `mx.ts`, `require.ts`, `inventory.tsx`, `followup-view.int.test.ts`, `client.test.ts`, `sniff.test.ts`, `import.test.ts`, `signature.ts`, `pg`, `oauth-store.ts`, `actions.int.test.ts`, `followup-progress.ts`, `preview.ts`, `attachments/limits.ts`, `followup-editor.ts`, `plan-summary.test.ts`, `draft.int.test.ts`, `db/server.ts`, `oauth-callback.int.test.ts`, `campaigns/[id]/page.tsx`, `contrast.test.ts`, `campaigns/actions.ts`, `copy.ts`, `Button`, `schedule-defaults.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `review-controls.tsx`, `schedule.int.test.ts`, `upload.int.test.ts`, `utils.ts`, `preview.int.test.ts`, `requireUser`, `make-fixtures.ts`, `add-contacts.int.test.ts`, `ist.ts`, `templates/actions.ts`, `cleanSignature`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1021021021021021 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `devDependencies`, `followups.ts`, `tick.ts`, `schedule.ts`, `upload.ts`, `followup-view.int.test.ts`, `import.spec.ts`, `campaign.spec.ts`, `signature.ts`, `pg`, `oauth-store.ts`, `actions.int.test.ts`, `admin.spec.ts`, `draft.int.test.ts`, `db/server.ts`, `withUser`, `followups.spec.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `upload.int.test.ts`, `attachments.spec.ts`, `@playwright/test`, `add-contacts.int.test.ts`, `templates/actions.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08076923076923077 - nodes in this community are weakly interconnected._
- **Why does `next` connect `followup-editor.ts` to `unsubscribe.spec.ts`, `dependencies`, `devDependencies`, `sidebar.tsx`, `new/page.tsx`, `Callout`, `require.ts`, `inventory.tsx`, `signature.ts`, `import/actions.ts`, `actions.int.test.ts`, `campaign/queries.ts`, `attachments/limits.ts`, `template/queries.ts`, `UiInventory`, `oauth-callback.int.test.ts`, `campaigns/[id]/page.tsx`, `copy.ts`, `campaigns/page.tsx`, `Button`, `next-step-card.tsx`, `review-controls.tsx`, `types.ts`, `requireUser`, `templates/actions.ts`, `campaigns/actions.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._