# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 340 files · ~258,529 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2443 nodes · 7460 edges · 113 communities (101 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 183 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00e7278e`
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
- 4. Sending engine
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
- auth/callback/route.ts
- require.ts
- parse.ts
- draft.ts
- withService
- import.spec.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- signature.ts
- vitest
- signature.ts
- import/actions.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- campaign/queries.ts
- attachments/limits.ts
- template/queries.ts
- followups-section.tsx
- review-step.tsx
- attachment-upload/route.ts
- signature-policy.ts
- inventory.tsx
- followup-view.int.test.ts
- tick.int.test.ts
- oauth-callback.int.test.ts
- meter.tsx
- GmailAuthError
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- ref_node_crypto
- add-contacts.ts
- mailboxes/actions.ts
- copy.ts
- campaigns/page.tsx
- recent.ts
- senderFor
- (app)/page.tsx
- tick/route.ts
- ref_node_path
- Sender
- cache.ts
- status-sentence.ts
- new/page.tsx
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
- unsubscribe.spec.ts
- [token]/route.ts
- add-contacts.int.test.ts
- attention.int.test.ts
- message-id.ts
- highlight.ts
- make-fixtures.ts
- convert
- @playwright/test
- ui/page.tsx
- ist.ts
- u/layout.tsx
- toHtml
- geist
- clsx
- campaigns/actions.ts
- InternalStream
- my-gmail.ts
- @radix-ui/react-select
- htmlPolicyViolations
- gmail-status-line.tsx

## God Nodes (most connected - your core abstractions)
1. `vitest` - 96 edges
2. `cn()` - 74 edges
3. `Button` - 71 edges
4. `withService()` - 67 edges
5. `react` - 63 edges
6. `withUser()` - 61 edges
7. `Callout()` - 55 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 51 edges

