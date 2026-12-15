# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 337 files · ~254,803 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2411 nodes · 7395 edges · 112 communities (102 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 180 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3be18e2f`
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
- AuthUser
- eslint.config.mjs
- scripts
- PRD — Vigor Outreach (internal cold-email tool)
- postcss.config.mjs
- tick.int.test.ts
- campaigns/[id]/page.tsx
- client.ts
- render.ts
- tick.ts
- mime.ts
- Vigor Outreach — Design System (DESIGN.md)
- schedule.ts
- Callout
- pg
- mx.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- require.ts
- routes.test.ts
- parse.ts
- followup-view.int.test.ts
- GmailAuthError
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
- inventory.tsx
- followup-view.int.test.ts
- db/server.ts
- oauth-callback.int.test.ts
- (app)/page.tsx
- candidates.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- ref_node_crypto
- withService
- campaigns/actions.ts
- copy.ts
- campaigns/page.tsx
- Button
- senderFor
- Review Focus
- email-preview.tsx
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
- upload.int.test.ts
- attachments.spec.ts
- reply-check.test.ts
- types.ts
- client.test.ts
- utils.ts
- middleware.ts
- Sender
- mailboxes/actions.ts
- preview.int.test.ts
- result-copy.ts
- cleanImage
- make-fixtures.ts
- message-id.ts
- @playwright/test
- add-contacts.int.test.ts
- ist.ts
- u/layout.tsx
- templates/actions.ts
- toHtml
- clsx
- campaigns/actions.ts
- InternalStream
- my-gmail.ts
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
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (112 total, 10 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.13
Nodes (23): date-fns-tz, hhmm(), LATER_DEFAULTS, reviewSchedule(), scheduleZoneDefaults(), ALWAYS_OPEN, assertTimezone(), canSend() (+15 more)

### Community 1 - "format.ts"
Cohesion: 0.17
Nodes (13): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, DAY, DAY_NAMES, FOLLOWUP_NOTES, hhmm(), MODE_LABEL, queuedNote(), RECENT_PREFIX (+5 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.08
Nodes (31): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+23 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, geist@^1.9.2, lucide-react@^1.88.0, next@15.5.29 (+24 more)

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

### Community 13 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (24): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+16 more)

### Community 18 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (25): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+17 more)

### Community 19 - "campaigns/[id]/page.tsx"
Cohesion: 0.11
Nodes (28): dayList(), ATTACHMENT_FAILURE, CAMPAIGN_FACT, CAMPAIGN_STATUS, clock(), CONTACT_STATUS, DRAFTS_STAY, FAILURE_REASON (+20 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (30): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env, fromAddress() (+22 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+31 more)

### Community 22 - "tick.ts"
Cohesion: 0.07
Nodes (34): MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config (+26 more)

### Community 23 - "mime.ts"
Cohesion: 0.15
Nodes (20): Global Constraints, nodemailer@^10.6.3, nodemailer, isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage() (+12 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "schedule.ts"
Cohesion: 0.14
Nodes (36): Task 11: Templates & campaign builder UI, auditWith(), addContactsToCampaign(), AddRefusalReason, ackCovers(), isId(), mapGuardErrors(), saveTemplateStep() (+28 more)

### Community 26 - "Callout"
Cohesion: 0.11
Nodes (31): next, AddContactsForm(), EmailStep(), firstLine(), newEmailHref(), Signature, PeopleStep(), skippedLine() (+23 more)

### Community 27 - "pg"
Cohesion: 0.09
Nodes (10): pool, pool, OUT, PEOPLE, pool, THEMES, VIEWPORTS, @playwright/test@^1.65.2 (+2 more)

### Community 28 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 29 - "upload.ts"
Cohesion: 0.15
Nodes (20): collectAttachmentGarbage(), LimitCode, AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.16
Nodes (15): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+7 more)

### Community 33 - "routes.test.ts"
Cohesion: 0.12
Nodes (19): clear(), dynamic, GET(), done(), runtime, dynamic, POST(), runtime (+11 more)

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (14): jszip@^3.10.2, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

### Community 35 - "followup-view.int.test.ts"
Cohesion: 0.14
Nodes (24): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, AddableContact, CAMPAIGN_NAME_MAX (+16 more)

### Community 36 - "GmailAuthError"
Cohesion: 0.13
Nodes (18): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+10 more)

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
Cohesion: 0.23
Nodes (8): DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.09
Nodes (15): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+7 more)

### Community 43 - "signature.ts"
Cohesion: 0.11
Nodes (27): googleapis@^191.0.0, googleapis, refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle() (+19 more)

### Community 44 - "pg"
Cohesion: 0.11
Nodes (17): D, q(), steps(), ENV, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage() (+9 more)

### Community 45 - "oauth-store.ts"
Cohesion: 0.17
Nodes (16): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken(), Env (+8 more)

### Community 46 - "import/actions.ts"
Cohesion: 0.13
Nodes (18): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+10 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.12
Nodes (27): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+19 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.09
Nodes (30): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+22 more)

