# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 332 files · ~248,138 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2361 nodes · 7209 edges · 107 communities (97 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 180 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ee4ad045`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- review-step.tsx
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
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- followup-checks.int.test.ts
- middleware.ts
- tick/route.ts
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
- oauth-callback.int.test.ts
- pg
- tooltip.tsx
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- campaign/queries.ts
- attachments/limits.ts
- template/queries.ts
- followup-editor.ts
- cleanStyle
- followups.test.tsx
- signature-policy.ts
- UiInventory
- jszip
- pool-config.ts
- oauth-callback.int.test.ts
- Meter
- withUser
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- message-id.ts
- campaigns/actions.ts
- copy.ts
- campaigns/page.tsx
- Button
- senderFor
- Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow
- prepare
- db/followups.int.test.ts
- attachments.int.test.ts
- cache.ts
- status-sentence.ts
- next-step-card.tsx
- supabase-store.test.ts
- assertPath
- gmail-status-line.tsx
- senderFor
- schedule.int.test.ts
- gc.int.test.ts
- attachments.spec.ts
- PRD — Vigor Outreach (internal cold-email tool)
- types.ts
- tailwind-merge
- template-editor.tsx
- ui/page.tsx
- u/layout.tsx
- preview.int.test.ts
- (app)/page.tsx
- Sender
- make-fixtures.ts
- @playwright/test
- add-contacts.int.test.ts
- ist.ts
- template-form.tsx
- new/page.tsx
- InternalStream
- signature-policy.test.ts
- htmlPolicyViolations
- convert

