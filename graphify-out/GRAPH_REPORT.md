# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 317 files · ~234,348 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2263 nodes · 6860 edges · 113 communities (103 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 178 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `55fafee7`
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
- my-gmail.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- auditWith
- plain.test.ts
- client.ts
- render.ts
- tick.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- @playwright/test
- campaigns/actions.ts
- toast.tsx
- visual.spec.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- import-flow.tsx
- parse.ts
- require.ts
- mailboxes.ts
- upload.int.test.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- GmailConfigError
- pg
- new/page.tsx
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- campaign/queries.ts
- templates/actions.ts
- template/queries.ts
- followup-editor.ts
- mx.ts
- app/layout.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- vitest
- reply-check.test.ts
- cn
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- recent.ts
- GmailAuthError
- pool-config.ts
- PRD — Vigor Outreach (internal cold-email tool)
- senderFor
- Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow
- withUser
- db/followups.int.test.ts
- tick/route.ts
- cache.ts
- attachments/limits.ts
- import/actions.ts
- supabase-store.test.ts
- assertPath
- Button
- AuthUser
- schedule.int.test.ts
- dailyCap
- attachments.spec.ts
- import.spec.ts
- types.ts
- client.test.ts
- oauth-callback.int.test.ts
- Vigor Outreach — Technical Architecture
- seed
- followup-progress.test.ts
- preview.int.test.ts
- prepare
- attachments.int.test.ts
- make-fixtures.ts
- route.int.test.ts
- jszip
- add-contacts.int.test.ts
- ist.ts
- InternalStream
- import-flow.tsx
- u/layout.tsx
- store.ts
- highlight.ts
- Tick (every 5 s since 0010; idle ticks exit after one cheap query)
- cleanSignature
- 4. Sending engine
- htmlPolicyViolations
- papaparse

