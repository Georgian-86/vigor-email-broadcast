# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 340 files · ~258,226 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2440 nodes · 7455 edges · 115 communities (99 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 183 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `54643c79`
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
- Vigor Outreach — Technical Architecture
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
- home.spec.ts
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- require.ts
- routes.test.ts
- parse.ts
- draft.ts
- withService
- import.spec.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- followups-section.tsx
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
- wizard.test.tsx
- review-step.tsx
- store.ts
- signature-policy.ts
- inventory.tsx
- followup-view.int.test.ts
- connect/route.ts
- oauth-callback.int.test.ts
- campaigns/page.tsx
- followup-editor.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- PRD — Vigor Outreach (internal cold-email tool)
- preview-tabs.tsx
- copy.ts
- campaigns/page.tsx
- followup-rules.ts
- senderFor
- (app)/page.tsx
- followups-step.tsx
- ref_node_path
- attachments.int.test.ts
- cache.ts
- status-sentence.ts
- next-step-card.tsx
- supabase-store.test.ts
- assertPath
- cn
- senderFor
- schedule.int.test.ts
- upload.int.test.ts
- attachments.spec.ts
- gmail/callback/route.ts
- attention-list.test.tsx
- client.test.ts
- require.ts
- middleware.ts
- schedule-defaults.ts
- followup-progress.test.ts
- preview.int.test.ts
- ref_node_fs
- parse5
- make-fixtures.ts
- Tick (every 5 s since 0010; idle ticks exit after one cheap query)
- @playwright/test
- ui/page.tsx
- ist.ts
- next
- import-flow.tsx
- geist
- disposable-email-domains
- campaigns/actions.ts
- InternalStream
- my-gmail.ts
- @radix-ui/react-alert-dialog
- htmlPolicyViolations
- @radix-ui/react-dialog
- react-dom
- tailwind-merge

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
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Risks` --references--> `estimateSchedule()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/campaign/eta.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (115 total, 16 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.13
Nodes (25): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, dailyCap() (+17 more)

### Community 1 - "format.ts"
Cohesion: 0.15
Nodes (16): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, dayList(), FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote() (+8 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.09
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+21 more)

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
Nodes (24): AppLayout(), AppShell(), AppShellProps, Quota, ADMIN, initials(), isActive(), Logo() (+16 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.15
Nodes (11): 1. Stack, 2. System overview, 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor), Attachments: upload, cache, GC (Task 14, migration 0012) (+3 more)

### Community 18 - "mobile.spec.ts"
Cohesion: 0.09
Nodes (20): noSideScroll(), smallTouchTargets(), TOUCH_MIN, campaign(), CAMPAIGNS, Check, checkPage(), devUserId() (+12 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.08
Nodes (36): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), ATTACHMENT_FAILURE, CAMPAIGN_FACT, CAMPAIGN_STATUS, CONTACT_STATUS, DRAFTS_STAY, FAILURE_REASON, FOLLOWUP_LOCK (+28 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (44): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds() (+36 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+32 more)

### Community 22 - "tick.ts"
Cohesion: 0.04
Nodes (74): TestMailboxDeps, auditWith(), AbortReason, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, AttachmentFetcher, ChainRow (+66 more)

### Community 23 - "signature-section.tsx"
Cohesion: 0.09
Nodes (41): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview(), EmailPreviewProps (+33 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.08
Nodes (54): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+46 more)

### Community 26 - "Button"
Cohesion: 0.09
Nodes (44): class-variance-authority, lucide-react, saveContactsAction(), AddContactsForm(), EmailStep(), firstLine(), newEmailHref(), Signature (+36 more)

### Community 27 - "home.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, PEOPLE, pool, THEMES, VIEWPORTS

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.13
Nodes (24): AttachmentActionResult, SaveTemplateResult, sanitiseFilename(), collectAttachmentGarbage(), LimitCode, AttachmentStore, blobPath(), newPendingPath() (+16 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 33 - "routes.test.ts"
Cohesion: 0.15
Nodes (11): dynamic, POST(), runtime, sameOriginPost(), completeConnect, currentUser, disconnectMailbox, ENVV (+3 more)

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+5 more)

### Community 35 - "draft.ts"
Cohesion: 0.13
Nodes (23): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Risks, Rulings (decided without asking, per the owner's "no interruptions"), Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, AddContactsPage(), metadata (+15 more)

### Community 36 - "withService"
Cohesion: 0.07
Nodes (37): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table (+29 more)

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
Cohesion: 0.12
Nodes (12): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET (+4 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "followups-section.tsx"
Cohesion: 0.35
Nodes (8): FollowupsSectionProps, CreateTemplate, Switch(), SwitchProps, FollowupAccess, FollowupDraft, FollowupTemplate, CampaignMode

### Community 44 - "vitest"
Cohesion: 0.07
Nodes (33): pg, vitest, ADD_CONTACTS_MAX, D, ALL_DAYS, campaign(), q(), rows() (+25 more)

### Community 45 - "signature.ts"
Cohesion: 0.07
Nodes (43): googleapis@^191.0.0, googleapis, AuthUser, myOauthMailboxes(), revokeToken(), DisconnectDeps, disconnectMailbox(), Env (+35 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.20
Nodes (14): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+6 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.08
Nodes (45): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+37 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.15
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.16
Nodes (17): Analysis, ChainState, CountRow, ended(), FollowupStepCount, OTHER_STOP, Progress, StopKind (+9 more)

### Community 50 - "preview.ts"
Cohesion: 0.20
Nodes (8): clean(), ColumnMapping, ContactRow, NewRow, PreviewOptions, RecentBadge, sortByRow(), suppressionCandidates()

### Community 51 - "campaign/queries.ts"
Cohesion: 0.09
Nodes (30): ACCESS_RANK, AttachmentSummary, CampaignAttention, campaignAttention(), CampaignListRow, campaignPreviewContacts(), contactProgress(), ContactProgressRow (+22 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.20
Nodes (19): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+11 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.12
Nodes (27): metadata, NewCampaignPage(), Progress(), STEP_TITLE, stepperSteps(), today(), StepHeading(), isWizardStep() (+19 more)

### Community 54 - "wizard.test.tsx"
Cohesion: 0.10
Nodes (19): LEGACY_STEP, STEP_LABEL, metadata, RootLayout(), viewport, FollowupAccessNotice(), Toaster(), toastPanel (+11 more)

### Community 55 - "review-step.tsx"
Cohesion: 0.10
Nodes (36): people(), ReviewStep(), Row(), AttachmentList(), estimateSchedule(), pad(), ScheduleEstimate, seconds() (+28 more)

### Community 56 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (41): boxOffset(), boxValues(), cleanHref(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle() (+33 more)

### Community 58 - "inventory.tsx"
Cohesion: 0.15
Nodes (37): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+29 more)

### Community 59 - "followup-view.int.test.ts"
Cohesion: 0.12
Nodes (28): Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), duplicateTemplate(), saveTemplate(), TemplateLocked, TemplateNotFound (+20 more)

### Community 60 - "connect/route.ts"
Cohesion: 0.29
Nodes (9): back(), dynamic, POST(), runtime, add(), COOKIE_MAX_AGE_S, encodeCookie(), pkcePair() (+1 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.10
Nodes (26): RFC-7636, GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, decodeCookie() (+18 more)

### Community 62 - "campaigns/page.tsx"
Cohesion: 0.14
Nodes (22): CampaignsPage(), metadata, CampaignRow(), QuotaCard(), BadgeTone, campaignProgressState(), FILL, Meter() (+14 more)

### Community 63 - "followup-editor.ts"
Cohesion: 0.24
Nodes (14): FollowupsSection(), newTemplate(), addFollowupRow(), applyTemplateToAll(), FollowupDraftRow, followupTemplateOptions(), pickCreatedTemplate(), removeFollowupRow() (+6 more)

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

### Community 68 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 69 - "preview-tabs.tsx"
Cohesion: 0.37
Nodes (10): name(), PreviewTabs(), contactLabel(), TemplatePreview(), TemplatePreviewProps, Tabs, TabsContent(), TabsList() (+2 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.11
Nodes (54): TestMailboxButton(), MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+46 more)

### Community 72 - "followup-rules.ts"
Cohesion: 0.24
Nodes (9): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+1 more)

### Community 74 - "(app)/page.tsx"
Cohesion: 0.13
Nodes (21): Review Focus, Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), NoMailboxCard(), dailyLimitHelp(), firstName() (+13 more)

### Community 75 - "followups-step.tsx"
Cohesion: 0.29
Nodes (10): FollowupsPanel(), initial(), save(), Choice, FollowupsStep(), choose(), next(), toggle() (+2 more)

### Community 77 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.20
Nodes (14): campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural(), safeNextWindow() (+6 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.22
Nodes (11): resumeStep(), WIZARD_STEPS, draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), NEXT_STEP (+3 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "cn"
Cohesion: 0.11
Nodes (24): react, Disclosure(), DisclosureProps, EmptyStateProps, FieldProps, controlClasses, focusCheckedOption(), NEXT_KEYS (+16 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "upload.int.test.ts"
Cohesion: 0.16
Nodes (11): GC_AGE_MS, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction(), blob() (+3 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "gmail/callback/route.ts"
Cohesion: 0.32
Nodes (7): clear(), dynamic, GET(), done(), runtime, ConnectResult, COOKIE_NAME

### Community 89 - "attention-list.test.tsx"
Cohesion: 0.39
Nodes (4): AttentionList(), AttentionRow, failureReason(), render()

### Community 90 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 91 - "require.ts"
Cohesion: 0.39
Nodes (7): currentUser(), devUser(), endsWithDomain(), Env, resolveUser(), SessionUser, supabaseSessionUser()

### Community 92 - "middleware.ts"
Cohesion: 0.30
Nodes (8): assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, config, middleware()

### Community 93 - "schedule-defaults.ts"
Cohesion: 0.43
Nodes (6): ScheduleInput, hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults(), isAlwaysOpen()

### Community 94 - "followup-progress.test.ts"
Cohesion: 0.25
Nodes (5): ProgressInput, ProgressMessage, base, DELAYS, S0

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 97 - "parse5"
Cohesion: 0.20
Nodes (6): parse5@^7.3.0, @supabase/ssr@^0.12.7, engines, node, parse5, @supabase/ssr

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "Tick (every 5 s since 0010; idle ticks exit after one cheap query)"
Cohesion: 0.70
Nodes (5): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), followupChain(), followupCounts(), followupProgress()

### Community 100 - "@playwright/test"
Cohesion: 0.14
Nodes (6): pool, OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 102 - "ist.ts"
Cohesion: 0.30
Nodes (10): MyGmailCard(), gmailStateOf(), GmailStatusLine(), at(), APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST() (+2 more)

### Community 103 - "next"
Cohesion: 0.36
Nodes (4): next, POST(), metadata, createSupabaseServerClient()

### Community 104 - "import-flow.tsx"
Cohesion: 0.09
Nodes (30): parseUpload(), FIELDS, ImportFlow(), onFile(), readFile(), Stage, Upload, ImportContactsPage() (+22 more)

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.07
Nodes (50): RemoveSuppressionButton(), addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction() (+42 more)

### Community 109 - "my-gmail.ts"
Cohesion: 0.17
Nodes (14): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), escAttr(), escText() (+6 more)

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.16
Nodes (13): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), encoder, kb() (+5 more)

## Knowledge Gaps
- **14 isolated node(s):** `RFC-822`, `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 863 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `unsubscribe.spec.ts`, `devDependencies`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `tick.ts`, `signature-section.tsx`, `schedule.ts`, `Button`, `mx.ts`, `require.ts`, `routes.test.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `signature.ts`, `actions.int.test.ts`, `preview.ts`, `campaign/queries.ts`, `attachments/limits.ts`, `wizard.test.tsx`, `review-step.tsx`, `followup-view.int.test.ts`, `oauth-callback.int.test.ts`, `campaigns/page.tsx`, `followup-editor.ts`, `contrast.test.ts`, `copy.ts`, `campaigns/page.tsx`, `followup-rules.ts`, `(app)/page.tsx`, `ref_node_path`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `cn`, `schedule.int.test.ts`, `upload.int.test.ts`, `attention-list.test.tsx`, `client.test.ts`, `middleware.ts`, `schedule-defaults.ts`, `followup-progress.test.ts`, `preview.int.test.ts`, `ref_node_fs`, `ui/page.tsx`, `ist.ts`, `campaigns/actions.ts`, `my-gmail.ts`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-9110`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12807881773399016 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `dependencies`, `devDependencies`, `mobile.spec.ts`, `tick.ts`, `schedule.ts`, `home.spec.ts`, `upload.ts`, `draft.ts`, `withService`, `import.spec.ts`, `campaign.spec.ts`, `signature.ts`, `actions.int.test.ts`, `admin.spec.ts`, `campaign/queries.ts`, `followup-view.int.test.ts`, `followups.spec.ts`, `ref_node_path`, `attachments.int.test.ts`, `schedule.int.test.ts`, `upload.int.test.ts`, `attachments.spec.ts`, `@playwright/test`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Should `format.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14619883040935672 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `unsubscribe.spec.ts`, `dependencies`, `devDependencies`, `sidebar.tsx`, `signature-section.tsx`, `Button`, `upload.ts`, `require.ts`, `routes.test.ts`, `draft.ts`, `followups-section.tsx`, `import/actions.ts`, `actions.int.test.ts`, `attachments/limits.ts`, `template/queries.ts`, `wizard.test.tsx`, `review-step.tsx`, `inventory.tsx`, `connect/route.ts`, `campaigns/page.tsx`, `copy.ts`, `campaigns/page.tsx`, `(app)/page.tsx`, `followups-step.tsx`, `next-step-card.tsx`, `cn`, `gmail/callback/route.ts`, `require.ts`, `middleware.ts`, `ui/page.tsx`, `import-flow.tsx`, `campaigns/actions.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._