## God Nodes (most connected - your core abstractions)
1. `vitest` - 92 edges
2. `cn()` - 73 edges
3. `Button` - 73 edges
4. `withService()` - 67 edges
5. `withUser()` - 61 edges
6. `react` - 59 edges
7. `Callout()` - 57 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Risks` --references--> `estimateSchedule()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/campaign/eta.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (107 total, 10 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (32): date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN, assertTimezone(), canSend() (+24 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.12
Nodes (26): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, scheduleAction(), capNote(), ReviewStep(), Row(), ScheduleButton(), schedule(), FollowupAccessNotice() (+18 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.08
Nodes (30): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+22 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, geist@^1.9.2, googleapis@^191.0.0, lucide-react@^1.88.0 (+24 more)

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
Cohesion: 0.11
Nodes (29): AppLayout(), AppShell(), AppShellProps, Quota, QuotaCard(), ADMIN, initials(), isActive() (+21 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "signature-section.tsx"
Cohesion: 0.07
Nodes (48): nodemailer@^10.6.3, nodemailer, refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle() (+40 more)

### Community 18 - "followups.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+7 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.09
Nodes (31): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), BadgeTone, CAMPAIGN, HELP_STATUSES, MESSAGE, Spec, StatusBadgeProps, ATTACHMENT_FAILURE (+23 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (43): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env (+35 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+32 more)

### Community 22 - "tick.ts"
Cohesion: 0.08
Nodes (28): AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, deferMailboxFollowups(), Env (+20 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (25): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+17 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "followup-checks.int.test.ts"
Cohesion: 0.18
Nodes (9): ReviewCheck, reviewCheck(), assertSendableFollowup(), assertSendableTemplate(), checkRender(), followupBody(), FollowupStepTemplate, stepLabel() (+1 more)

### Community 26 - "middleware.ts"
Cohesion: 0.22
Nodes (11): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+3 more)

### Community 27 - "tick/route.ts"
Cohesion: 0.22
Nodes (11): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), emptyResult(), hasDueWork() (+3 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.12
Nodes (21): collectAttachmentGarbage(), AttachmentStore, blobPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.16
Nodes (15): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+7 more)

### Community 33 - "inventory.tsx"
Cohesion: 0.10
Nodes (36): name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS (+28 more)

### Community 34 - "parse.ts"
Cohesion: 0.21
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, ImportErrorCode, inflateWithinBudget(), MAX_ROWS (+6 more)

### Community 35 - "followup-view.int.test.ts"
Cohesion: 0.18
Nodes (20): Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), contactProgress(), followupSummaryRows(), toDates(), inCampaign() (+12 more)

### Community 36 - "client.test.ts"
Cohesion: 0.05
Nodes (33): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table (+25 more)

### Community 37 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.08
Nodes (23): sanitiseFilename(), ATTACHMENT_TYPES, AttachmentMime, DOCX_MIME, centralDirectory(), createSniffer(), docx(), scan() (+15 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.17
Nodes (10): Task 6: Contacts import flow + suppression check (UI + server action), disposable-email-domains@^1.0.62, disposable-email-domains, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping() (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (31): googleapis, ForbiddenError, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, loadAuths(), saveConnection() (+23 more)

### Community 44 - "pg"
Cohesion: 0.10
Nodes (25): pg, vitest, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), D, person(), q() (+17 more)

### Community 45 - "tooltip.tsx"
Cohesion: 0.31
Nodes (5): AttentionList(), StatusBadge(), AttentionRow, failureReason(), render()

### Community 46 - "schedule.ts"
Cohesion: 0.13
Nodes (30): 3. Data model (Postgres), BAD_MAPPING, ConfirmResult, Failure, UploadInfo, auditWith(), addContactsToCampaign(), AddRefusal (+22 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.08
Nodes (42): AddMailboxResult, FORBIDDEN, Fail, FORBIDDEN, AdminValidationError, addMailbox(), AddMailboxInput, AUTH_MODES (+34 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.10
Nodes (10): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+2 more)

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (27): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), followupCounts() (+19 more)

### Community 50 - "preview.ts"
Cohesion: 0.17
Nodes (11): GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ContactRow, InvalidReason, NewRow, PreviewOptions, RecentBadge (+3 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.13
Nodes (16): ACCESS_RANK, AttachmentSummary, CampaignAttention, CampaignListRow, CampaignView, ContactProgressRow, FollowupSummaryRow, FollowupView (+8 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.18
Nodes (23): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+15 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.18
Nodes (16): MailboxRow, MailboxOauthStatus, MyGmailMailbox, myOauthMailboxes(), READONLY_SCOPE, CleanSignature, cleanSignature(), mailboxDomain() (+8 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.16
Nodes (28): saveFollowupsAction(), FollowupsPanel(), initial(), save(), FollowupsSection(), newTemplate(), toggle(), FollowupsSectionProps (+20 more)

### Community 55 - "cleanStyle"
Cohesion: 0.20
Nodes (10): boxOffset(), boxValues(), cleanImageStyle(), cleanStyle(), declarations(), imageCssSize(), imagePx(), opaqueBackground() (+2 more)

### Community 56 - "followups.test.tsx"
Cohesion: 0.16
Nodes (11): metadata, RootLayout(), viewport, Toaster(), toastPanel, ToastView(), TooltipProvider(), render() (+3 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (28): cleanImageSrc(), CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, escAttr(), escText(), FONT_SIZE_KEYWORDS (+20 more)

### Community 58 - "UiInventory"
Cohesion: 0.12
Nodes (49): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+41 more)

### Community 59 - "jszip"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 60 - "pool-config.ts"
Cohesion: 0.40
Nodes (4): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.05
Nodes (60): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+52 more)

### Community 62 - "Meter"
Cohesion: 0.20
Nodes (12): CampaignRow(), campaignProgressState(), FILL, Meter(), MeterProps, meterTone(), PROGRESS_FILL, HomeCampaignRow (+4 more)

### Community 63 - "withUser"
Cohesion: 0.19
Nodes (19): LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, eligibleRows(), isId() (+11 more)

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

### Community 68 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 69 - "campaigns/actions.ts"
Cohesion: 0.12
Nodes (20): AddContactsActionResult, Done, Failure, recentContactsAction(), SaveFollowupsResult, ScheduleResult, PREVIEW_UNAVAILABLE, AddContactsResult (+12 more)

### Community 70 - "copy.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.11
Nodes (57): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+49 more)

### Community 72 - "Button"
Cohesion: 0.10
Nodes (47): class-variance-authority, lucide-react, next, react, addContactsAction(), saveContactsAction(), saveModeAction(), saveTemplateStepAction() (+39 more)

### Community 74 - "Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow"
Cohesion: 0.17
Nodes (12): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Review Focus, Risks, Rulings (decided without asking, per the owner's "no interruptions"), Task 2: Home that tells you what to do next, Task 5: Mobile that works (+4 more)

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
Cohesion: 0.19
Nodes (16): campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural(), safeNextWindow() (+8 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.19
Nodes (13): react-dom@19.1.0, react-dom, draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), NoMailboxCard() (+5 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.10
Nodes (23): dynamic, PUT(), runtime, assertPath(), Env, isNotFound(), isPendingPath(), isPendingPathFor() (+15 more)

### Community 83 - "gmail-status-line.tsx"
Cohesion: 0.39
Nodes (5): MyGmailCard(), gmailStateOf(), GmailStatusLine(), LOOK, Disclosure()

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.19
Nodes (14): Task 11: Templates & campaign builder UI, assertId(), CampaignError, cancelCampaign(), lockCampaign(), pauseCampaign(), resumeCampaign(), ALL_DAYS (+6 more)

### Community 86 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (24): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+16 more)

### Community 89 - "types.ts"
Cohesion: 0.15
Nodes (12): AppEvent, Attachment, Campaign, CampaignContact, CampaignStep, Contact, ContactStatus, Mailbox (+4 more)

### Community 90 - "tailwind-merge"
Cohesion: 0.33
Nodes (4): tailwind-merge@^3.7.3, engines, node, tailwind-merge

### Community 91 - "template-editor.tsx"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 95 - "preview.int.test.ts"
Cohesion: 0.21
Nodes (10): buildImportPreview(), clean(), ColumnMapping, sortByRow(), daysAgo(), mapping, noAddr(), preview() (+2 more)

### Community 96 - "(app)/page.tsx"
Cohesion: 0.20
Nodes (13): dailyLimitHelp(), firstName(), HomePage(), metadata, DAILY_LIMIT_TOTAL(), GLOSSARY_TOOLTIP, IST_NOTE, WARMUP_HELP() (+5 more)

### Community 97 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 100 - "@playwright/test"
Cohesion: 0.06
Nodes (13): pool, OUT, PEOPLE, pool, THEMES, VIEWPORTS, OUT, THEMES (+5 more)

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.29
Nodes (11): at(), day(), scheduleZoneDefaults(), APP_TIME_ZONE, asDate(), formatDateTimeIST(), formatDayIST(), formatTimeIST() (+3 more)

### Community 104 - "template-form.tsx"
Cohesion: 0.10
Nodes (31): duplicateTemplateAction(), saveTemplateAction(), metadata, TemplatePage(), Draft, htmlToText(), kb(), TemplateForm() (+23 more)

### Community 107 - "new/page.tsx"
Cohesion: 0.06
Nodes (55): cancelAction(), createDraftAction(), pauseAction(), refresh(), resumeAction(), run(), saveScheduleAction(), AddContactsPage() (+47 more)

### Community 109 - "signature-policy.test.ts"
Cohesion: 0.29
Nodes (6): parse5@^7.3.0, parse5, SIGNATURE_MAX_BYTES, CO, ok(), okCo()

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-5322`, `RFC-822`, `RFC-5322`, `RFC-9110`, `RFC-8058` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 831 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `pg` to `pacing.ts`, `review-step.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `signature-section.tsx`, `followups.ts`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `tick.int.test.ts`, `followup-checks.int.test.ts`, `middleware.ts`, `mx.ts`, `upload.ts`, `require.ts`, `followup-view.int.test.ts`, `client.test.ts`, `sniff.test.ts`, `import.test.ts`, `oauth-callback.int.test.ts`, `tooltip.tsx`, `actions.int.test.ts`, `followup-progress.ts`, `preview.ts`, `attachments/limits.ts`, `followup-editor.ts`, `followups.test.tsx`, `jszip`, `pool-config.ts`, `oauth-callback.int.test.ts`, `Meter`, `withUser`, `contrast.test.ts`, `message-id.ts`, `campaigns/actions.ts`, `copy.ts`, `Button`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `gmail-status-line.tsx`, `schedule.int.test.ts`, `gc.int.test.ts`, `template-editor.tsx`, `ui/page.tsx`, `preview.int.test.ts`, `(app)/page.tsx`, `@playwright/test`, `add-contacts.int.test.ts`, `ist.ts`, `template-form.tsx`, `signature-policy.test.ts`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `unsubscribe.spec.ts`, `dependencies`, `devDependencies`, `followups.ts`, `tick.ts`, `tick.int.test.ts`, `followup-checks.int.test.ts`, `upload.ts`, `followup-view.int.test.ts`, `import.spec.ts`, `campaign.spec.ts`, `oauth-callback.int.test.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `pool-config.ts`, `oauth-callback.int.test.ts`, `withUser`, `followups.spec.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `gc.int.test.ts`, `attachments.spec.ts`, `@playwright/test`, `add-contacts.int.test.ts`, `template-form.tsx`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `review-step.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._