## God Nodes (most connected - your core abstractions)
1. `vitest` - 84 edges
2. `Button` - 75 edges
3. `cn()` - 69 edges
4. `withService()` - 65 edges
5. `withUser()` - 57 edges
6. `Callout()` - 57 edges
7. `next` - 54 edges
8. `react` - 53 edges
9. `requireUser()` - 52 edges
10. `auditWith()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs)` --references--> `WARMUP_HELP()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/copy/plain.ts
- `Risks` --references--> `estimateSchedule()`  [INFERRED]
  docs/superpowers/plans/2026-12-15-simple-ui.md → src/lib/campaign/eta.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (113 total, 10 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.16
Nodes (18): Task 9: Pacing — caps, warm-up, windows, gaps, ALWAYS_OPEN, assertTimezone(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S, DOMAIN_DAILY_CAP_DEFAULT, domainCapFromEnv() (+10 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.12
Nodes (26): Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, capNote(), ReviewStep(), Row(), OverviewPage(), AttachmentList(), Stat(), StatGroup() (+18 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.09
Nodes (25): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+17 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, lucide-react@^1.88.0, next@15.5.29 (+24 more)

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

### Community 13 - "my-gmail.ts"
Cohesion: 0.38
Nodes (6): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, READONLY_SCOPE, FlaggedLink

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.10
Nodes (62): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+54 more)

### Community 18 - "auditWith"
Cohesion: 0.17
Nodes (16): auditWith(), ADD_CONTACTS_MAX, AddRefusalReason, Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+8 more)

### Community 19 - "plain.test.ts"
Cohesion: 0.12
Nodes (26): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), BadgeTone, CAMPAIGN, HELP_STATUSES, MESSAGE, Spec, StatusBadgeProps, CAMPAIGN_STATUS (+18 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (38): googleapis@^191.0.0, googleapis, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData (+30 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+31 more)

### Community 22 - "tick.ts"
Cohesion: 0.07
Nodes (38): TestMailboxDeps, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, deferMailboxFollowups() (+30 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.06
Nodes (27): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+19 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.16
Nodes (21): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+13 more)

### Community 27 - "toast.tsx"
Cohesion: 0.18
Nodes (10): class-variance-authority, BadgeProps, badgeVariants, ToastContext, ToastInput, ToastItem, toastPanel, ToastTone (+2 more)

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
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 33 - "import-flow.tsx"
Cohesion: 0.12
Nodes (26): confirmImport(), parse(), parseUpload(), previewImport(), previewOptions(), validMapping(), FIELDS, ImportFlow() (+18 more)

### Community 34 - "parse.ts"
Cohesion: 0.23
Nodes (13): assertSafeZip(), cellText(), cellToString(), Field, ImportError, ImportErrorCode, inflateWithinBudget(), MAX_ROWS (+5 more)

### Community 35 - "require.ts"
Cohesion: 0.19
Nodes (14): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+6 more)

### Community 36 - "mailboxes.ts"
Cohesion: 0.13
Nodes (23): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+15 more)

### Community 37 - "upload.int.test.ts"
Cohesion: 0.18
Nodes (9): GC_AGE_MS, blob(), q(), sha(), lock(), q(), upload(), tpl() (+1 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.11
Nodes (18): centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF, plausibleLocal() (+10 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.20
Nodes (8): Task 6: Contacts import flow + suppression check (UI + server action), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping(), HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "GmailConfigError"
Cohesion: 0.13
Nodes (19): GmailAuthError, GmailConfigError, oauthSenderFor(), gmailFor(), sendErrorOf(), refreshAccessToken(), refreshSignature(), decryptToken() (+11 more)

### Community 44 - "pg"
Cohesion: 0.13
Nodes (15): pg, D, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+7 more)

### Community 45 - "new/page.tsx"
Cohesion: 0.11
Nodes (22): AddContactsPage(), metadata, LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL (+14 more)

### Community 46 - "schedule.ts"
Cohesion: 0.17
Nodes (19): Task 11: Templates & campaign builder UI, addContactsToCampaign(), ackCovers(), assertFollowupsRender(), assertId(), assertRenders(), CampaignErrorCode, cancelCampaign() (+11 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.16
Nodes (22): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+14 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.16
Nodes (15): Analysis, ChainState, CountRow, ended(), FollowupStepCount, OTHER_STOP, Progress, StopKind (+7 more)

### Community 50 - "preview.ts"
Cohesion: 0.16
Nodes (11): INVALID_LABEL, SUPPRESSED_LABEL, RECENT_CONTACT_DAYS, clean(), ContactRow, InvalidReason, NewRow, RecentBadge (+3 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.15
Nodes (20): AttachmentSummary, CampaignListRow, CampaignView, ContactProgressRow, FollowupSummaryRow, FollowupView, MailboxOption, MessageRow (+12 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.18
Nodes (20): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+12 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.17
Nodes (17): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, myOauthMailboxes(), mailboxDomain(), getTemplate() (+9 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.08
Nodes (49): saveFollowupsAction(), FollowupsPanel(), initial(), save(), FollowupAccessNotice(), FollowupsSection(), newTemplate(), toggle() (+41 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): geist@^1.9.2, geist, metadata, RootLayout(), viewport, Toaster(), TooltipProvider(), parseTheme() (+3 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (39): boxOffset(), boxValues(), cleanHref(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode (+31 more)

### Community 58 - "UiInventory"
Cohesion: 0.12
Nodes (45): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+37 more)

### Community 59 - "mime.ts"
Cohesion: 0.06
Nodes (54): Global Constraints, refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview() (+46 more)

### Community 60 - "vitest"
Cohesion: 0.15
Nodes (9): vitest, GmailNotice, gmailNotice(), GmailNoticeTone, files(), root, scanned, TOKEN_SOURCE (+1 more)

### Community 61 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 62 - "cn"
Cohesion: 0.09
Nodes (31): @radix-ui/react-dialog, QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+23 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.14
Nodes (23): Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), saveTemplate(), TemplateLocked, TemplateValidationError, TemplateFieldErrors (+15 more)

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
Cohesion: 0.40
Nodes (5): dynamic, json(), maxDuration, POST(), runtime

### Community 68 - "require.ts"
Cohesion: 0.06
Nodes (49): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+41 more)

### Community 69 - "recent.ts"
Cohesion: 0.17
Nodes (13): 3. Data model (Postgres), recentContactsAction(), RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, recentContacts(), RecentKind (+5 more)

### Community 70 - "GmailAuthError"
Cohesion: 0.10
Nodes (20): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+12 more)

### Community 71 - "pool-config.ts"
Cohesion: 0.20
Nodes (9): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+1 more)

### Community 72 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 74 - "Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow"
Cohesion: 0.17
Nodes (12): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Review Focus, Risks, Rulings (decided without asking, per the owner's "no interruptions"), Task 2: Home that tells you what to do next, Task 5: Mobile that works (+4 more)

### Community 75 - "withUser"
Cohesion: 0.19
Nodes (24): LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, eligibleRows(), isId(), listAddableContacts() (+16 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "tick/route.ts"
Cohesion: 0.23
Nodes (10): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest(), assertTickConfig() (+2 more)

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "attachments/limits.ts"
Cohesion: 0.24
Nodes (7): sanitiseFilename(), ATTACHMENT_TYPES, AttachmentMime, DOCX_MIME, LimitCheck, LimitCode, Sniffer

### Community 80 - "import/actions.ts"
Cohesion: 0.14
Nodes (14): nextConfig, BAD_MAPPING, ConfirmResult, Failure, UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, AddRefusal (+6 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.11
Nodes (43): lucide-react, next, react, saveContactsAction(), saveModeAction(), AddContactsForm(), ContactsStep(), next() (+35 more)

### Community 84 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.27
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "dailyCap"
Cohesion: 0.16
Nodes (14): date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), MailboxPacingInput, utcDay() (+6 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "types.ts"
Cohesion: 0.15
Nodes (14): SuppressionRow, SuppressionInput, AppEvent, Attachment, Campaign, CampaignContact, CampaignStep, Contact (+6 more)

### Community 90 - "client.test.ts"
Cohesion: 0.12
Nodes (14): Task 7: Gmail client + MIME builder, NotAllowedMailbox, allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64 (+6 more)

### Community 91 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (19): ForbiddenError, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, loadAuths(), saveConnection(), ENV (+11 more)

### Community 92 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.22
Nodes (7): 1. Stack, 2. System overview, 5. Deliverability ("spam reducer") — layers, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor), Vigor Outreach — Technical Architecture

### Community 94 - "followup-progress.test.ts"
Cohesion: 0.25
Nodes (5): ProgressInput, ProgressMessage, base, DELAYS, S0

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "prepare"
Cohesion: 0.22
Nodes (9): canSend(), gapBounds(), nextGapSeconds(), prepare(), cancel(), defer(), fail(), release() (+1 more)

### Community 97 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 99 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 100 - "jszip"
Cohesion: 0.29
Nodes (4): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.40
Nodes (10): MyGmailCard(), APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatDayIST(), formatTimeIST(), formatWhenIST() (+2 more)

### Community 104 - "import-flow.tsx"
Cohesion: 0.14
Nodes (20): TemplateStep(), next(), duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm() (+12 more)

### Community 106 - "store.ts"
Cohesion: 0.16
Nodes (14): dynamic, PUT(), runtime, ATTACHMENT_LIMITS, Env, isNotFound(), isPendingPath(), isPendingPathFor() (+6 more)

### Community 107 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 108 - "Tick (every 5 s since 0010; idle ticks exit after one cheap query)"
Cohesion: 0.70
Nodes (5): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), followupChain(), followupCounts(), followupProgress()

### Community 109 - "cleanSignature"
Cohesion: 0.24
Nodes (9): CleanSignature, cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), CO, ok() (+1 more)

### Community 110 - "4. Sending engine"
Cohesion: 0.50
Nodes (4): 4. Sending engine, Attachments: upload, cache, GC (Task 14, migration 0012), Daily cap & warm-up, Sync (every 10 minutes) — Phase 2

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 112 - "papaparse"
Cohesion: 0.33
Nodes (4): papaparse@^5.7.1, @radix-ui/react-tooltip@^1.4.2, papaparse, @radix-ui/react-tooltip

## Knowledge Gaps
- **14 isolated node(s):** `RFC-7636`, `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 803 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `review-step.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `auditWith`, `plain.test.ts`, `client.ts`, `render.ts`, `tick.int.test.ts`, `auth/callback/route.ts`, `require.ts`, `upload.int.test.ts`, `sniff.test.ts`, `import.test.ts`, `GmailConfigError`, `pg`, `new/page.tsx`, `schedule.ts`, `preview.ts`, `templates/actions.ts`, `followup-editor.ts`, `mx.ts`, `UiInventory`, `mime.ts`, `reply-check.test.ts`, `cn`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `recent.ts`, `GmailAuthError`, `pool-config.ts`, `db/followups.int.test.ts`, `cache.ts`, `attachments/limits.ts`, `import/actions.ts`, `supabase-store.test.ts`, `Button`, `schedule.int.test.ts`, `dailyCap`, `client.test.ts`, `oauth-callback.int.test.ts`, `followup-progress.test.ts`, `preview.int.test.ts`, `attachments.int.test.ts`, `route.int.test.ts`, `jszip`, `add-contacts.int.test.ts`, `ist.ts`, `highlight.ts`, `cleanSignature`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-7636`, `RFC-9110`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `review-step.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12043010752688173 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `devDependencies`, `auditWith`, `tick.ts`, `tick.int.test.ts`, `@playwright/test`, `upload.ts`, `upload.int.test.ts`, `campaign.spec.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `mime.ts`, `followup-checks.int.test.ts`, `followups.spec.ts`, `pool-config.ts`, `withUser`, `db/followups.int.test.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `oauth-callback.int.test.ts`, `attachments.int.test.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._