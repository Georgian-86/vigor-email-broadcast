# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 327 files · ~241,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2324 nodes · 7054 edges · 116 communities (105 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 178 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5630a51b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- campaigns/[id]/page.tsx
- unsubscribe.spec.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- gmail-status-line.tsx
- eslint.config.mjs
- scripts
- cn
- postcss.config.mjs
- auditWith
- plain.test.ts
- client.ts
- render.ts
- tick.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- gmail-connect.spec.ts
- campaigns/actions.ts
- toast.tsx
- visual.spec.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- auth/callback/route.ts
- inventory.tsx
- parse.ts
- require.ts
- withService
- upload.int.test.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- ref_node_crypto
- pg
- new/page.tsx
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- import/actions.ts
- campaign/queries.ts
- attachments/limits.ts
- template/queries.ts
- followup-editor.ts
- signature.ts
- app/layout.tsx
- signature-policy.ts
- suppression-tools.tsx
- mime.ts
- vitest
- connect.ts
- sidebar.tsx
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- recent.ts
- GmailAuthError
- mailboxes/page.tsx
- Button
- senderFor
- Review Focus
- followups.ts
- db/followups.int.test.ts
- campaigns/page.tsx
- cache.ts
- status-sentence.ts
- next-step-card.tsx
- supabase-store.test.ts
- assertPath
- react
- AuthUser
- schedule.int.test.ts
- followup-view.int.test.ts
- attachments.spec.ts
- import.spec.ts
- types.ts
- client.test.ts
- db/server.ts
- campaign-controls.tsx
- seed
- media-wire.test.ts
- preview.int.test.ts
- (app)/page.tsx
- Sender
- make-fixtures.ts
- route.int.test.ts
- home.spec.ts
- add-contacts.int.test.ts
- ist.ts
- require.ts
- template-form.tsx
- u/layout.tsx
- store.ts
- highlight.ts
- @playwright/test
- cleanSignature
- add/page.tsx
- htmlPolicyViolations
- Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan
- convert
- geist
- toHtml

## God Nodes (most connected - your core abstractions)
1. `vitest` - 88 edges
2. `cn()` - 73 edges
3. `Button` - 73 edges
4. `withService()` - 67 edges
5. `withUser()` - 59 edges
6. `Callout()` - 57 edges
7. `react` - 56 edges
8. `next` - 55 edges
9. `requireUser()` - 52 edges
10. `lucide-react` - 50 edges

