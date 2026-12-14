# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 310 files · ~220,584 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2206 nodes · 6681 edges · 109 communities (94 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 146 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `44419a00`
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
- campaigns/[id]/page.tsx
- postcss.config.mjs
- add-contacts.ts
- template-form.tsx
- client.ts
- render.ts
- tick.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- @playwright/test
- campaigns/actions.ts
- inventory.tsx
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
- followups.test.tsx
- db.ts
- withUser
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- copy.ts
- followup-checks.int.test.ts
- templates/actions.ts
- signature-policy.test.ts
- followups-section.tsx
- mx.ts
- app/layout.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- vitest
- signature.ts
- FlaggedLink
- templates/actions.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- prepare
- htmlPolicyViolations
- db/server.ts
- clsx
- senderFor
- react-dom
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
- Sender
- require.ts
- attachments.spec.ts
- import.spec.ts
- template-preview.tsx
- client.test.ts
- oauth-callback.int.test.ts
- package.json
- convert
- senderFor
- cleanImage
- u/layout.tsx
- attachments.int.test.ts
- make-fixtures.ts
- route.int.test.ts
- add-contacts.int.test.ts
- result-copy.ts
- (app)/page.tsx
- cleanStyle
- highlight.ts
- @radix-ui/react-alert-dialog
- store.ts
- seed
- deps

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
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (109 total, 15 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.10
Nodes (33): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN (+25 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.16
Nodes (18): capNote(), ReviewStep(), Row(), FollowupAccessNotice(), followupSummary(), DAY, DAY_NAMES, dayList() (+10 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.09
Nodes (25): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+17 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+15 more)

### Community 5 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2, @types/pg@^8.23.1 (+14 more)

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
Cohesion: 0.16
Nodes (16): @radix-ui/react-dialog, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+8 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.09
Nodes (67): TestMailboxButton(), MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+59 more)

### Community 18 - "add-contacts.ts"
Cohesion: 0.15
Nodes (26): Task 11: Templates & campaign builder UI, ADD_CONTACTS_MAX, addContactsToCampaign(), AddRefusal, AddRefusalReason, ackCovers(), Candidate, classifyCandidates() (+18 more)

### Community 19 - "template-form.tsx"
Cohesion: 0.12
Nodes (18): saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), onFile(), save(), PreviewContact (+10 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (37): Task 7: Gmail client + MIME builder, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env (+29 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (35): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+27 more)

### Community 22 - "tick.ts"
Cohesion: 0.08
Nodes (28): MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ChainRow, ClaimedRow, Config, Env (+20 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (33): Task 10: Engine tick (claim → check → render → send → record), dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS (+25 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.19
Nodes (24): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+16 more)

### Community 27 - "inventory.tsx"
Cohesion: 0.08
Nodes (41): class-variance-authority, name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row() (+33 more)

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.12
Nodes (24): collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError (+16 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.13
Nodes (20): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+12 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), InternalStream, MAX_ROWS (+6 more)

### Community 35 - "preview.ts"
Cohesion: 0.16
Nodes (15): recentContacts(), buildImportPreview(), clean(), ColumnMapping, ContactRow, NewRow, RecentBadge, Row (+7 more)

### Community 36 - "campaign-controls.tsx"
Cohesion: 0.41
Nodes (9): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants (+1 more)

### Community 37 - "Review Focus"
Cohesion: 0.15
Nodes (12): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect (+4 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (19): centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF, plausibleLocal() (+11 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "import.test.ts"
Cohesion: 0.23
Nodes (9): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), HEADERS (+1 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "followups.test.tsx"
Cohesion: 0.28
Nodes (7): Toaster(), toastPanel, ToastView(), render(), router, section(), TEMPLATES

### Community 44 - "db.ts"
Cohesion: 0.17
Nodes (13): RECENT_CONTACT_DAYS, assertTestDatabaseUrl(), CampaignWithMessage, createCampaignWithMessage(), createMailbox(), createUser(), DEFAULT_TEST_DOMAIN, resetDb() (+5 more)

### Community 45 - "withUser"
Cohesion: 0.11
Nodes (29): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+21 more)

### Community 46 - "schedule.ts"
Cohesion: 0.12
Nodes (24): AttachmentSummary, CampaignListRow, ContactProgressRow, FollowupSummaryRow, FollowupView, MailboxOption, MessageRow, RawProgressMessage (+16 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.05
Nodes (73): Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 4: Engine + tick route + Test connection, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction() (+65 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.11
Nodes (26): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), followupCounts() (+18 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "followup-checks.int.test.ts"
Cohesion: 0.19
Nodes (16): createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), inCampaign(), draft(), tpl(), oauthBox(), q() (+8 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.15
Nodes (24): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+16 more)

### Community 53 - "signature-policy.test.ts"
Cohesion: 0.29
Nodes (6): parse5@^7.3.0, parse5, SIGNATURE_MAX_BYTES, CO, ok(), okCo()

### Community 54 - "followups-section.tsx"
Cohesion: 0.15
Nodes (29): FollowupsPanel(), initial(), save(), FollowupsSection(), newTemplate(), toggle(), FollowupsSectionProps, CreateTemplate (+21 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "app/layout.tsx"
Cohesion: 0.13
Nodes (16): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+8 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (26): CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, escAttr(), escText(), FONT_SIZE_KEYWORDS, IMG_STYLE_PROPS (+18 more)

### Community 58 - "UiInventory"
Cohesion: 0.18
Nodes (30): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+22 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (56): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+48 more)

### Community 60 - "vitest"
Cohesion: 0.17
Nodes (8): vitest, blob(), q(), sha(), files(), root, scanned, TOKEN_SOURCE

### Community 61 - "signature.ts"
Cohesion: 0.09
Nodes (29): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), SignatureSection(), refresh(), toggle(), ForbiddenError, isUuid() (+21 more)

### Community 62 - "FlaggedLink"
Cohesion: 0.67
Nodes (3): SignatureSectionProps, MyGmailSignature, FlaggedLink

### Community 63 - "templates/actions.ts"
Cohesion: 0.14
Nodes (20): AttachmentActionResult, duplicateTemplateAction(), SaveTemplateResult, duplicate(), duplicateTemplate(), liveCampaignCount(), LOCKED_BY_LIVE_CAMPAIGN_COPY, lockedCopy() (+12 more)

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
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 68 - "require.ts"
Cohesion: 0.05
Nodes (57): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+49 more)

### Community 69 - "prepare"
Cohesion: 0.20
Nodes (9): deferMailboxFollowups(), nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback (+1 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "db/server.ts"
Cohesion: 0.13
Nodes (11): pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+3 more)

### Community 75 - "draft.ts"
Cohesion: 0.19
Nodes (17): LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, EligibleContact, eligibleRows(), isId(), listAddableContacts() (+9 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "followups.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+7 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.21
Nodes (9): submit(), ALL_DAYS, draft(), ENV, messages(), q(), status(), tickDeps() (+1 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.10
Nodes (43): lucide-react, next, react, AddContactsForm(), AddContactsPage(), metadata, ContactsStep(), next() (+35 more)

### Community 84 - "recent.ts"
Cohesion: 0.20
Nodes (10): 3. Data model (Postgres), RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 85 - "Sender"
Cohesion: 0.21
Nodes (7): TestMailboxDeps, classifySendError(), deliver(), ReplyCheck, SendJob, TickDeps, Sender

### Community 86 - "require.ts"
Cohesion: 0.23
Nodes (8): AuthUser, devUser(), endsWithDomain(), Env, resolveUser(), SessionUser, UserRole, D

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "template-preview.tsx"
Cohesion: 0.39
Nodes (7): AttachmentList(), contactLabel(), TemplatePreview(), TemplatePreviewProps, renderTemplate(), templateVars(), TemplateVarSource

### Community 90 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 91 - "oauth-callback.int.test.ts"
Cohesion: 0.08
Nodes (30): DisconnectDeps, Env, loadAuths(), saveConnection(), decryptToken(), encryptToken(), Env, loadKey() (+22 more)

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, @tailwindcss/postcss@^4, @types/react-dom@^19, engines, node, name (+7 more)

### Community 93 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 95 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 97 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.12
Nodes (11): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, dir, HEADERS, lead, merged (+3 more)

### Community 99 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 100 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 101 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 102 - "(app)/page.tsx"
Cohesion: 0.25
Nodes (12): MyGmailCard(), NoMailboxCard(), metadata, OverviewPage(), Stat(), StatGroup(), StatProps, APP_TIME_ZONE (+4 more)

### Community 103 - "cleanStyle"
Cohesion: 0.33
Nodes (6): boxOffset(), boxValues(), cleanStyle(), opaqueBackground(), readableFontSize(), sizeOk()

### Community 104 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 106 - "store.ts"
Cohesion: 0.16
Nodes (14): dynamic, PUT(), runtime, ATTACHMENT_LIMITS, Env, isNotFound(), isPendingPath(), isPendingPathFor() (+6 more)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-8058`, `RFC-822`, `RFC-822`, `RFC-822`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 791 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `review-step.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `client.ts`, `render.ts`, `tick.int.test.ts`, `upload.ts`, `auth/callback/route.ts`, `preview.ts`, `sniff.test.ts`, `import.test.ts`, `followups.test.tsx`, `db.ts`, `withUser`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `copy.ts`, `followup-checks.int.test.ts`, `templates/actions.ts`, `signature-policy.test.ts`, `followups-section.tsx`, `mx.ts`, `UiInventory`, `mime.ts`, `signature.ts`, `templates/actions.ts`, `contrast.test.ts`, `require.ts`, `prepare`, `htmlPolicyViolations`, `db/server.ts`, `draft.ts`, `db/followups.int.test.ts`, `followups.ts`, `cache.ts`, `schedule.int.test.ts`, `supabase-store.test.ts`, `Button`, `recent.ts`, `require.ts`, `client.test.ts`, `oauth-callback.int.test.ts`, `package.json`, `attachments.int.test.ts`, `make-fixtures.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`, `result-copy.ts`, `(app)/page.tsx`, `highlight.ts`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-8058`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09581646423751687 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `package.json`, `add-contacts.ts`, `tick.ts`, `tick.int.test.ts`, `@playwright/test`, `upload.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followup-checks.int.test.ts`, `vitest`, `signature.ts`, `templates/actions.ts`, `followups.spec.ts`, `draft.ts`, `db/followups.int.test.ts`, `followups.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `oauth-callback.int.test.ts`, `package.json`, `attachments.int.test.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `unsubscribe.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08677098150782361 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `review-step.tsx`, `unsubscribe.spec.ts`, `package.json`, `app/layout.tsx`, `campaigns/[id]/page.tsx`, `template-form.tsx`, `campaigns/actions.ts`, `auth/callback/route.ts`, `import/actions.ts`, `campaign-controls.tsx`, `followups.test.tsx`, `withUser`, `actions.int.test.ts`, `copy.ts`, `templates/actions.ts`, `followups-section.tsx`, `app/layout.tsx`, `UiInventory`, `signature.ts`, `templates/actions.ts`, `require.ts`, `require.ts`, `package.json`, `u/layout.tsx`, `(app)/page.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._