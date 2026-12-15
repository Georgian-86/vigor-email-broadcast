# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 313 files · ~224,224 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .csv 4, (none) 3, .example 1)

## Summary
- 2219 nodes · 6725 edges · 112 communities (98 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 147 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `810f456c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- format.ts
- unsubscribe.spec.ts
- Vigor Outreach
- package.json
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- oauth.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- mailboxes.ts
- oauth-callback.int.test.ts
- client.ts
- render.ts
- withService
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- @playwright/test
- campaigns/actions.ts
- followups-section.tsx
- visual.spec.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- import/actions.ts
- parse.ts
- withService
- Button
- Sender
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- oauth-store.ts
- db.ts
- withUser
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- copy.ts
- email-preview.tsx
- templates/actions.ts
- template/queries.ts
- followup-editor.ts
- mx.ts
- sidebar.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- vitest
- reply-check.test.ts
- badge.tsx
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- PRD — Vigor Outreach (internal cold-email tool)
- oauthSenderFor
- db/server.ts
- PRD — Vigor Outreach (internal cold-email tool)
- senderFor
- cleanImage
- draft.ts
- db/followups.int.test.ts
- followups.ts
- cache.ts
- schedule.int.test.ts
- import/limits.test.ts
- supabase-store.test.ts
- assertPath
- Button
- recent.ts
- highlight.ts
- dailyCap
- attachments.spec.ts
- import.spec.ts
- types.ts
- client.test.ts
- signature.ts
- papaparse
- seed
- senderFor
- preview.int.test.ts
- message-id.ts
- attachments.int.test.ts
- make-fixtures.ts
- convert
- add-contacts.int.test.ts
- result-copy.ts
- (app)/page.tsx
- InternalStream
- cn
- u/layout.tsx
- store.ts
- deps
- @radix-ui/react-toast
- cleanSignature
- react-dom
- engines

## God Nodes (most connected - your core abstractions)
1. `vitest` - 82 edges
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
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (112 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (24): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+16 more)

### Community 1 - "format.ts"
Cohesion: 0.20
Nodes (12): DAY, DAY_NAMES, FOLLOWUP_NOTES, followupStopReason(), hhmm(), messageNote(), queuedNote(), RECENT_PREFIX (+4 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.08
Nodes (27): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+19 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0 (+18 more)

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

### Community 13 - "oauth.ts"
Cohesion: 0.10
Nodes (24): RFC-7636, Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env (+16 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.12
Nodes (51): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+43 more)

### Community 18 - "mailboxes.ts"
Cohesion: 0.14
Nodes (21): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+13 more)

### Community 19 - "oauth-callback.int.test.ts"
Cohesion: 0.12
Nodes (21): CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, COOKIE_MAX_AGE_S, decodeCookie(), Env (+13 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (30): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds(), Env (+22 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+31 more)

### Community 22 - "withService"
Cohesion: 0.13
Nodes (20): Task 4: Engine + tick route + Test connection, auditWith(), AttachmentFetcher, checkReplies(), deferMailboxFollowups(), nextUtcMidnight(), parkForReconnect(), permanentFetchFailure() (+12 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.05
Nodes (45): Task 10: Engine tick (claim → check → render → send → record), AbortReason, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, ChainRow, ClaimedRow, Config, DEFAULT_DEADLINE_MS (+37 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (23): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+15 more)

### Community 27 - "followups-section.tsx"
Cohesion: 0.18
Nodes (16): FollowupsPanel(), save(), TemplateStep(), next(), FollowupsSectionProps, CreateTemplate, Switch(), SwitchProps (+8 more)

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.14
Nodes (26): metadata, TemplatePage(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+18 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.10
Nodes (23): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+15 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.07
Nodes (46): 3. Data model (Postgres), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+38 more)

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+5 more)

### Community 35 - "withService"
Cohesion: 0.16
Nodes (18): dynamic, json(), maxDuration, POST(), runtime, audit(), withService(), assertTickConfig() (+10 more)

### Community 36 - "Button"
Cohesion: 0.14
Nodes (22): lucide-react, DisconnectGmailButton(), AppError(), MyGmailCard(), NoMailboxCard(), metadata, OverviewPage(), ReconnectToImport() (+14 more)

### Community 37 - "Sender"
Cohesion: 0.14
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode), TestMailboxDeps, classifySendError() (+4 more)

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
Cohesion: 0.20
Nodes (6): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "oauth-store.ts"
Cohesion: 0.20
Nodes (11): ForbiddenError, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, decryptToken(), encryptToken(), Env (+3 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (18): D, ENV, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+10 more)

### Community 45 - "withUser"
Cohesion: 0.09
Nodes (39): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+31 more)

### Community 46 - "schedule.ts"
Cohesion: 0.16
Nodes (23): Task 11: Templates & campaign builder UI, assertFollowupsRender(), assertId(), assertRenders(), assertSendableFollowup(), assertSendableTemplate(), CampaignError, CampaignErrorCode (+15 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.12
Nodes (26): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+18 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (26): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+18 more)

### Community 50 - "copy.ts"
Cohesion: 0.25
Nodes (7): GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, InvalidReason, SuppressedReason

### Community 51 - "email-preview.tsx"
Cohesion: 0.25
Nodes (14): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml(), sentHtml(), Sig (+6 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.14
Nodes (26): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), duplicateTemplateAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, duplicate() (+18 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.15
Nodes (15): SignatureSectionProps, MailboxOauthStatus, Template, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), CleanSignature, FlaggedLink (+7 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.09
Nodes (35): initial(), FollowupsSection(), newTemplate(), toggle(), addFollowupRow(), applyTemplateToAll(), FollowupDraftRow, followupTemplateInput() (+27 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "sidebar.tsx"
Cohesion: 0.08
Nodes (34): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+26 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "UiInventory"
Cohesion: 0.12
Nodes (45): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+37 more)

### Community 59 - "mime.ts"
Cohesion: 0.16
Nodes (19): nodemailer@^10.6.3, nodemailer, isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText() (+11 more)

### Community 60 - "vitest"
Cohesion: 0.15
Nodes (9): vitest, blob(), q(), sha(), MIGRATION, files(), root, scanned (+1 more)

### Community 61 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 62 - "badge.tsx"
Cohesion: 0.13
Nodes (15): class-variance-authority, QuotaCard(), BadgeProps, BadgeTone, badgeVariants, FILL, Meter(), MeterProps (+7 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.13
Nodes (25): createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), setFollowupSteps(), duplicateTemplate(), saveTemplate(), TemplateLocked, TemplateNotFound (+17 more)

### Community 64 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.14
Nodes (7): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seeded, SHA, TEMPLATE_NAMES

### Community 67 - "gc/route.ts"
Cohesion: 0.15
Nodes (13): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+5 more)

### Community 68 - "require.ts"
Cohesion: 0.09
Nodes (31): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+23 more)

### Community 69 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.14
Nodes (12): 1. Stack, 2. System overview, 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 6. Security, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor) (+4 more)

### Community 70 - "oauthSenderFor"
Cohesion: 0.26
Nodes (8): GmailSendError, oauthSenderFor(), gmailFor(), sendErrorOf(), tokenAad(), ENV, KEY, run()

### Community 71 - "db/server.ts"
Cohesion: 0.20
Nodes (10): pg, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+2 more)

### Community 72 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 74 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 75 - "draft.ts"
Cohesion: 0.17
Nodes (20): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, ELIGIBLE_LIMIT (+12 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "followups.ts"
Cohesion: 0.24
Nodes (14): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+6 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.27
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 80 - "import/limits.test.ts"
Cohesion: 0.43
Nodes (4): nextConfig, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.11
Nodes (36): next, AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), OPTIONS, capNote() (+28 more)

### Community 84 - "recent.ts"
Cohesion: 0.20
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 85 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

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
Cohesion: 0.11
Nodes (20): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, AppEvent (+12 more)

### Community 90 - "client.test.ts"
Cohesion: 0.12
Nodes (14): Task 7: Gmail client + MIME builder, NotAllowedMailbox, allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64 (+6 more)

### Community 91 - "signature.ts"
Cohesion: 0.12
Nodes (21): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), signatureResultCopy() (+13 more)

### Community 92 - "papaparse"
Cohesion: 0.20
Nodes (6): papaparse@^5.7.1, @radix-ui/react-slot@^1.5.1, @radix-ui/react-tooltip@^1.4.2, papaparse, @radix-ui/react-slot, @radix-ui/react-tooltip

### Community 94 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "message-id.ts"
Cohesion: 0.70
Nodes (3): isVerifiedMessageId(), isWellFormedMessageId(), RFC-5322

### Community 97 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 100 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 101 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 102 - "(app)/page.tsx"
Cohesion: 0.62
Nodes (5): APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatTimeIST()

### Community 104 - "cn"
Cohesion: 0.08
Nodes (43): react, FIELDS, onFile(), readFile(), Stage, Upload, name(), PreviewTabs() (+35 more)

### Community 106 - "store.ts"
Cohesion: 0.14
Nodes (14): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+6 more)

### Community 109 - "cleanSignature"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), CO (+2 more)

## Knowledge Gaps
- **14 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-5322` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 791 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `unsubscribe.spec.ts`, `devDependencies`, `oauth.ts`, `mailboxes.ts`, `oauth-callback.int.test.ts`, `client.ts`, `render.ts`, `tick.int.test.ts`, `followups-section.tsx`, `upload.ts`, `auth/callback/route.ts`, `Button`, `sniff.test.ts`, `import.test.ts`, `oauth-store.ts`, `db.ts`, `withUser`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `email-preview.tsx`, `templates/actions.ts`, `followup-editor.ts`, `mx.ts`, `UiInventory`, `mime.ts`, `reply-check.test.ts`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `oauthSenderFor`, `db/server.ts`, `db/followups.int.test.ts`, `followups.ts`, `cache.ts`, `schedule.int.test.ts`, `import/limits.test.ts`, `supabase-store.test.ts`, `recent.ts`, `highlight.ts`, `dailyCap`, `client.test.ts`, `signature.ts`, `preview.int.test.ts`, `message-id.ts`, `attachments.int.test.ts`, `add-contacts.int.test.ts`, `result-copy.ts`, `(app)/page.tsx`, `cleanSignature`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13756613756613756 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `package.json`, `devDependencies`, `oauth-callback.int.test.ts`, `tick.int.test.ts`, `@playwright/test`, `upload.ts`, `import/actions.ts`, `withService`, `campaign.spec.ts`, `oauth-store.ts`, `db.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `vitest`, `followup-checks.int.test.ts`, `followups.spec.ts`, `draft.ts`, `db/followups.int.test.ts`, `followups.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `signature.ts`, `attachments.int.test.ts`, `add-contacts.int.test.ts`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08076923076923077 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `unsubscribe.spec.ts`, `package.json`, `devDependencies`, `campaigns/[id]/page.tsx`, `mailboxes.ts`, `campaigns/actions.ts`, `followups-section.tsx`, `upload.ts`, `auth/callback/route.ts`, `import/actions.ts`, `Button`, `withUser`, `actions.int.test.ts`, `templates/actions.ts`, `sidebar.tsx`, `UiInventory`, `require.ts`, `draft.ts`, `import/limits.test.ts`, `signature.ts`, `cn`, `u/layout.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._