### Community 50 - "preview.ts"
Cohesion: 0.20
Nodes (10): buildImportPreview(), clean(), ColumnMapping, ContactRow, NewRow, PreviewOptions, RecentBadge, Row (+2 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.08
Nodes (43): AddContactsPage(), metadata, metadata, NewCampaignPage(), Progress(), STEP_TITLE, stepperSteps(), today() (+35 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.18
Nodes (15): metadata, TemplatePage(), wizardReturn(), listIn(), listTemplateAttachments(), getTemplate(), mailboxSignature(), PreviewContact (+7 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.06
Nodes (59): FollowupsPanel(), initial(), save(), Choice, FollowupsStep(), choose(), next(), metadata (+51 more)

### Community 55 - "plan-summary.test.ts"
Cohesion: 0.10
Nodes (26): Rulings, Risks, estimateSchedule(), pad(), ScheduleEstimate, seconds(), PlanSummaryArgs, sendGapSeconds() (+18 more)

### Community 56 - "store.ts"
Cohesion: 0.12
Nodes (20): dynamic, PUT(), runtime, dynamic, json(), maxDuration, POST(), runtime (+12 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "inventory.tsx"
Cohesion: 0.10
Nodes (54): react, AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS (+46 more)

### Community 59 - "followup-view.int.test.ts"
Cohesion: 0.13
Nodes (15): READONLY_SCOPE, person(), q(), inCampaign(), q(), TPL, oauthBox(), q() (+7 more)

### Community 60 - "db/server.ts"
Cohesion: 0.10
Nodes (19): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+11 more)

### Community 61 - "oauth-callback.int.test.ts"
Cohesion: 0.08
Nodes (34): RFC-7636, back(), dynamic, POST(), runtime, add(), decodeKey(), GmailConfigError (+26 more)

### Community 62 - "(app)/page.tsx"
Cohesion: 0.06
Nodes (49): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), class-variance-authority, @radix-ui/react-dialog, NoMailboxCard(), dailyLimitHelp(), firstName(), HomePage(), metadata (+41 more)

### Community 63 - "candidates.ts"
Cohesion: 0.16
Nodes (16): 3. Data model (Postgres), confirmImport(), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+8 more)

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
Cohesion: 0.18
Nodes (13): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest(), assertTickConfig() (+5 more)

### Community 68 - "withService"
Cohesion: 0.14
Nodes (23): Task 4: Engine + tick route + Test connection, addMailbox(), AddMailboxInput, AUTH_MODES, Env, readable(), STATUSES, testMailbox() (+15 more)

### Community 69 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 70 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 71 - "campaigns/page.tsx"
Cohesion: 0.11
Nodes (57): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+49 more)

### Community 72 - "Button"
Cohesion: 0.10
Nodes (23): lucide-react, FIELDS, Stage, Upload, LOOK, ButtonProps, DisclosureProps, DropzoneProps (+15 more)

### Community 74 - "Review Focus"
Cohesion: 0.38
Nodes (7): Review Focus, Task 2: Home that tells you what to do next, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), CampaignRow, WARMUP_HELP()