## Surprising Connections (you probably didn't know these)
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (116 total, 11 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (36): Task 9: Pacing — caps, warm-up, windows, gaps, Risks, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN (+28 more)

### Community 1 - "campaigns/[id]/page.tsx"
Cohesion: 0.12
Nodes (20): CampaignPage(), metadata, STATUS_ORDER, Stat(), StatGroup(), StatProps, DAY, DAY_NAMES (+12 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.08
Nodes (27): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+19 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.05
Nodes (39): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+31 more)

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

### Community 13 - "gmail-status-line.tsx"
Cohesion: 0.23
Nodes (10): MyGmailCard(), gmailStateOf(), GmailStatusLine(), LOOK, Disclosure(), MailboxRow, GMAIL_STATE, GmailState (+2 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "cn"
Cohesion: 0.22
Nodes (26): Loading(), Unresolved(), CampaignsPage(), Rows(), Loading(), Checkbox(), ContactPicker(), daysAgo() (+18 more)

### Community 18 - "auditWith"
Cohesion: 0.15
Nodes (18): 3. Data model (Postgres), ADD_CONTACTS_MAX, Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+10 more)

### Community 19 - "plain.test.ts"
Cohesion: 0.18
Nodes (17): CAMPAIGN_STATUS, CONTACT_STATUS, GLOSSARY_TOOLTIP, IST_NOTE, MAILBOX_STATUS, MESSAGE_STATUS, MODE, TEST_MODE (+9 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (28): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds(), Env (+20 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (46): RFC-5321, Review Focus, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain, Task 4: Template engine — placeholders, fallbacks, spintax, lint (+38 more)

### Community 22 - "tick.ts"
Cohesion: 0.07
Nodes (42): auditWith(), AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config, deferMailboxFollowups() (+34 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.06
Nodes (29): Task 10: Engine tick (claim → check → render → send → record), maxDuration, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S (+21 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.17
Nodes (26): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+18 more)

### Community 27 - "toast.tsx"
Cohesion: 0.29
Nodes (7): ToastContext, ToastInput, ToastItem, toastPanel, ToastTone, ToastView(), TONE_ICON

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.21
Nodes (17): LimitCode, newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY (+9 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.26
Nodes (9): POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT, PUBLIC_PREFIXES, config (+1 more)

### Community 33 - "inventory.tsx"
Cohesion: 0.14
Nodes (23): ImportFlow(), check(), fullMapping(), save(), name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES (+15 more)

### Community 34 - "parse.ts"
Cohesion: 0.11
Nodes (20): nextConfig, papaparse@^5.7.1, papaparse, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, assertSafeZip(), cellText(), cellToString() (+12 more)

### Community 35 - "require.ts"
Cohesion: 0.23
Nodes (9): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+1 more)

### Community 36 - "withService"
Cohesion: 0.13
Nodes (27): Rulings, Task 4: Engine + tick route + Test connection, dynamic, json(), POST(), runtime, AddMailboxResult, FORBIDDEN (+19 more)

### Community 37 - "upload.int.test.ts"
Cohesion: 0.29
Nodes (5): lock(), q(), upload(), tpl(), memoryStore()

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
Nodes (10): disposable-email-domains@^1.0.62, jszip@^3.10.2, disposable-email-domains, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "ref_node_crypto"
Cohesion: 0.13
Nodes (17): oauthSenderFor(), decryptToken(), encryptToken(), Env, loadKey(), tokenAad(), TokenDecryptError, ENV (+9 more)

### Community 44 - "pg"
Cohesion: 0.09
Nodes (20): pg, RECENT_CONTACT_DAYS, ContactListRow, CONTACTS_PAGE_SIZE, ENV, D, MIGRATION, assertTestDatabaseUrl() (+12 more)

### Community 45 - "new/page.tsx"
Cohesion: 0.09
Nodes (32): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), capNote(), ReviewStep(), Row() (+24 more)

### Community 46 - "schedule.ts"
Cohesion: 0.17
Nodes (30): Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), listEligibleContacts(), ReviewCheck, reviewCheck(), assertFollowupsRender() (+22 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.12
Nodes (30): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+22 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.10
Nodes (28): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+20 more)

### Community 50 - "import/actions.ts"
Cohesion: 0.09
Nodes (31): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+23 more)

### Community 51 - "campaign/queries.ts"
Cohesion: 0.14
Nodes (15): ACCESS_RANK, AttachmentSummary, CampaignListRow, ContactProgressRow, FollowupSummaryRow, FollowupView, HomeCampaignRow, HomeSummary (+7 more)

### Community 52 - "attachments/limits.ts"
Cohesion: 0.25
Nodes (11): sanitiseFilename(), ATTACHMENT_ACCEPT, ATTACHMENT_LIMITS, ATTACHMENT_TYPES, ATTACHMENT_WARNING, checkAttachmentLimits(), DOCX_MIME, formatMB() (+3 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.19
Nodes (15): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate(), PreviewContact (+7 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.13
Nodes (32): FollowupsPanel(), initial(), save(), TemplateStep(), next(), FollowupsSection(), newTemplate(), toggle() (+24 more)

### Community 55 - "signature.ts"
Cohesion: 0.11
Nodes (24): refreshSignatureAction(), setSignatureEnabledAction(), SignatureSection(), refresh(), toggle(), ForbiddenError, isUuid(), saveConnection() (+16 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.19
Nodes (10): metadata, RootLayout(), viewport, Toaster(), TooltipProvider(), parseTheme(), getTheme(), Theme (+2 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "suppression-tools.tsx"
Cohesion: 0.20
Nodes (29): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+21 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (56): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+48 more)

### Community 60 - "vitest"
Cohesion: 0.12
Nodes (13): vitest, blob(), q(), sha(), attach(), blob(), q(), sha() (+5 more)

### Community 61 - "connect.ts"
Cohesion: 0.09
Nodes (24): RFC-7636, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, COOKIE_MAX_AGE_S, decodeCookie() (+16 more)

### Community 62 - "sidebar.tsx"
Cohesion: 0.19
Nodes (14): ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem, NavLink() (+6 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.10
Nodes (31): Appendix: audit findings (first-time, non-technical rep), Excluded, Global Constraints, Rulings (decided without asking, per the owner's "no interruptions"), Task 4: Guided "New campaign": Email → People → Follow-ups → Review & start, Vigor Outreach — Simple UI: plain words, one next step, a guided campaign flow, AddableContact, CAMPAIGN_NAME_MAX (+23 more)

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
Cohesion: 0.16
Nodes (12): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+4 more)

### Community 68 - "require.ts"
Cohesion: 0.10
Nodes (27): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+19 more)

### Community 69 - "recent.ts"
Cohesion: 0.23
Nodes (8): RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow, RecentView

### Community 70 - "GmailAuthError"
Cohesion: 0.11
Nodes (21): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+13 more)

### Community 71 - "mailboxes/page.tsx"
Cohesion: 0.12
Nodes (29): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), ImportContactsPage(), maxDuration (+21 more)

### Community 72 - "Button"
Cohesion: 0.17
Nodes (23): AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), ScheduleButton(), StartForm(), submit() (+15 more)

### Community 74 - "Review Focus"
Cohesion: 0.32
Nodes (8): Review Focus, Task 2: Home that tells you what to do next, Task 3: Campaign page leads with one sentence and one bar; details behind a disclosure, Task 5: Mobile that works, Task 6: Lists, editors and empty states that guide (Campaigns, Contacts, Import, Templates, Template editor, Add contacts), Task 7: Admin pages, sidebar and voice rules (Mailboxes, Do-not-email list, quota card, docs), CampaignRow, WARMUP_HELP()

### Community 75 - "followups.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+7 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "campaigns/page.tsx"
Cohesion: 0.19
Nodes (13): metadata, CampaignRow(), QuotaCard(), campaignProgressState(), FILL, Meter(), MeterProps, meterTone() (+5 more)

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "status-sentence.ts"
Cohesion: 0.21
Nodes (14): campaignStatusSentence(), emails(), inWindow(), n(), nextUtcDay(), plural(), safeNextWindow(), sendGapSeconds() (+6 more)

### Community 80 - "next-step-card.tsx"
Cohesion: 0.22
Nodes (11): draftResumeHref(), NextStep, NextStepCard(), NextStepInput, pickNextStep(), NoMailboxCard(), ConnectGmailForm(), NEXT_STEP (+3 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "react"
Cohesion: 0.14
Nodes (21): class-variance-authority, lucide-react, next, react, OPTIONS, CHOICES, FIELDS, Stage (+13 more)

### Community 84 - "AuthUser"
Cohesion: 0.38
Nodes (7): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, repQuota()

### Community 85 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (7): ALL_DAYS, draft(), ENV, messages(), q(), tickDeps(), unknownTo()

### Community 86 - "followup-view.int.test.ts"
Cohesion: 0.24
Nodes (11): READONLY_SCOPE, oauthBox(), q(), sendCamp(), setup(), msg(), tpl(), campaign() (+3 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "types.ts"
Cohesion: 0.11
Nodes (19): Task 1: Plain-language foundation (copy module, status words, IST sentences, progress meter), BadgeTone, CAMPAIGN, HELP_STATUSES, MESSAGE, Spec, StatusBadgeProps, AppEvent (+11 more)

### Community 90 - "client.test.ts"
Cohesion: 0.08
Nodes (17): Task 7: Gmail client + MIME builder, TickDeps, dryRunSender(), MailboxAuth, NotAllowedMailbox, allowed, draftsCreate, gmailFactory (+9 more)

### Community 91 - "db/server.ts"
Cohesion: 0.13
Nodes (15): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction(), cookieFor(), deps() (+7 more)

### Community 92 - "campaign-controls.tsx"
Cohesion: 0.36
Nodes (10): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants (+2 more)

### Community 94 - "media-wire.test.ts"
Cohesion: 0.18
Nodes (7): googleapis@^191.0.0, googleapis, SEND_MEDIA_OPTS, RFC822, seen, server, RFC-822

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "(app)/page.tsx"
Cohesion: 0.31
Nodes (8): firstName(), HomePage(), metadata, myOauthMailboxes(), GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 97 - "Sender"
Cohesion: 0.27
Nodes (6): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, Sender

### Community 98 - "make-fixtures.ts"
Cohesion: 0.13
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 99 - "route.int.test.ts"
Cohesion: 0.28
Nodes (5): unsubscribe(), UnsubscribeSource, emailOf(), SECRET, seed()

### Community 100 - "home.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, PEOPLE, pool, THEMES, VIEWPORTS

### Community 101 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 102 - "ist.ts"
Cohesion: 0.35
Nodes (9): scheduleZoneDefaults(), APP_TIME_ZONE, asDate(), formatDateTimeIST(), formatDayIST(), formatTimeIST(), formatWhenIST(), tomorrowYmd() (+1 more)

### Community 103 - "require.ts"
Cohesion: 0.31
Nodes (7): devUser(), endsWithDomain(), Env, resolveUser(), SessionUser, supabaseSessionUser(), UserRole

### Community 104 - "template-form.tsx"
Cohesion: 0.07
Nodes (45): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), duplicateTemplateAction(), finalizeAttachmentAction(), removeAttachmentAction(), saveTemplateAction(), SaveTemplateResult (+37 more)

### Community 106 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 107 - "highlight.ts"
Cohesion: 0.31
Nodes (5): MARK, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 108 - "@playwright/test"
Cohesion: 0.33
Nodes (3): pool, @playwright/test@^1.65.2, @playwright/test

### Community 109 - "cleanSignature"
Cohesion: 0.25
Nodes (9): SignatureSectionProps, MyGmailSignature, CleanSignature, cleanSignature(), FlaggedLink, SIGNATURE_MAX_BYTES, CO, ok() (+1 more)

### Community 110 - "add/page.tsx"
Cohesion: 0.47
Nodes (5): AddContactsPage(), metadata, ELIGIBLE_LIMIT, listAddableContacts(), getCampaign()

### Community 111 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 112 - "Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan"
Cohesion: 0.50
Nodes (3): Global Constraints, Self-review notes, Vigor Outreach — Phase 0+1 (Foundations & MVP Send) Implementation Plan

### Community 113 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 115 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

## Knowledge Gaps
- **14 isolated node(s):** `RFC-9110`, `RFC-8058`, `RFC-8058`, `RFC-822`, `RFC-5322` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 826 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `campaigns/[id]/page.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `plain.test.ts`, `render.ts`, `tick.ts`, `tick.int.test.ts`, `auth/callback/route.ts`, `inventory.tsx`, `parse.ts`, `require.ts`, `withService`, `upload.int.test.ts`, `sniff.test.ts`, `import.test.ts`, `ref_node_crypto`, `pg`, `new/page.tsx`, `schedule.ts`, `followup-progress.ts`, `attachments/limits.ts`, `followup-editor.ts`, `signature.ts`, `mime.ts`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `recent.ts`, `GmailAuthError`, `followups.ts`, `db/followups.int.test.ts`, `campaigns/page.tsx`, `cache.ts`, `status-sentence.ts`, `next-step-card.tsx`, `supabase-store.test.ts`, `react`, `schedule.int.test.ts`, `followup-view.int.test.ts`, `client.test.ts`, `db/server.ts`, `media-wire.test.ts`, `preview.int.test.ts`, `(app)/page.tsx`, `make-fixtures.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`, `ist.ts`, `template-form.tsx`, `highlight.ts`, `cleanSignature`, `htmlPolicyViolations`?**
  _High betweenness centrality (0.190) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9110`, `RFC-8058`, `RFC-8058` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08710801393728224 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `devDependencies`, `auditWith`, `tick.ts`, `tick.int.test.ts`, `gmail-connect.spec.ts`, `upload.ts`, `upload.int.test.ts`, `campaign.spec.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `signature.ts`, `vitest`, `connect.ts`, `followup-checks.int.test.ts`, `followups.spec.ts`, `followups.ts`, `db/followups.int.test.ts`, `schedule.int.test.ts`, `followup-view.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `db/server.ts`, `route.int.test.ts`, `home.spec.ts`, `add-contacts.int.test.ts`, `@playwright/test`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `campaigns/[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._