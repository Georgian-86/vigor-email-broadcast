# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 294 files · ~194,900 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2049 nodes · 6003 edges · 97 communities (85 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 130 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `db1ad27b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- tick.ts
- recent.ts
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
- suppressions/page.tsx
- postcss.config.mjs
- db/server.ts
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- Button
- Vigor Outreach — Design System (DESIGN.md)
- oauth.ts
- tick.int.test.ts
- cn
- oauth-callback.int.test.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- route.int.test.ts
- import/actions.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- withService
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- campaign-controls.tsx
- db.ts
- package.json
- schedule.ts
- withService
- admin.spec.ts
- next
- copy.ts
- Callout
- templates/actions.ts
- cleanSignature
- followups.ts
- mx.ts
- dailyCap
- signature-policy.ts
- mime.ts
- Vigor Outreach — Technical Architecture
- add-contacts.int.test.ts
- signature.ts
- TemplateForm
- template-form.tsx
- vitest
- Phase 2 backlog (deferred from Phase 1 reviews)
- cleanImage
- store.ts
- require.ts
- geist
- htmlPolicyViolations
- preview.ts
- tick/route.ts
- schedule.int.test.ts
- unsubscribe.spec.ts
- convert
- db/followups.int.test.ts
- campaigns/actions.ts
- cache.ts
- reply-check.test.ts
- inventory.tsx
- supabase-store.test.ts
- assertPath
- new/page.tsx
- oauthSenderFor
- template/queries.ts
- preview.int.test.ts
- attachments.spec.ts
- import.spec.ts
- (app)/page.tsx
- auditWith
- date-fns@^4.4.0
- attachments.int.test.ts
- u/layout.tsx
- senderFor
- InternalStream
- @radix-ui/react-tabs