### Community 75 - "email-preview.tsx"
Cohesion: 0.25
Nodes (14): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml(), sentHtml(), Sig (+6 more)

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
Cohesion: 0.17
Nodes (18): Task 9: Pacing — caps, warm-up, windows, gaps, campaignStatusSentence(), draftsOf(), emails(), inWindow(), n(), nextUtcDay(), plural() (+10 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.13
Nodes (18): react-dom@19.1.0, react-dom, resumeStep(), MyGmailCard(), draftResumeHref(), NextStep, NextStepCard(), NextStepInput (+10 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.13
Nodes (26): RemoveSuppressionButton(), CampaignControls(), hoursSummary(), key(), ReviewControls(), saveMode(), setMode(), scheduleErrors() (+18 more)

### Community 84 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "upload.int.test.ts"
Cohesion: 0.18
Nodes (9): GC_AGE_MS, blob(), q(), sha(), lock(), q(), upload(), tpl() (+1 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 89 - "types.ts"
Cohesion: 0.15
Nodes (12): AppEvent, Attachment, Campaign, CampaignContact, CampaignContactStatus, CampaignStep, Contact, Mailbox (+4 more)

### Community 90 - "client.test.ts"
Cohesion: 0.12
Nodes (14): Task 7: Gmail client + MIME builder, NotAllowedMailbox, allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64 (+6 more)

### Community 91 - "utils.ts"
Cohesion: 0.29
Nodes (6): MARK, TemplateEditor, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 92 - "middleware.ts"
Cohesion: 0.22
Nodes (11): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+3 more)

### Community 93 - "Sender"
Cohesion: 0.24
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 94 - "mailboxes/actions.ts"
Cohesion: 0.27
Nodes (9): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+1 more)

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 97 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 99 - "message-id.ts"
Cohesion: 0.60
Nodes (4): isVerifiedMessageId(), isWellFormedMessageId(), parse(), RFC-5322

### Community 100 - "@playwright/test"
Cohesion: 0.11
Nodes (9): OUT, THEMES, VIEWPORTS, vitest, MIGRATION, files(), root, scanned (+1 more)

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.20
Nodes (22): next(), people(), ReviewStep(), Row(), backTo(), stepHref(), gmailStateFromAccess(), AttachmentList() (+14 more)

### Community 104 - "templates/actions.ts"
Cohesion: 0.13
Nodes (26): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, Draft, htmlToText(), kb(), TemplateForm() (+18 more)

### Community 105 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

### Community 107 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (24): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+16 more)

### Community 109 - "my-gmail.ts"
Cohesion: 0.16
Nodes (16): parse5@^7.3.0, parse5, SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), CleanSignature (+8 more)

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-5322`, `RFC-822`, `RFC-5322`, `RFC-9110`, `RFC-8058` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 847 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `@playwright/test` to `pacing.ts`, `format.ts`, `unsubscribe.spec.ts`, `devDependencies`, `tick.int.test.ts`, `campaigns/[id]/page.tsx`, `client.ts`, `render.ts`, `mime.ts`, `schedule.ts`, `Callout`, `mx.ts`, `require.ts`, `routes.test.ts`, `parse.ts`, `followup-view.int.test.ts`, `sniff.test.ts`, `import.test.ts`, `signature.ts`, `pg`, `oauth-store.ts`, `actions.int.test.ts`, `followup-progress.ts`, `preview.ts`, `attachments/limits.ts`, `followup-editor.ts`, `plan-summary.test.ts`, `inventory.tsx`, `followup-view.int.test.ts`, `db/server.ts`, `oauth-callback.int.test.ts`, `(app)/page.tsx`, `contrast.test.ts`, `withService`, `campaigns/actions.ts`, `copy.ts`, `Button`, `email-preview.tsx`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `Button`, `schedule.int.test.ts`, `upload.int.test.ts`, `reply-check.test.ts`, `client.test.ts`, `utils.ts`, `middleware.ts`, `preview.int.test.ts`, `result-copy.ts`, `message-id.ts`, `add-contacts.int.test.ts`, `ist.ts`, `templates/actions.ts`, `my-gmail.ts`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12807881773399016 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `unsubscribe.spec.ts`, `dependencies`, `devDependencies`, `tick.int.test.ts`, `tick.ts`, `schedule.ts`, `upload.ts`, `followup-view.int.test.ts`, `import.spec.ts`, `campaign.spec.ts`, `signature.ts`, `pg`, `oauth-store.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followup-view.int.test.ts`, `db/server.ts`, `candidates.ts`, `followups.spec.ts`, `db/followups.int.test.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `upload.int.test.ts`, `attachments.spec.ts`, `@playwright/test`, `add-contacts.int.test.ts`, `templates/actions.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07729468599033816 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Callout` to `unsubscribe.spec.ts`, `dependencies`, `devDependencies`, `require.ts`, `routes.test.ts`, `signature.ts`, `import/actions.ts`, `actions.int.test.ts`, `campaign/queries.ts`, `attachments/limits.ts`, `template/queries.ts`, `followup-editor.ts`, `inventory.tsx`, `oauth-callback.int.test.ts`, `(app)/page.tsx`, `copy.ts`, `campaigns/page.tsx`, `Button`, `next-step-card.tsx`, `Button`, `middleware.ts`, `mailboxes/actions.ts`, `ist.ts`, `u/layout.tsx`, `templates/actions.ts`, `campaigns/actions.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._