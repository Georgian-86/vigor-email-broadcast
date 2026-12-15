# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 344 files · ~263,450 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .csv 5, (none) 2, .example 1)

## Summary
- 2472 nodes · 7564 edges · 117 communities (103 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 196 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8c0d2a81`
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
- cn
- postcss.config.mjs
- mobile.spec.ts
- campaigns/[id]/page.tsx
- client.ts
- render.ts
- tick.ts
- email-preview.tsx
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
- validate.ts
- admin.spec.ts
- followup-progress.ts
- preview.int.test.ts
- campaign/queries.ts
- attachments/limits.ts
- middleware.ts
- followups-section.tsx
- review-step.tsx
- store.ts
- signature-policy.ts
- UiInventory
- draft.ts
- tick.int.test.ts
- oauth-callback.int.test.ts
- signature-section.tsx
- mime.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- add-contacts.ts
- import-flow.tsx
- copy.ts
- campaigns/page.tsx
- Review Focus
- types.ts
- (app)/page.tsx
- tick/route.ts
- ref_node_path
- Sender
- cache.ts
- CampaignPage
- new/page.tsx
- supabase-store.test.ts
- assertPath
- campaign-controls.tsx
- senderFor
- schedule.int.test.ts
- pool-config.ts
- attachments.spec.ts
- preview.ts
- Vigor Outreach — Technical Architecture
- client.test.ts
- db/followups.int.test.ts
- TemplateForm
- oauthSenderFor
- PRD — Vigor Outreach (internal cold-email tool)
- followup-view.int.test.ts
- message-id.ts
- mailboxes/actions.ts
- make-fixtures.ts
- my-gmail.ts
- @playwright/test
- home.spec.ts
- ist.ts
- senderFor
- convert
- package.json
- deps
- campaigns/actions.ts
- InternalStream
- template/queries.ts
- date-fns@^4.4.0
- cleanSignature
- attachments.int.test.ts
- nodemailer
- @radix-ui/react-toast
- @types/nodemailer@^8.0.2
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `vitest` - 98 edges
2. `cn()` - 77 edges
3. `Button` - 71 edges
4. `withService()` - 66 edges
5. `react` - 64 edges
6. `withUser()` - 61 edges
7. `Callout()` - 55 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 52 edges

## Surprising Connections (you probably didn't know these)
- `3. Components (Phase 1 inventory)` --references--> `Disclosure()`  [INFERRED]
  docs/03-design-system.md → src/components/ui/disclosure.tsx
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (117 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (36): Task 9: Pacing — caps, warm-up, windows, gaps, Rulings, date-fns-tz, ScheduleInput, hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults() (+28 more)

### Community 1 - "format.ts"
Cohesion: 0.16
Nodes (14): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, dayList(), FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote() (+6 more)

### Community 2 - "token.ts"
Cohesion: 0.08
Nodes (31): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, insert(), ConfirmPage() (+23 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, geist@^1.9.2, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+14 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+16 more)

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
Nodes (29): AppLayout(), AppShell(), AppShellProps, Quota, QuotaCard(), ADMIN, initials(), isActive() (+21 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "cn"
Cohesion: 0.09
Nodes (31): react, Loading(), hoursSummary(), key(), ReviewControls(), scheduleErrors(), Disclosure(), DisclosureProps (+23 more)

### Community 18 - "mobile.spec.ts"
Cohesion: 0.08
Nodes (23): Task 5: Mobile that works, noSideScroll(), smallTouchTargets(), TOUCH_MIN, campaign(), CAMPAIGNS, Check, checkPage() (+15 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.08
Nodes (45): metadata, STATUS_ORDER, LOOK, SHORT, BadgeTone, CAMPAIGN, CONTACT, HELP_STATUSES (+37 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (35): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env, fromAddress() (+27 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (47): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+39 more)

### Community 22 - "tick.ts"
Cohesion: 0.07
Nodes (33): MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config (+25 more)

### Community 23 - "email-preview.tsx"
Cohesion: 0.30
Nodes (12): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewHtml(), sentHtml(), Sig, escapeHtml() (+4 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.09
Nodes (47): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, auditWith(), addContactsToCampaign(), isId(), mapGuardErrors(), saveTemplateStep(), setFollowupSteps() (+39 more)

### Community 26 - "Button"
Cohesion: 0.10
Nodes (41): class-variance-authority, lucide-react, next, AddContactsForm(), Signature, PeopleStep(), ScheduleButton(), schedule() (+33 more)

### Community 27 - "vitest"
Cohesion: 0.25
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.18
Nodes (20): blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.17
Nodes (14): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+6 more)

### Community 33 - "require.ts"
Cohesion: 0.10
Nodes (27): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+19 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (16): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "oauth-callback.int.test.ts"
Cohesion: 0.19
Nodes (10): loadAuths(), cookieFor(), deps(), ENV, loadAuthsViaService(), NOW, params(), q() (+2 more)

### Community 36 - "mailboxes.ts"
Cohesion: 0.22
Nodes (14): Task 4: Engine + tick route + Test connection, addMailbox(), AUTH_MODES, Env, readable(), STATUSES, testMailbox(), TestMailboxResult (+6 more)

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
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "suppressions.ts"
Cohesion: 0.13
Nodes (24): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+16 more)

### Community 44 - "vitest"
Cohesion: 0.08
Nodes (30): pg, vitest, CONTACTS_PAGE_SIZE, listContacts(), blob(), q(), sha(), D (+22 more)

### Community 45 - "signature.ts"
Cohesion: 0.09
Nodes (25): googleapis, NO_RETRY, DisconnectDeps, Env, saveConnection(), Env, fetchSendAsSignature(), importSignatureAtConnect() (+17 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.12
Nodes (21): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+13 more)

### Community 47 - "validate.ts"
Cohesion: 0.14
Nodes (16): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), encoder, kb() (+8 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.15
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.10
Nodes (29): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+21 more)

### Community 50 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 51 - "campaign/queries.ts"
Cohesion: 0.09
Nodes (27): Amendments (approved during execution), Global Constraints, AttentionList(), ACCESS_RANK, AttachmentSummary, AttentionRow, campaignAttention(), CampaignListRow (+19 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.19
Nodes (21): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+13 more)

### Community 53 - "middleware.ts"
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 54 - "followups-section.tsx"
Cohesion: 0.06
Nodes (63): FollowupsPanel(), initial(), save(), Choice, FollowupsStep(), choose(), next(), resumeStep() (+55 more)

### Community 55 - "review-step.tsx"
Cohesion: 0.11
Nodes (33): Risks, next(), people(), ReviewStep(), Row(), backTo(), stepHref(), gmailStateFromAccess() (+25 more)

### Community 56 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "UiInventory"
Cohesion: 0.14
Nodes (38): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+30 more)

### Community 59 - "draft.ts"
Cohesion: 0.22
Nodes (17): LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, eligibleRows(), isId() (+9 more)

### Community 60 - "tick.int.test.ts"
Cohesion: 0.09
Nodes (24): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+16 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (29): RFC-7636, decodeKey(), GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError (+21 more)

### Community 62 - "signature-section.tsx"
Cohesion: 0.22
Nodes (14): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), previewDocument(), usePalette() (+6 more)

### Community 63 - "mime.ts"
Cohesion: 0.19
Nodes (17): isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText(), hasLineBreak(), MAX_ENCODED_BYTES (+9 more)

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
Cohesion: 0.13
Nodes (12): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+4 more)

### Community 68 - "add-contacts.ts"
Cohesion: 0.13
Nodes (18): ADD_CONTACTS_MAX, AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+10 more)

### Community 69 - "import-flow.tsx"
Cohesion: 0.24
Nodes (14): FIELDS, Stage, Upload, name(), PreviewTabs(), contactLabel(), TemplatePreview(), TemplatePreviewProps (+6 more)

### Community 70 - "copy.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.10
Nodes (53): TestMailboxButton(), MailboxesPage(), metadata, metadata, REASON, SuppressionsPage(), Unresolved(), ImportFlow() (+45 more)

### Community 72 - "Review Focus"
Cohesion: 0.13
Nodes (14): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+6 more)

### Community 73 - "types.ts"
Cohesion: 0.13
Nodes (20): AddMailboxInput, MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow, SuppressionInput, AppEvent, Attachment (+12 more)

### Community 74 - "(app)/page.tsx"
Cohesion: 0.11
Nodes (22): Review Focus, Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), Task 2: Home that tells you what to do next, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), react-dom@19.1.0, react-dom, MyGmailCard() (+14 more)

### Community 75 - "tick/route.ts"
Cohesion: 0.22
Nodes (11): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), emptyResult(), hasDueWork() (+3 more)

### Community 76 - "ref_node_path"
Cohesion: 0.15
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 77 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "CampaignPage"
Cohesion: 0.10
Nodes (30): CampaignPage(), CampaignRow(), campaignProgressState(), FILL, Meter(), MeterProps, meterTone(), PROGRESS_FILL (+22 more)

### Community 80 - "new/page.tsx"
Cohesion: 0.09
Nodes (32): AddContactsPage(), metadata, EmailStep(), firstLine(), newEmailHref(), metadata, NewCampaignPage(), Progress() (+24 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "campaign-controls.tsx"
Cohesion: 0.36
Nodes (10): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants (+2 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "pool-config.ts"
Cohesion: 0.29
Nodes (6): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "preview.ts"
Cohesion: 0.16
Nodes (13): INVALID_LABEL, SUPPRESSED_LABEL, recentContacts(), ImportErrorCode, buildImportPreview(), clean(), ContactRow, InvalidReason (+5 more)

### Community 89 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.15
Nodes (11): 1. Stack, 2. System overview, 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor), Attachments: upload, cache, GC (Task 14, migration 0012) (+3 more)

### Community 90 - "client.test.ts"
Cohesion: 0.08
Nodes (15): Task 7: Gmail client + MIME builder, dryRunSender(), NotAllowedMailbox, allowed, draftsCreate, gmailFactory, JWT, KEY (+7 more)

### Community 91 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 92 - "TemplateForm"
Cohesion: 0.21
Nodes (10): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), join(), kb(), longNote(), TemplateForm(), duplicate() (+2 more)

### Community 93 - "oauthSenderFor"
Cohesion: 0.33
Nodes (7): GmailAuthError, oauthSenderFor(), gmailFor(), sendErrorOf(), refreshAccessToken(), tokenAad(), run()

### Community 94 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 95 - "followup-view.int.test.ts"
Cohesion: 0.15
Nodes (23): Appendix: audit findings (first-time, non-technical rep), Excluded, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, createDraftCampaign(), setCampaignMode(), setCampaignTemplate() (+15 more)

### Community 96 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 97 - "mailboxes/actions.ts"
Cohesion: 0.22
Nodes (8): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "my-gmail.ts"
Cohesion: 0.38
Nodes (6): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, FlaggedLink

### Community 100 - "@playwright/test"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 101 - "home.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, PEOPLE, pool, THEMES, VIEWPORTS

### Community 102 - "ist.ts"
Cohesion: 0.42
Nodes (10): at(), APP_TIME_ZONE, asDate(), formatAgoIST(), formatDateTimeIST(), formatDayIST(), formatTimeIST(), formatWhenIST() (+2 more)

### Community 104 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 105 - "package.json"
Cohesion: 0.12
Nodes (15): clsx@^2.1.1, papaparse@^5.7.1, @radix-ui/react-alert-dialog@^1.2.2, @radix-ui/react-slot@^1.5.1, @radix-ui/react-tabs@^1.2.2, engines, node, name (+7 more)

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.10
Nodes (36): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+28 more)

### Community 109 - "template/queries.ts"
Cohesion: 0.18
Nodes (17): metadata, TemplatePage(), wizardReturn(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate() (+9 more)

### Community 111 - "cleanSignature"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), CO (+2 more)

### Community 112 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-822` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 873 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `format.ts`, `token.ts`, `devDependencies`, `sidebar.tsx`, `cn`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `email-preview.tsx`, `schedule.ts`, `Button`, `vitest`, `mx.ts`, `upload.ts`, `require.ts`, `require.ts`, `parse.ts`, `oauth-callback.int.test.ts`, `mailboxes.ts`, `sniff.test.ts`, `import.test.ts`, `suppressions.ts`, `signature.ts`, `validate.ts`, `followup-progress.ts`, `preview.int.test.ts`, `campaign/queries.ts`, `attachments/limits.ts`, `middleware.ts`, `followups-section.tsx`, `review-step.tsx`, `UiInventory`, `tick.int.test.ts`, `oauth-callback.int.test.ts`, `signature-section.tsx`, `mime.ts`, `contrast.test.ts`, `add-contacts.ts`, `copy.ts`, `campaigns/page.tsx`, `(app)/page.tsx`, `cache.ts`, `CampaignPage`, `new/page.tsx`, `supabase-store.test.ts`, `schedule.int.test.ts`, `pool-config.ts`, `preview.ts`, `client.test.ts`, `db/followups.int.test.ts`, `followup-view.int.test.ts`, `message-id.ts`, `ist.ts`, `package.json`, `campaigns/actions.ts`, `cleanSignature`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09407665505226481 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `token.ts`, `dependencies`, `mobile.spec.ts`, `tick.ts`, `schedule.ts`, `upload.ts`, `oauth-callback.int.test.ts`, `import.spec.ts`, `campaign.spec.ts`, `suppressions.ts`, `signature.ts`, `admin.spec.ts`, `draft.ts`, `tick.int.test.ts`, `followups.spec.ts`, `add-contacts.ts`, `ref_node_path`, `schedule.int.test.ts`, `pool-config.ts`, `attachments.spec.ts`, `db/followups.int.test.ts`, `followup-view.int.test.ts`, `home.spec.ts`, `package.json`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `token.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07777777777777778 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `token.ts`, `dependencies`, `sidebar.tsx`, `cn`, `campaigns/[id]/page.tsx`, `require.ts`, `require.ts`, `suppressions.ts`, `import/actions.ts`, `attachments/limits.ts`, `middleware.ts`, `followups-section.tsx`, `review-step.tsx`, `UiInventory`, `signature-section.tsx`, `import-flow.tsx`, `copy.ts`, `campaigns/page.tsx`, `(app)/page.tsx`, `CampaignPage`, `new/page.tsx`, `campaign-controls.tsx`, `mailboxes/actions.ts`, `package.json`, `campaigns/actions.ts`, `template/queries.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._