## God Nodes (most connected - your core abstractions)
1. `vitest` - 75 edges
2. `Button` - 68 edges
3. `cn()` - 67 edges
4. `withService()` - 62 edges
5. `Callout()` - 53 edges
6. `withUser()` - 52 edges
7. `next` - 52 edges
8. `requireUser()` - 51 edges
9. `react` - 48 edges
10. `UiInventory()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 12 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.09
Nodes (29): Task 5.5: Design system tokens, UI primitives, app shell, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, dailyCap(), DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+21 more)

### Community 1 - "tick.ts"
Cohesion: 0.07
Nodes (32): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ClaimedRow, classifySendError(), Config (+24 more)

### Community 2 - "recent.ts"
Cohesion: 0.17
Nodes (13): 3. Data model (Postgres), recentContactsAction(), RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, recentContacts() (+5 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.09
Nodes (23): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, papaparse@^5.7.1 (+15 more)

### Community 5 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, eslint@^9, eslint-config-next@15.5.29, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^22.20.7, @types/nodemailer@^8.0.2, @types/papaparse@^5.5.2 (+16 more)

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
Cohesion: 0.09
Nodes (30): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+22 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.06
Nodes (94): date-fns-tz, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+86 more)

### Community 18 - "db/server.ts"
Cohesion: 0.15
Nodes (11): pool, pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS (+3 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (26): BOUNCE_LOCALPARTS, checkThread(), classifyThread(), decodeKey(), DraftData, draftIds(), Env, fromAddress() (+18 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+29 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "Button"
Cohesion: 0.17
Nodes (20): AppError(), ConnectForm(), MyGmailCard(), ReconnectToImport(), SignatureSection(), Button, EmailPreview(), EmailPreviewProps (+12 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.13
Nodes (16): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+8 more)

### Community 26 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (23): Task 10: Engine tick (claim → check → render → send → record), ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+15 more)

### Community 27 - "cn"
Cohesion: 0.15
Nodes (19): AttachmentList(), contactLabel(), TemplatePreview(), TemplatePreviewProps, controlClasses, SelectOption, SelectProps, Align (+11 more)

### Community 28 - "oauth-callback.int.test.ts"
Cohesion: 0.09
Nodes (23): AuthUser, UserRole, DisconnectDeps, Env, loadAuths(), saveConnection(), SignatureDeps, decryptToken() (+15 more)

### Community 29 - "upload.ts"
Cohesion: 0.17
Nodes (21): LimitCode, isPendingPath(), isPendingPathFor(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.11
Nodes (26): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+18 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.18
Nodes (14): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+6 more)

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "draft.ts"
Cohesion: 0.18
Nodes (23): LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact, eligibleRows(), isId() (+15 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.12
Nodes (11): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, dir, HEADERS, lead, merged (+3 more)

### Community 37 - "withService"
Cohesion: 0.08
Nodes (34): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Risks, Rulings, Task 4: Engine + tick route + Test connection, Vigor Outreach — Per-user OAuth "Connect my Gmail" (second mailbox-auth mode) (+26 more)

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
Cohesion: 0.18
Nodes (9): Task 6: Contacts import flow + suppression check (UI + server action), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, suggestMapping(), HEADERS (+1 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "campaign-controls.tsx"
Cohesion: 0.36
Nodes (9): RemoveSuppressionButton(), DisconnectGmailButton(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps, buttonVariants, dialogPanel (+1 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (16): D, q(), steps(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox() (+8 more)

### Community 45 - "package.json"
Cohesion: 0.12
Nodes (15): disposable-email-domains@^1.0.62, @radix-ui/react-select@^2.4.2, @radix-ui/react-toast@^1.3.2, @radix-ui/react-tooltip@^1.4.2, @types/pg@^8.23.1, engines, node, name (+7 more)

### Community 46 - "schedule.ts"
Cohesion: 0.11
Nodes (34): Task 11: Templates & campaign builder UI, addContactsToCampaign(), ackCovers(), AttachmentSummary, CampaignListRow, MailboxOption, MessageRow, ReviewCheck (+26 more)

### Community 47 - "withService"
Cohesion: 0.06
Nodes (57): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run(), TestMailboxButton() (+49 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.06
Nodes (13): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+5 more)

### Community 49 - "next"
Cohesion: 0.13
Nodes (27): class-variance-authority, lucide-react, next, react, OPTIONS, CHOICES, FIELDS, Stage (+19 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "Callout"
Cohesion: 0.16
Nodes (19): saveContactsAction(), AddContactsForm(), AddContactsPage(), metadata, ContactsStep(), next(), WizardFooter(), LoginButton() (+11 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.21
Nodes (19): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+11 more)

### Community 53 - "cleanSignature"
Cohesion: 0.24
Nodes (9): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), PreviewSignature, CO, ok() (+1 more)

### Community 54 - "followups.ts"
Cohesion: 0.26
Nodes (10): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+2 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "dailyCap"
Cohesion: 0.31
Nodes (7): estimateSchedule(), pad(), ScheduleEstimate, seconds(), active, monday, WEEKDAYS

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "mime.ts"
Cohesion: 0.15
Nodes (20): nodemailer@^10.6.3, nodemailer, isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMimeMessage(), buildMimeWithText(), hasLineBreak() (+12 more)

### Community 59 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.10
Nodes (27): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), SignatureSectionProps, NO_RETRY, isUuid() (+19 more)

### Community 62 - "TemplateForm"
Cohesion: 0.27
Nodes (8): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save()

### Community 63 - "template-form.tsx"
Cohesion: 0.15
Nodes (18): AttachmentActionResult, SaveTemplateResult, TemplateAttachment, LOCKED_BY_LIVE_CAMPAIGN_COPY, lockedCopy(), saveTemplate(), TemplateLocked, TemplateNotFound (+10 more)

### Community 64 - "vitest"
Cohesion: 0.15
Nodes (9): vitest, blob(), q(), sha(), MIGRATION, files(), root, scanned (+1 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 67 - "store.ts"
Cohesion: 0.10
Nodes (21): dynamic, PUT(), runtime, dynamic, json(), maxDuration, POST(), runtime (+13 more)

### Community 68 - "require.ts"
Cohesion: 0.07
Nodes (46): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+38 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 71 - "preview.ts"
Cohesion: 0.19
Nodes (12): classifyRow(), normalizeEmail(), buildImportPreview(), clean(), ContactRow, ImportPreview, NewRow, PreviewOptions (+4 more)

### Community 72 - "tick/route.ts"
Cohesion: 0.29
Nodes (9): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest(), assertTickConfig() (+1 more)

### Community 73 - "schedule.int.test.ts"
Cohesion: 0.14
Nodes (9): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps() (+1 more)

### Community 74 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.19
Nodes (19): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+11 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 80 - "inventory.tsx"
Cohesion: 0.18
Nodes (32): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+24 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.15
Nodes (12): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, signedUploadRequest(), BUCKET, ALLOWED, handle(), json(), notFound() (+4 more)

### Community 82 - "assertPath"
Cohesion: 0.21
Nodes (9): assertPath(), isNotFound(), localStore(), file(), files(), StoreError, supabaseStore(), bucket() (+1 more)

### Community 83 - "new/page.tsx"
Cohesion: 0.09
Nodes (38): saveModeAction(), saveScheduleAction(), saveTemplateStepAction(), ModeStep(), next(), LATER_DEFAULTS, metadata, NewCampaignPage() (+30 more)

### Community 84 - "oauthSenderFor"
Cohesion: 0.15
Nodes (15): Review Focus, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 5: Connect / callback / disconnect, Task 6: UI, Task 7: Docs + env, GmailAuthError (+7 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.19
Nodes (15): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, getTemplate(), mailboxSignature(), PreviewContact (+7 more)

### Community 86 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "(app)/page.tsx"
Cohesion: 0.21
Nodes (11): react-dom, NoMailboxCard(), metadata, OverviewPage(), Stat(), StatGroup(), StatProps, GmailNotice (+3 more)

### Community 90 - "auditWith"
Cohesion: 0.21
Nodes (13): auditWith(), AddRefusalReason, Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason, Row (+5 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.33
Nodes (6): attach(), blob(), q(), sha(), useInLiveCampaign(), mailbox()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 738 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `recent.ts`, `devDependencies`, `suppressions/page.tsx`, `db/server.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `Button`, `oauth.ts`, `tick.int.test.ts`, `cn`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `make-fixtures.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `db.ts`, `package.json`, `withService`, `next`, `copy.ts`, `templates/actions.ts`, `cleanSignature`, `followups.ts`, `mx.ts`, `dailyCap`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `require.ts`, `htmlPolicyViolations`, `preview.ts`, `schedule.int.test.ts`, `db/followups.int.test.ts`, `cache.ts`, `reply-check.test.ts`, `inventory.tsx`, `supabase-store.test.ts`, `oauthSenderFor`, `preview.int.test.ts`, `(app)/page.tsx`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0944741532976827 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `tick.ts`, `package.json`, `tick.int.test.ts`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `package.json`, `schedule.ts`, `withService`, `admin.spec.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `vitest`, `schedule.int.test.ts`, `db/followups.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `auditWith`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07317073170731707 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `package.json`, `app/layout.tsx`, `suppressions/page.tsx`, `resolveUser`, `Button`, `route.int.test.ts`, `import/actions.ts`, `campaign-controls.tsx`, `package.json`, `withService`, `copy.ts`, `Callout`, `templates/actions.ts`, `signature.ts`, `template-form.tsx`, `require.ts`, `campaigns/actions.ts`, `inventory.tsx`, `new/page.tsx`, `template/queries.ts`, `(app)/page.tsx`, `u/layout.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._