## Surprising Connections (you probably didn't know these)
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (113 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.12
Nodes (28): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ScheduleInput, hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults(), ALWAYS_OPEN (+20 more)

### Community 1 - "format.ts"
Cohesion: 0.14
Nodes (19): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, dayList(), FOLLOWUP_NOTES, followupStopReason(), hhmm(), messageNote() (+11 more)

### Community 2 - "token.ts"
Cohesion: 0.20
Nodes (11): ConfirmPage(), DonePage(), metadata, UnsubCard(), Env, mac(), makeUnsubToken(), UnsubscribeConfigError (+3 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29, papaparse@^5.7.1 (+19 more)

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
Cohesion: 0.12
Nodes (26): AppLayout(), AppShell(), AppShellProps, Quota, QuotaCard(), ADMIN, initials(), isActive() (+18 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "4. Sending engine"
Cohesion: 0.50
Nodes (4): 4. Sending engine, Attachments: upload, cache, GC (Task 14, migration 0012), Daily cap & warm-up, Sync (every 10 minutes) — Phase 2

### Community 18 - "mobile.spec.ts"
Cohesion: 0.08
Nodes (23): noSideScroll(), smallTouchTargets(), TOUCH_MIN, campaign(), CAMPAIGNS, Check, checkPage(), devUserId() (+15 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.09
Nodes (38): metadata, STATUS_ORDER, AttentionList(), BadgeTone, CAMPAIGN, HELP_STATUSES, MESSAGE, Spec (+30 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (41): Task 7: Gmail client + MIME builder, googleapis@^191.0.0, googleapis, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData (+33 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+31 more)

### Community 22 - "tick.ts"
Cohesion: 0.08
Nodes (28): AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, deferMailboxFollowups(), Env (+20 more)

### Community 23 - "signature-section.tsx"
Cohesion: 0.05
Nodes (54): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+46 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.15
Nodes (29): Task 11: Templates & campaign builder UI, addContactsToCampaign(), setFollowupStepsWith(), ReviewCheck, reviewCheck(), assertFollowupsRender(), assertId(), assertRenders() (+21 more)

### Community 26 - "Button"
Cohesion: 0.10
Nodes (38): class-variance-authority, lucide-react, next, react, AddContactsForm(), PeopleStep(), WizardFooter(), AppError() (+30 more)

### Community 27 - "vitest"
Cohesion: 0.08
Nodes (18): OUT, PEOPLE, pool, THEMES, VIEWPORTS, vitest, blob(), q() (+10 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.20
Nodes (19): AttachmentActionResult, SaveTemplateResult, LimitCode, assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+11 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 33 - "require.ts"
Cohesion: 0.08
Nodes (33): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+25 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (16): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "draft.ts"
Cohesion: 0.19
Nodes (17): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, ELIGIBLE_LIMIT (+9 more)

### Community 36 - "withService"
Cohesion: 0.18
Nodes (19): Rulings, Task 4: Engine + tick route + Test connection, addMailbox(), AUTH_MODES, Env, readable(), STATUSES, testMailbox() (+11 more)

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
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "signature.ts"
Cohesion: 0.10
Nodes (25): refreshSignatureAction(), setSignatureEnabledAction(), SignatureSection(), refresh(), toggle(), usePalette(), ForbiddenError, isUuid() (+17 more)

### Community 44 - "vitest"
Cohesion: 0.11
Nodes (21): D, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+13 more)

### Community 45 - "signature.ts"
Cohesion: 0.11
Nodes (25): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, loadAuths(), saveConnection(), decryptToken(), encryptToken() (+17 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.12
Nodes (23): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+15 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.13
Nodes (25): changeAuthModeAction(), run(), addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction() (+17 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.15
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (26): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+18 more)

### Community 50 - "preview.ts"
Cohesion: 0.15
Nodes (15): buildImportPreview(), clean(), ColumnMapping, ContactRow, NewRow, PreviewOptions, RecentBadge, Row (+7 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.08
Nodes (31): ACCESS_RANK, AttachmentSummary, CampaignListRow, contactProgress(), ContactProgressRow, FollowupSummaryRow, followupSummaryRows(), FollowupView (+23 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.18
Nodes (16): metadata, TemplatePage(), wizardReturn(), listIn(), listTemplateAttachments(), Template, getTemplate(), mailboxSignature() (+8 more)

### Community 54 - "followups-section.tsx"
Cohesion: 0.06
Nodes (62): FollowupsPanel(), initial(), save(), choose(), metadata, RootLayout(), viewport, FollowupAccessNotice() (+54 more)

### Community 55 - "review-step.tsx"
Cohesion: 0.11
Nodes (31): people(), ReviewStep(), Row(), gmailStateFromAccess(), AttachmentList(), estimateSchedule(), pad(), ScheduleEstimate (+23 more)

### Community 56 - "attachment-upload/route.ts"
Cohesion: 0.47
Nodes (5): dynamic, PUT(), runtime, localStoreAccept(), localStoreDir()

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "inventory.tsx"
Cohesion: 0.08
Nodes (64): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+56 more)

### Community 59 - "followup-view.int.test.ts"
Cohesion: 0.09
Nodes (37): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Risks, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, createDraftCampaign() (+29 more)

### Community 60 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (25): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+17 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (28): RFC-7636, decodeKey(), GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError (+20 more)

### Community 62 - "meter.tsx"
Cohesion: 0.25
Nodes (6): FILL, MeterProps, meterTone(), PROGRESS_FILL, El, render()

### Community 63 - "GmailAuthError"
Cohesion: 0.13
Nodes (16): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect (+8 more)

### Community 64 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.11
Nodes (8): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seed(), seeded, SHA, TEMPLATE_NAMES

### Community 67 - "ref_node_crypto"
Cohesion: 0.14
Nodes (13): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+5 more)

### Community 68 - "add-contacts.ts"
Cohesion: 0.18
Nodes (16): 3. Data model (Postgres), ADD_CONTACTS_MAX, AddContactsResult, AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+8 more)

### Community 69 - "mailboxes/actions.ts"
Cohesion: 0.15
Nodes (17): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), submit(), run(), AddMailboxInput, listSuppressions() (+9 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.10
Nodes (62): TestMailboxButton(), MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+54 more)

### Community 72 - "recent.ts"
Cohesion: 0.19
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 74 - "(app)/page.tsx"
Cohesion: 0.13
Nodes (21): Review Focus, Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), NextStepCard(), NoMailboxCard() (+13 more)

### Community 75 - "tick/route.ts"
Cohesion: 0.24
Nodes (10): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), emptyResult(), hasDueWork() (+2 more)

### Community 76 - "ref_node_path"
Cohesion: 0.15
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 77 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.15
Nodes (21): CampaignRow(), HomeCampaignRow, campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay() (+13 more)

### Community 80 - "new/page.tsx"
Cohesion: 0.07
Nodes (43): saveTemplateStepAction(), EmailStep(), next(), firstLine(), newEmailHref(), Signature, Choice, FollowupsStep() (+35 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.12
Nodes (18): assertPath(), Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStore(), file(), files() (+10 more)

### Community 83 - "review-controls.tsx"
Cohesion: 0.11
Nodes (27): RemoveSuppressionButton(), saveModeAction(), hoursSummary(), key(), ReviewControls(), saveMode(), setMode(), scheduleErrors() (+19 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "db/server.ts"
Cohesion: 0.13
Nodes (14): pg, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+6 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "prepare"
Cohesion: 0.22
Nodes (8): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback, suppressionCandidates()

### Community 89 - "upload.int.test.ts"
Cohesion: 0.29
Nodes (5): lock(), q(), upload(), tpl(), memoryStore()

### Community 90 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 91 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 92 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 93 - "[token]/route.ts"
Cohesion: 0.36
Nodes (7): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058

### Community 94 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 95 - "attention.int.test.ts"
Cohesion: 0.40
Nodes (4): CampaignAttention, campaignAttention(), person(), q()

### Community 96 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 97 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 100 - "@playwright/test"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 102 - "ist.ts"
Cohesion: 0.39
Nodes (10): at(), PlanSummary, APP_TIME_ZONE, asDate(), formatDateTimeIST(), formatDayIST(), formatTimeIST(), formatWhenIST() (+2 more)

### Community 104 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

### Community 105 - "geist"
Cohesion: 0.19
Nodes (6): geist@^1.9.2, @radix-ui/react-tooltip@^1.4.2, engines, node, geist, @radix-ui/react-tooltip

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.22
Nodes (22): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+14 more)

### Community 109 - "my-gmail.ts"
Cohesion: 0.22
Nodes (11): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), FlaggedLink, SIGNATURE_MAX_BYTES (+3 more)

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 113 - "gmail-status-line.tsx"
Cohesion: 0.24
Nodes (8): react-dom@19.1.0, react-dom, MyGmailCard(), gmailStateOf(), GmailStatusLine(), LOOK, GMAIL_STATE, GmailState

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-822` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 866 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `token.ts`, `devDependencies`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `signature-section.tsx`, `schedule.ts`, `Button`, `mx.ts`, `auth/callback/route.ts`, `require.ts`, `parse.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `signature.ts`, `vitest`, `signature.ts`, `actions.int.test.ts`, `followup-progress.ts`, `preview.ts`, `attachments/limits.ts`, `followups-section.tsx`, `review-step.tsx`, `followup-view.int.test.ts`, `tick.int.test.ts`, `oauth-callback.int.test.ts`, `meter.tsx`, `contrast.test.ts`, `copy.ts`, `campaigns/page.tsx`, `recent.ts`, `(app)/page.tsx`, `cache.ts`, `status-sentence.ts`, `new/page.tsx`, `supabase-store.test.ts`, `review-controls.tsx`, `schedule.int.test.ts`, `db/server.ts`, `prepare`, `upload.int.test.ts`, `client.test.ts`, `db/followups.int.test.ts`, `add-contacts.int.test.ts`, `attention.int.test.ts`, `message-id.ts`, `highlight.ts`, `ui/page.tsx`, `ist.ts`, `my-gmail.ts`, `htmlPolicyViolations`, `gmail-status-line.tsx`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `dependencies`, `devDependencies`, `mobile.spec.ts`, `tick.ts`, `schedule.ts`, `vitest`, `upload.ts`, `draft.ts`, `withService`, `import.spec.ts`, `campaign.spec.ts`, `signature.ts`, `vitest`, `signature.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followups-section.tsx`, `followup-view.int.test.ts`, `tick.int.test.ts`, `followups.spec.ts`, `add-contacts.ts`, `ref_node_path`, `schedule.int.test.ts`, `attachments.spec.ts`, `upload.int.test.ts`, `db/followups.int.test.ts`, `add-contacts.int.test.ts`, `attention.int.test.ts`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `token.ts`, `dependencies`, `devDependencies`, `sidebar.tsx`, `campaigns/[id]/page.tsx`, `upload.ts`, `auth/callback/route.ts`, `require.ts`, `draft.ts`, `signature.ts`, `import/actions.ts`, `actions.int.test.ts`, `attachments/limits.ts`, `template/queries.ts`, `followups-section.tsx`, `review-step.tsx`, `inventory.tsx`, `mailboxes/actions.ts`, `copy.ts`, `campaigns/page.tsx`, `(app)/page.tsx`, `status-sentence.ts`, `new/page.tsx`, `review-controls.tsx`, `ui/page.tsx`, `u/layout.tsx`, `campaigns/actions.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._