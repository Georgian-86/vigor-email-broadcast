# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 311 files · ~221,574 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2210 nodes · 6699 edges · 110 communities (96 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 146 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d1dbca8f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- review-step.tsx
- unsubscribe.spec.ts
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
- Table
- postcss.config.mjs
- candidates.ts
- template-form.tsx
- client.ts
- render.ts
- withService
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- unsubscribe.spec.ts
- campaigns/actions.ts
- import-flow.tsx
- visual.spec.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- import/actions.ts
- parse.ts
- preview.ts
- campaign-controls.tsx
- Review Focus
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- toast.tsx
- db.ts
- withUser
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- copy.ts
- followup-view.int.test.ts
- templates/actions.ts
- my-gmail.ts
- followups-section.tsx
- mx.ts
- app/layout.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- vitest
- template/queries.ts
- campaigns/[id]/page.tsx
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- PRD — Vigor Outreach (internal cold-email tool)
- htmlPolicyViolations
- db/server.ts
- suppressions/page.tsx
- senderFor
- requireUser
- draft.ts
- db/followups.int.test.ts
- followups.ts
- cache.ts
- schedule.int.test.ts
- tailwind-merge
- supabase-store.test.ts
- assertPath
- Button
- recent.ts
- upload.int.test.ts
- dailyCap
- attachments.spec.ts
- import.spec.ts
- types.ts
- client.test.ts
- oauth-callback.int.test.ts
- papaparse
- contact-picker.tsx
- senderFor
- preview.int.test.ts
- gmail-connect.spec.ts
- attachments.int.test.ts
- make-fixtures.ts
- route.int.test.ts
- add-contacts.int.test.ts
- (app)/page.tsx
- (app)/page.tsx
- UnsubCard
- inventory.tsx
- filename.ts
- store.ts
- geist
- date-fns@^4.4.0
- parse5

