# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 331 files · ~247,322 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2357 nodes · 7191 edges · 112 communities (103 shown, 9 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 180 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ff39763f`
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
- mime.ts
- postcss.config.mjs
- followups.ts
- campaigns/[id]/page.tsx
- client.ts
- render.ts
- tick.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- pg
- templates/actions.ts
- dailyCap
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- inventory.tsx
- parse.ts
- followup-view.int.test.ts
- client.test.ts
- Tick (every 5 s since 0010; idle ticks exit after one cheap query)
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- oauth-callback.int.test.ts
- pg
- Vigor Outreach — Technical Architecture
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- campaign/queries.ts
- attachments/limits.ts
- template/queries.ts
- followup-editor.ts
- signature.ts
- app/layout.tsx
- signature-policy.ts
- suppression-tools.tsx
- email-preview.tsx
- vitest
- connect.ts
- Meter
- withUser
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- campaigns/actions.ts
- copy.ts
- campaigns/page.tsx
- Callout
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
- Button
- senderFor
- schedule.int.test.ts
- db/server.ts
- attachments.spec.ts
- PRD — Vigor Outreach (internal cold-email tool)
- types.ts
- toast.tsx
- template-editor.tsx
- campaign-controls.tsx
- login/page.tsx
- toHtml
- preview.int.test.ts
- (app)/page.tsx
- Sender
- make-fixtures.ts
- route.int.test.ts
- @playwright/test
- add-contacts.int.test.ts
- ist.ts
- deps
- template-form.tsx
- store.ts
- import/actions.ts
- InternalStream
- my-gmail.ts
- add/page.tsx
- htmlPolicyViolations
- convert

