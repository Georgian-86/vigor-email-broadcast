# Graph Report - vigor-email-broadcast  (2026-12-15)

## Corpus Check
- 313 files · ~224,487 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2220 nodes · 6727 edges · 105 communities (90 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 147 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `459b6599`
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
- oauth.ts
- eslint.config.mjs
- scripts
- campaigns/[id]/page.tsx
- postcss.config.mjs
- withService
- deps
- client.ts
- render.ts
- tick.ts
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
- require.ts
- mailboxes/actions.ts
- upload.int.test.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- oauth-store.ts
- vitest
- new/page.tsx
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- preview.ts
- templates/[id]/page.tsx
- templates/actions.ts
- template/queries.ts
- followup-editor.ts
- mx.ts
- sidebar.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- tokens.test.ts
- reply-check.test.ts
- inventory.tsx
- followup-checks.int.test.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc/route.ts
- require.ts
- geist
- GmailAuthError
- pool-config.ts
- date-fns@^4.4.0
- senderFor
- cleanImage
- draft.ts
- db/followups.int.test.ts
- followups.ts
- cache.ts
- import/limits.test.ts
- supabase-store.test.ts
- assertPath
- Button
- dailyCap
- attachments.spec.ts
- import.spec.ts
- types.ts
- client.test.ts
- signature.ts
- @radix-ui/react-slot
- seed
- senderFor
- preview.int.test.ts
- prepare
- make-fixtures.ts
- convert
- result-copy.ts
- preview-tabs.tsx
- InternalStream
- import-flow.tsx
- u/layout.tsx
- store.ts
- toHtml
- react-dom
- package.json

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
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (105 total, 15 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (22): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+14 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.15
Nodes (21): capNote(), ReviewStep(), Row(), AttachmentList(), followupSummary(), DAY, DAY_NAMES, dayList() (+13 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.09
Nodes (26): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+18 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.08
Nodes (24): dependencies, class-variance-authority@^0.7.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3, papaparse@^5.7.1 (+16 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (26): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+18 more)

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
Cohesion: 0.09
Nodes (28): RFC-7636, GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, COOKIE_MAX_AGE_S (+20 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "campaigns/[id]/page.tsx"
Cohesion: 0.12
Nodes (49): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+41 more)

### Community 18 - "withService"
Cohesion: 0.12
Nodes (28): Task 4: Engine + tick route + Test connection, addMailbox(), AUTH_MODES, changeMailboxAuthMode(), Env, readable(), STATUSES, testMailbox() (+20 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (34): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds(), Env (+26 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+30 more)

### Community 22 - "tick.ts"
Cohesion: 0.06
Nodes (37): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow (+29 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.07
Nodes (33): Task 10: Engine tick (claim → check → render → send → record), dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS (+25 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.12
Nodes (33): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+25 more)

### Community 27 - "followups-section.tsx"
Cohesion: 0.15
Nodes (16): class-variance-authority, FollowupAccessNotice(), FollowupsSectionProps, CreateTemplate, ToastContext, ToastInput, ToastItem, ToastTone (+8 more)

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.19
Nodes (20): AttachmentActionResult, SaveTemplateResult, LimitCode, newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "auth/callback/route.ts"
Cohesion: 0.19
Nodes (13): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+5 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.14
Nodes (19): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+11 more)

### Community 34 - "parse.ts"
Cohesion: 0.17
Nodes (14): jszip@^3.10.2, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+6 more)

### Community 35 - "require.ts"
Cohesion: 0.16
Nodes (15): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient (+7 more)

### Community 36 - "mailboxes/actions.ts"
Cohesion: 0.19
Nodes (11): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), run() (+3 more)

### Community 37 - "upload.int.test.ts"
Cohesion: 0.29
Nodes (5): lock(), q(), upload(), tpl(), memoryStore()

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
Cohesion: 0.17
Nodes (12): classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview() (+4 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "oauth-store.ts"
Cohesion: 0.20
Nodes (12): saveConnection(), decryptToken(), encryptToken(), Env, loadKey(), tokenAad(), TokenDecryptError, ENV (+4 more)

### Community 44 - "vitest"
Cohesion: 0.06
Nodes (45): pg, vitest, ADD_CONTACTS_MAX, RECENT_CONTACT_DAYS, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), blob() (+37 more)

### Community 45 - "new/page.tsx"
Cohesion: 0.14
Nodes (20): Rulings, LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS (+12 more)

### Community 46 - "schedule.ts"
Cohesion: 0.07
Nodes (64): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+56 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.13
Nodes (24): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+16 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.10
Nodes (28): Tick (every 5 s since 0010; idle ticks exit after one cheap query), analyse(), Analysis, ChainState, CountRow, ended(), followupChain(), FollowupCounts (+20 more)

### Community 50 - "preview.ts"
Cohesion: 0.14
Nodes (14): GENERIC_IMPORT_ERROR, INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, ColumnMapping, ContactRow, ImportPreview, InvalidReason (+6 more)

### Community 51 - "templates/[id]/page.tsx"
Cohesion: 0.43
Nodes (6): metadata, TemplatePage(), listIn(), listTemplateAttachments(), getTemplate(), previewContacts()

### Community 52 - "templates/actions.ts"
Cohesion: 0.19
Nodes (20): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+12 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.13
Nodes (20): SignatureSectionProps, MailboxOauthStatus, Template, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), CleanSignature, cleanSignature() (+12 more)

### Community 54 - "followup-editor.ts"
Cohesion: 0.08
Nodes (39): FollowupsPanel(), initial(), save(), next(), FollowupsSection(), newTemplate(), toggle(), addFollowupRow() (+31 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "sidebar.tsx"
Cohesion: 0.09
Nodes (32): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+24 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "UiInventory"
Cohesion: 0.16
Nodes (33): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+25 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (55): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+47 more)

### Community 60 - "tokens.test.ts"
Cohesion: 0.40
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 61 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 62 - "inventory.tsx"
Cohesion: 0.07
Nodes (42): OverviewPage(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section() (+34 more)

### Community 63 - "followup-checks.int.test.ts"
Cohesion: 0.13
Nodes (24): createDraftCampaign(), setCampaignMode(), setCampaignTemplate(), duplicateTemplate(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError (+16 more)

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
Cohesion: 0.10
Nodes (27): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+19 more)

### Community 70 - "GmailAuthError"
Cohesion: 0.12
Nodes (19): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+11 more)

### Community 71 - "pool-config.ts"
Cohesion: 0.29
Nodes (6): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 74 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 75 - "draft.ts"
Cohesion: 0.17
Nodes (18): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, ELIGIBLE_LIMIT (+10 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "followups.ts"
Cohesion: 0.23
Nodes (15): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+7 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 80 - "import/limits.test.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.10
Nodes (48): lucide-react, next, react, RemoveSuppressionButton(), AddContactsForm(), CampaignControls(), ContactsStep(), next() (+40 more)

### Community 86 - "dailyCap"
Cohesion: 0.23
Nodes (10): Task 5.5: Design system tokens, UI primitives, app shell, estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active (+2 more)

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
Nodes (22): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), SignatureSection(), refresh(), toggle(), isUuid(), signatureResultCopy() (+14 more)

### Community 94 - "senderFor"
Cohesion: 0.25
Nodes (3): fakeSender(), senderFor(), gmailRfc()

### Community 95 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 96 - "prepare"
Cohesion: 0.20
Nodes (11): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback, isVerifiedMessageId() (+3 more)

### Community 98 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 99 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 101 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 102 - "preview-tabs.tsx"
Cohesion: 0.22
Nodes (16): name(), PreviewTabs(), MyGmailCard(), contactLabel(), TemplatePreview(), TemplatePreviewProps, Tabs, TabsContent() (+8 more)

### Community 104 - "import-flow.tsx"
Cohesion: 0.13
Nodes (18): FIELDS, Stage, Upload, duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb() (+10 more)

### Community 106 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 109 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

### Community 111 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

## Knowledge Gaps
- **14 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-5322` (+9 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 791 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `review-step.tsx`, `unsubscribe.spec.ts`, `devDependencies`, `oauth.ts`, `withService`, `client.ts`, `render.ts`, `tick.int.test.ts`, `campaigns/actions.ts`, `followups-section.tsx`, `auth/callback/route.ts`, `parse.ts`, `require.ts`, `upload.int.test.ts`, `sniff.test.ts`, `import.test.ts`, `oauth-store.ts`, `new/page.tsx`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `preview.ts`, `templates/actions.ts`, `template/queries.ts`, `followup-editor.ts`, `mx.ts`, `UiInventory`, `mime.ts`, `tokens.test.ts`, `reply-check.test.ts`, `inventory.tsx`, `followup-checks.int.test.ts`, `contrast.test.ts`, `require.ts`, `pool-config.ts`, `db/followups.int.test.ts`, `followups.ts`, `cache.ts`, `import/limits.test.ts`, `supabase-store.test.ts`, `Button`, `dailyCap`, `client.test.ts`, `signature.ts`, `preview.int.test.ts`, `prepare`, `result-copy.ts`, `preview-tabs.tsx`, `package.json`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _14 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `vitest` to `package.json`, `withService`, `tick.ts`, `tick.int.test.ts`, `@playwright/test`, `upload.ts`, `upload.int.test.ts`, `campaign.spec.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followup-checks.int.test.ts`, `followups.spec.ts`, `pool-config.ts`, `draft.ts`, `db/followups.int.test.ts`, `followups.ts`, `attachments.spec.ts`, `import.spec.ts`, `signature.ts`, `package.json`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `review-step.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `review-step.tsx`, `unsubscribe.spec.ts`, `package.json`, `campaigns/[id]/page.tsx`, `campaigns/actions.ts`, `followups-section.tsx`, `upload.ts`, `auth/callback/route.ts`, `import/actions.ts`, `require.ts`, `mailboxes/actions.ts`, `new/page.tsx`, `actions.int.test.ts`, `templates/[id]/page.tsx`, `templates/actions.ts`, `sidebar.tsx`, `UiInventory`, `require.ts`, `draft.ts`, `import/limits.test.ts`, `signature.ts`, `import-flow.tsx`, `u/layout.tsx`, `package.json`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._