## God Nodes (most connected - your core abstractions)
1. `vitest` - 81 edges
2. `Button` - 75 edges
3. `cn()` - 69 edges
4. `withService()` - 65 edges
5. `Callout()` - 57 edges
6. `withUser()` - 56 edges
7. `next` - 54 edges
8. `requireUser()` - 52 edges
9. `react` - 52 edges
10. `auditWith()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (110 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (22): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+14 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.15
Nodes (20): capNote(), ReviewStep(), Row(), AttachmentList(), followupSummary(), DAY, DAY_NAMES, dayList() (+12 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.18
Nodes (15): RFC-9110, ConfirmPage(), Ctx, GET(), POST(), redirect(), text(), RFC-8058 (+7 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+22 more)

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
Cohesion: 0.18
Nodes (16): @radix-ui/react-dialog, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+8 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "Table"
Cohesion: 0.23
Nodes (25): Loading(), Unresolved(), Rows(), ContactsPage(), metadata, Loading(), metadata, TemplatesPage() (+17 more)

### Community 18 - "candidates.ts"
Cohesion: 0.16
Nodes (15): 3. Data model (Postgres), ADD_CONTACTS_MAX, Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+7 more)

### Community 19 - "template-form.tsx"
Cohesion: 0.17
Nodes (17): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+9 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (33): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds(), Env (+25 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (42): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+34 more)

### Community 22 - "withService"
Cohesion: 0.11
Nodes (24): Task 4: Engine + tick route + Test connection, audit(), auditWith(), withService(), AttachmentFetcher, checkReplies(), deferMailboxFollowups(), nextUtcMidnight() (+16 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.05
Nodes (59): dynamic, json(), maxDuration, POST(), runtime, TestMailboxDeps, AbortReason, assertTickConfig() (+51 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "unsubscribe.spec.ts"
Cohesion: 0.13
Nodes (8): pool, OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.16
Nodes (24): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+16 more)

### Community 27 - "import-flow.tsx"
Cohesion: 0.13
Nodes (22): FIELDS, Stage, Upload, name(), PreviewTabs(), Row(), Section(), UiInventory() (+14 more)

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.16
Nodes (19): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+11 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.11
Nodes (22): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+14 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.19
Nodes (15): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+7 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), InternalStream, MAX_ROWS (+6 more)

### Community 35 - "preview.ts"
Cohesion: 0.18
Nodes (9): clean(), ColumnMapping, ContactRow, NewRow, PreviewOptions, RecentBadge, Row, sortByRow() (+1 more)

### Community 36 - "campaign-controls.tsx"
Cohesion: 0.27
Nodes (10): RemoveSuppressionButton(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, ButtonProps, buttonVariants (+2 more)

### Community 37 - "Review Focus"
Cohesion: 0.12
Nodes (15): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+7 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (20): AttachmentMime, centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF (+12 more)

### Community 39 - "flagLinks"
Cohesion: 0.16
Nodes (17): cleanHref(), cleanImage(), collapse(), convert(), flagLinks(), hostOf(), isElement(), isText() (+9 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.14
Nodes (10): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "toast.tsx"
Cohesion: 0.25
Nodes (8): class-variance-authority, ToastContext, ToastInput, ToastItem, toastPanel, ToastTone, ToastView(), TONE_ICON

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (14): D, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN (+6 more)

### Community 45 - "withUser"
Cohesion: 0.10
Nodes (28): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+20 more)

### Community 46 - "schedule.ts"
Cohesion: 0.15
Nodes (30): Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), ReviewCheck, reviewCheck(), assertFollowupsRender(), assertId() (+22 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.07
Nodes (50): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), run(), run(), addSuppressionAction() (+42 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (27): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), followupCounts() (+19 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "followup-view.int.test.ts"
Cohesion: 0.36
Nodes (6): oauthBox(), q(), setup(), msg(), tpl(), mailbox()

### Community 52 - "templates/actions.ts"
Cohesion: 0.17
Nodes (23): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+15 more)

### Community 53 - "my-gmail.ts"
Cohesion: 0.22
Nodes (11): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), FlaggedLink, SIGNATURE_MAX_BYTES (+3 more)

### Community 54 - "followups-section.tsx"
Cohesion: 0.12
Nodes (36): FollowupsPanel(), initial(), save(), next(), FollowupAccessNotice(), FollowupsSection(), toggle(), FollowupsSectionProps (+28 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.15
Nodes (14): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, SidebarProps (+6 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (38): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+30 more)

### Community 58 - "UiInventory"
Cohesion: 0.24
Nodes (23): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+15 more)

### Community 59 - "mime.ts"
Cohesion: 0.08
Nodes (42): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview(), EmailPreviewProps (+34 more)

### Community 60 - "vitest"
Cohesion: 0.21
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 61 - "template/queries.ts"
Cohesion: 0.21
Nodes (14): metadata, TemplatePage(), listIn(), listTemplateAttachments(), mailboxDomain(), getTemplate(), PreviewContact, previewContacts() (+6 more)

### Community 62 - "campaigns/[id]/page.tsx"
Cohesion: 0.12
Nodes (23): CampaignPage(), metadata, STATUS_ORDER, CampaignsPage(), metadata, BadgeTone, FILL, Meter() (+15 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.16
Nodes (10): duplicateTemplate(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError, TemplateFieldErrors, TPL, tpl() (+2 more)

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
Cohesion: 0.06
Nodes (55): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+47 more)

### Community 69 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "db/server.ts"
Cohesion: 0.13
Nodes (12): pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+4 more)

### Community 72 - "suppressions/page.tsx"
Cohesion: 0.18
Nodes (16): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), QuotaCard(), Badge() (+8 more)

### Community 74 - "requireUser"
Cohesion: 0.17
Nodes (15): AddContactsPage(), metadata, ImportFlow(), check(), fullMapping(), onFile(), save(), readFile() (+7 more)

### Community 75 - "draft.ts"
Cohesion: 0.20
Nodes (19): AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), isId(), listAddableContacts(), lockDraft(), parseSchedule() (+11 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "followups.ts"
Cohesion: 0.24
Nodes (14): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS, validateFollowupSteps() (+6 more)

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.21
Nodes (9): submit(), ALL_DAYS, draft(), ENV, messages(), q(), status(), tickDeps() (+1 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.11
Nodes (14): BUCKET, SEND_MEDIA_OPTS, ALLOWED, handle(), json(), notFound(), objects, Seen (+6 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.09
Nodes (47): lucide-react, next, react-dom, TestMailboxButton(), saveContactsAction(), AddContactsForm(), ContactsStep(), next() (+39 more)

### Community 84 - "recent.ts"
Cohesion: 0.20
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 85 - "upload.int.test.ts"
Cohesion: 0.18
Nodes (9): GC_AGE_MS, blob(), q(), sha(), lock(), q(), upload(), tpl() (+1 more)

### Community 86 - "dailyCap"
Cohesion: 0.16
Nodes (14): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), MailboxPacingInput, utcDay() (+6 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "types.ts"
Cohesion: 0.15
Nodes (12): AppEvent, Attachment, Campaign, CampaignContact, CampaignStep, Contact, ContactStatus, Mailbox (+4 more)

### Community 90 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 91 - "oauth-callback.int.test.ts"
Cohesion: 0.06
Nodes (46): googleapis, ForbiddenError, GmailConfigError, NO_RETRY, COOKIE_MAX_AGE_S, revokeToken(), DisconnectDeps, disconnectMailbox() (+38 more)

### Community 92 - "papaparse"
Cohesion: 0.20
Nodes (6): papaparse@^5.7.1, @radix-ui/react-tooltip@^1.4.2, engines, node, papaparse, @radix-ui/react-tooltip

### Community 93 - "contact-picker.tsx"
Cohesion: 0.36
Nodes (5): Checkbox(), ContactPicker(), daysAgo(), PickerContact, recentBadge()

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 97 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 100 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 101 - "(app)/page.tsx"
Cohesion: 0.25
Nodes (10): metadata, OverviewPage(), Stat(), StatGroup(), StatProps, myOauthMailboxes(), GmailNotice, gmailNotice() (+2 more)

### Community 102 - "(app)/page.tsx"
Cohesion: 0.53
Nodes (6): MyGmailCard(), APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatTimeIST()

### Community 103 - "UnsubCard"
Cohesion: 0.60
Nodes (3): DonePage(), metadata, UnsubCard()

### Community 104 - "inventory.tsx"
Cohesion: 0.12
Nodes (22): react, CHOICES, CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), ROWS, Dropzone() (+14 more)

### Community 106 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 791 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `review-step.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `template-form.tsx`, `client.ts`, `render.ts`, `tick.int.test.ts`, `import-flow.tsx`, `auth/callback/route.ts`, `preview.ts`, `campaign-controls.tsx`, `sniff.test.ts`, `import.test.ts`, `db.ts`, `withUser`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `copy.ts`, `followup-view.int.test.ts`, `templates/actions.ts`, `my-gmail.ts`, `followups-section.tsx`, `mx.ts`, `mime.ts`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `htmlPolicyViolations`, `db/server.ts`, `db/followups.int.test.ts`, `followups.ts`, `cache.ts`, `schedule.int.test.ts`, `supabase-store.test.ts`, `Button`, `recent.ts`, `upload.int.test.ts`, `dailyCap`, `client.test.ts`, `oauth-callback.int.test.ts`, `preview.int.test.ts`, `attachments.int.test.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`, `(app)/page.tsx`, `(app)/page.tsx`, `inventory.tsx`, `filename.ts`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `package.json`, `devDependencies`, `candidates.ts`, `withService`, `tick.int.test.ts`, `unsubscribe.spec.ts`, `upload.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followup-view.int.test.ts`, `vitest`, `followup-checks.int.test.ts`, `followups.spec.ts`, `draft.ts`, `db/followups.int.test.ts`, `followups.ts`, `schedule.int.test.ts`, `upload.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `oauth-callback.int.test.ts`, `gmail-connect.spec.ts`, `attachments.int.test.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `withService()` connect `withService` to `Table`, `candidates.ts`, `tick.int.test.ts`, `campaigns/actions.ts`, `upload.ts`, `auth/callback/route.ts`, `import/actions.ts`, `preview.ts`, `Review Focus`, `withUser`, `actions.int.test.ts`, `my-gmail.ts`, `app/layout.tsx`, `require.ts`, `db/server.ts`, `suppressions/page.tsx`, `recent.ts`, `upload.int.test.ts`, `oauth-callback.int.test.ts`, `(app)/page.tsx`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._