## God Nodes (most connected - your core abstractions)
1. `vitest` - 91 edges
2. `cn()` - 73 edges
3. `Button` - 73 edges
4. `withService()` - 67 edges
5. `withUser()` - 61 edges
6. `react` - 58 edges
7. `Callout()` - 57 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (112 total, 9 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (20): date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S, DOMAIN_DAILY_CAP_DEFAULT (+12 more)

### Community 1 - "format.ts"
Cohesion: 0.19
Nodes (12): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote(), RECENT_PREFIX (+4 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.09
Nodes (23): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+15 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0 (+27 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (31): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+23 more)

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
Cohesion: 0.15
Nodes (17): @radix-ui/react-dialog@^1.3.2, @radix-ui/react-dialog, AppLayout(), AppShell(), AppShellProps, Quota, ADMIN, initials() (+9 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "mime.ts"
Cohesion: 0.19
Nodes (17): isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText(), hasLineBreak(), MAX_ENCODED_BYTES (+9 more)

### Community 18 - "followups.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+7 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.08
Nodes (43): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), CampaignPage(), metadata, STATUS_ORDER, AttentionList(), gmailStateFromAccess(), BadgeTone, CAMPAIGN (+35 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (42): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env, fromAddress() (+34 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (41): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+33 more)

### Community 22 - "tick.ts"
Cohesion: 0.07
Nodes (32): MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config (+24 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.07
Nodes (34): Task 10: Engine tick (claim → check → render → send → record), dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS (+26 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "pg"
Cohesion: 0.14
Nodes (3): pool, pool, pg

### Community 26 - "templates/actions.ts"
Cohesion: 0.20
Nodes (13): AttachmentActionResult, SaveTemplateResult, TemplateAttachment, duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY, lockedCopy(), saveTemplate() (+5 more)

### Community 27 - "dailyCap"
Cohesion: 0.18
Nodes (13): Risks, estimateSchedule(), pad(), ScheduleEstimate, seconds(), HomeSummary, homeSummary(), warmupWeek() (+5 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.14
Nodes (21): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 33 - "inventory.tsx"
Cohesion: 0.11
Nodes (35): name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS (+27 more)

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+5 more)

### Community 35 - "followup-view.int.test.ts"
Cohesion: 0.18
Nodes (12): followupAccess(), person(), q(), oauthBox(), q(), setup(), msg(), tpl() (+4 more)

### Community 36 - "client.test.ts"
Cohesion: 0.06
Nodes (32): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+24 more)

### Community 37 - "Tick (every 5 s since 0010; idle ticks exit after one cheap query)"
Cohesion: 0.20
Nodes (11): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), followupChain(), FollowupCounts, followupCounts(), followupProgress(), ProgressInput, ProgressMessage (+3 more)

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
Cohesion: 0.14
Nodes (10): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "oauth-callback.int.test.ts"
Cohesion: 0.08
Nodes (31): ForbiddenError, encodeCookie(), myOauthMailboxes(), revokeToken(), DisconnectDeps, disconnectMailbox(), dropStoredScope(), Env (+23 more)

### Community 44 - "pg"
Cohesion: 0.12
Nodes (17): D, q(), steps(), MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage() (+9 more)

### Community 45 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.15
Nodes (11): 1. Stack, 2. System overview, 4. Sending engine, 6. Security, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor), Attachments: upload, cache, GC (Task 14, migration 0012) (+3 more)

### Community 46 - "schedule.ts"
Cohesion: 0.15
Nodes (31): 3. Data model (Postgres), addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal (+23 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.08
Nodes (52): AddMailboxResult, FORBIDDEN, testMailboxAction(), TestMailboxButton(), run(), addSuppressionAction(), Fail, fail() (+44 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.15
Nodes (18): Analysis, ChainState, CountRow, ended(), FollowupStepCount, OTHER_STOP, Progress, StopKind (+10 more)

### Community 50 - "preview.ts"
Cohesion: 0.20
Nodes (10): buildImportPreview(), clean(), ContactRow, ImportPreview, NewRow, PreviewOptions, RecentBadge, Row (+2 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.11
Nodes (26): ACCESS_RANK, AttachmentSummary, CampaignAttention, campaignAttention(), CampaignListRow, contactProgress(), ContactProgressRow, FollowupSummaryRow (+18 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.18
Nodes (21): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+13 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.18
Nodes (16): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate(), mailboxSignature() (+8 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.13
Nodes (35): saveTemplateStepAction(), FollowupsPanel(), initial(), save(), TemplateStep(), next(), FollowupsSection(), toggle() (+27 more)

### Community 55 - "signature.ts"
Cohesion: 0.14
Nodes (19): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), NO_RETRY, isUuid(), signatureResultCopy(), Env (+11 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.17
Nodes (9): geist@^1.9.2, geist, metadata, RootLayout(), viewport, parseTheme(), getTheme(), Theme (+1 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "suppression-tools.tsx"
Cohesion: 0.26
Nodes (24): addMailboxAction(), changeAuthModeAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run(), STATUS_OPTIONS (+16 more)

### Community 59 - "email-preview.tsx"
Cohesion: 0.20
Nodes (17): 5. Deliverability ("spam reducer") — layers, SignatureSection(), toggle(), EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument() (+9 more)

### Community 60 - "vitest"
Cohesion: 0.24
Nodes (5): vitest, files(), root, scanned, TOKEN_SOURCE

### Community 61 - "connect.ts"
Cohesion: 0.09
Nodes (27): RFC-7636, decodeKey(), GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError (+19 more)

### Community 62 - "Meter"
Cohesion: 0.23
Nodes (11): CampaignRow(), QuotaCard(), campaignProgressState(), FILL, Meter(), MeterProps, meterTone(), PROGRESS_FILL (+3 more)

### Community 63 - "withUser"
Cohesion: 0.13
Nodes (30): Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact (+22 more)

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
Cohesion: 0.31
Nodes (8): dynamic, json(), maxDuration, POST(), runtime, storeFromEnv(), cronAuthorised(), digest()

### Community 68 - "require.ts"
Cohesion: 0.10
Nodes (27): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+19 more)

### Community 69 - "campaigns/actions.ts"
Cohesion: 0.21
Nodes (9): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+1 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.16
Nodes (36): MailboxesPage(), SuppressionsPage(), Loading(), CampaignsPage(), metadata, ImportFlow(), Rows(), ContactsPage() (+28 more)

### Community 72 - "Callout"
Cohesion: 0.09
Nodes (47): next, saveModeAction(), AddContactsForm(), add(), ContactsStep(), next(), ModeStep(), next() (+39 more)

### Community 74 - "Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow"
Cohesion: 0.18
Nodes (11): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Review Focus, Rulings (decided without asking, per the owner's "no interruptions"), Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts) (+3 more)

### Community 75 - "prepare"
Cohesion: 0.20
Nodes (11): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback, isVerifiedMessageId() (+3 more)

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
Cohesion: 0.18
Nodes (17): campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural(), ProgressUnit (+9 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.25
Nodes (10): react-dom, draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), ConnectGmailForm(), READY (+2 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.11
Nodes (29): lucide-react, react, CHOICES, FIELDS, Stage, Upload, AppError(), ReconnectToImport() (+21 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.14
Nodes (10): Task 11: Templates & campaign builder UI, FollowupStepTemplate, UnresolvedPlaceholders, ALL_DAYS, draft(), ENV, messages(), q() (+2 more)

### Community 86 - "db/server.ts"
Cohesion: 0.14
Nodes (13): GC_AGE_MS, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+5 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 89 - "types.ts"
Cohesion: 0.09
Nodes (29): metadata, STATUS, metadata, REASON, listMailboxes(), listOwners(), listSuppressions(), MailboxRow (+21 more)

### Community 90 - "toast.tsx"
Cohesion: 0.22
Nodes (10): class-variance-authority, ToastContext, Toaster(), ToastInput, ToastItem, toastPanel, ToastTone, ToastView() (+2 more)

### Community 91 - "template-editor.tsx"
Cohesion: 0.31
Nodes (5): MARK, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 92 - "campaign-controls.tsx"
Cohesion: 0.14
Nodes (32): RemoveSuppressionButton(), addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction() (+24 more)

### Community 93 - "login/page.tsx"
Cohesion: 0.40
Nodes (4): LoginButton(), ERRORS, LoginPage(), metadata

### Community 94 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "(app)/page.tsx"
Cohesion: 0.10
Nodes (25): ImportContactsPage(), maxDuration, metadata, MyGmailCard(), NoMailboxCard(), dailyLimitHelp(), firstName(), HomePage() (+17 more)

### Community 97 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 100 - "@playwright/test"
Cohesion: 0.07
Nodes (19): OUT, PEOPLE, pool, THEMES, VIEWPORTS, FIXTURE, OUT, pool (+11 more)

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.32
Nodes (10): at(), scheduleZoneDefaults(), APP_TIME_ZONE, asDate(), formatDateTimeIST(), formatDayIST(), formatTimeIST(), formatWhenIST() (+2 more)

### Community 104 - "template-form.tsx"
Cohesion: 0.12
Nodes (21): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save() (+13 more)

### Community 106 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 107 - "import/actions.ts"
Cohesion: 0.14
Nodes (19): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+11 more)

### Community 109 - "my-gmail.ts"
Cohesion: 0.23
Nodes (10): SignatureSectionProps, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), FlaggedLink, SIGNATURE_MAX_BYTES, CO (+2 more)

### Community 110 - "add/page.tsx"
Cohesion: 0.50
Nodes (4): AddContactsPage(), metadata, ELIGIBLE_LIMIT, getCampaign()

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-5322`, `RFC-822`, `RFC-5322`, `RFC-9110`, `RFC-8058` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 829 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `unsubscribe.spec.ts`, `devDependencies`, `mime.ts`, `followups.ts`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `tick.int.test.ts`, `pg`, `dailyCap`, `mx.ts`, `upload.ts`, `auth/callback/route.ts`, `inventory.tsx`, `followup-view.int.test.ts`, `client.test.ts`, `Tick (every 5 s since 0010; idle ticks exit after one cheap query)`, `sniff.test.ts`, `import.test.ts`, `oauth-callback.int.test.ts`, `pg`, `actions.int.test.ts`, `preview.ts`, `attachments/limits.ts`, `followup-editor.ts`, `signature.ts`, `email-preview.tsx`, `connect.ts`, `Meter`, `withUser`, `contrast.test.ts`, `require.ts`, `campaigns/actions.ts`, `copy.ts`, `prepare`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `Button`, `schedule.int.test.ts`, `db/server.ts`, `template-editor.tsx`, `preview.int.test.ts`, `(app)/page.tsx`, `route.int.test.ts`, `add-contacts.int.test.ts`, `ist.ts`, `template-form.tsx`, `my-gmail.ts`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13768115942028986 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `devDependencies`, `followups.ts`, `tick.ts`, `tick.int.test.ts`, `templates/actions.ts`, `upload.ts`, `followup-view.int.test.ts`, `campaign.spec.ts`, `oauth-callback.int.test.ts`, `pg`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `signature.ts`, `withUser`, `followups.spec.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `db/server.ts`, `attachments.spec.ts`, `route.int.test.ts`, `@playwright/test`, `add-contacts.int.test.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09411764705882353 - nodes in this community are weakly interconnected._