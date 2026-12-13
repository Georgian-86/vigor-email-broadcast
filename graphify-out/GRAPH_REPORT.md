# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 293 files · ~191,705 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2025 nodes · 5961 edges · 97 communities (86 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 129 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9cbe3b2e`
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
- gc/route.ts
- Vigor Outreach — Design System (DESIGN.md)
- oauth.ts
- tick.int.test.ts
- template-editor.tsx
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
- schedule.ts
- schedule.ts
- withService
- admin.spec.ts
- Button
- connect.ts
- campaigns/[id]/page.tsx
- templates/actions.ts
- my-gmail.ts
- followups.ts
- ref_node_path
- dailyCap
- signature-policy.ts
- signature-section.tsx
- Vigor Outreach — Technical Architecture
- add-contacts.int.test.ts
- signature.ts
- gc.int.test.ts
- template-form.tsx
- tokens.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- @playwright/test
- store.ts
- connect/route.ts
- Sender
- htmlPolicyViolations
- prepare
- tick/route.ts
- schedule.int.test.ts
- route.int.test.ts
- convert
- db/followups.int.test.ts
- campaigns/actions.ts
- cache.ts
- client.test.ts
- inventory.tsx
- supabase-store.test.ts
- assertPath
- new/page.tsx
- oauthSenderFor
- template/queries.ts
- preview.int.test.ts
- attachments.spec.ts
- import.spec.ts
- result-copy.ts
- auditWith
- signature.int.test.ts
- attachments.int.test.ts
- u/layout.tsx
- senderFor
- InternalStream
- AttachmentCache

## God Nodes (most connected - your core abstractions)
1. `vitest` - 74 edges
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
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 11 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.14
Nodes (24): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, DEFAULT_MAX_GAP_S, DEFAULT_MIN_GAP_S (+16 more)

### Community 1 - "tick.ts"
Cohesion: 0.11
Nodes (24): blobPath(), MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ClaimedRow, Config, defaultFetcher() (+16 more)

### Community 2 - "recent.ts"
Cohesion: 0.19
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.05
Nodes (38): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, geist@^1.9.2, googleapis@^191.0.0 (+30 more)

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

### Community 13 - "app/layout.tsx"
Cohesion: 0.08
Nodes (37): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+29 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.12
Nodes (46): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), Loading(), Unresolved() (+38 more)

### Community 18 - "db/server.ts"
Cohesion: 0.11
Nodes (13): pg, vitest, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS (+5 more)

### Community 19 - "resolveUser"
Cohesion: 0.10
Nodes (26): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+18 more)

### Community 20 - "client.ts"
Cohesion: 0.11
Nodes (19): DraftData, draftIds(), Env, gmailSenderFor(), client(), mediaDraftParams(), mediaSendParams(), NO_RETRY (+11 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (47): RFC-5321, Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+39 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "gc/route.ts"
Cohesion: 0.23
Nodes (9): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), storeFromEnv(), cronAuthorised() (+1 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.16
Nodes (16): RFC-7636, decodeKey(), GmailAuthError, GmailConfigError, buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env (+8 more)

### Community 26 - "tick.int.test.ts"
Cohesion: 0.08
Nodes (24): Task 10: Engine tick (claim → check → render → send → record), StoreNotFoundError, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S (+16 more)

### Community 27 - "template-editor.tsx"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 28 - "oauth-callback.int.test.ts"
Cohesion: 0.11
Nodes (20): AuthUser, COOKIE_MAX_AGE_S, revokeToken(), DisconnectDeps, Env, loadAuths(), decryptToken(), encryptToken() (+12 more)

### Community 29 - "upload.ts"
Cohesion: 0.15
Nodes (21): AttachmentStore, newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.19
Nodes (15): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, unsubscribe() (+7 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.09
Nodes (30): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+22 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (17): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, assertSafeZip(), cellText(), cellToString(), Field (+9 more)

### Community 35 - "draft.ts"
Cohesion: 0.15
Nodes (22): 3. Data model (Postgres), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact, isId(), listAddableContacts() (+14 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "withService"
Cohesion: 0.11
Nodes (26): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+18 more)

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
Cohesion: 0.15
Nodes (9): Task 6: Contacts import flow + suppression check (UI + server action), exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, ROLE_LOCAL_PARTS, suggestMapping(), HEADERS (+1 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "campaign-controls.tsx"
Cohesion: 0.24
Nodes (14): CampaignControls(), DisconnectGmailButton(), ConnectForm(), MyGmailCard(), AlertDialog, AlertDialogContent(), AlertDialogTrigger, ConfirmContentProps (+6 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (18): D, q(), steps(), MIGRATION, mailbox(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+10 more)

### Community 45 - "schedule.ts"
Cohesion: 0.15
Nodes (18): AttachmentSummary, CampaignListRow, campaignPreviewContacts(), MailboxOption, MessageRow, myMailboxes(), ReviewCheck, reviewCheck() (+10 more)

### Community 46 - "schedule.ts"
Cohesion: 0.21
Nodes (21): Task 11: Templates & campaign builder UI, auditWith(), addContactsToCampaign(), AddRefusalReason, ackCovers(), assertId(), assertRenders(), CampaignError (+13 more)

### Community 47 - "withService"
Cohesion: 0.06
Nodes (78): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS (+70 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "Button"
Cohesion: 0.10
Nodes (46): class-variance-authority, lucide-react, next, react, AddContactsForm(), CHOICES, FIELDS, Stage (+38 more)

### Community 50 - "connect.ts"
Cohesion: 0.11
Nodes (21): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+13 more)

### Community 51 - "campaigns/[id]/page.tsx"
Cohesion: 0.13
Nodes (20): AddContactsPage(), metadata, CampaignPage(), metadata, STATUS_ORDER, ELIGIBLE_LIMIT, DAY, DAY_NAMES (+12 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.17
Nodes (22): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+14 more)

### Community 53 - "my-gmail.ts"
Cohesion: 0.19
Nodes (14): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, myOauthMailboxes(), CleanSignature, cleanSignature(), FlaggedLink (+6 more)

### Community 54 - "followups.ts"
Cohesion: 0.26
Nodes (10): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+2 more)

### Community 55 - "ref_node_path"
Cohesion: 0.18
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 56 - "dailyCap"
Cohesion: 0.25
Nodes (9): estimateSchedule(), pad(), ScheduleEstimate, seconds(), dailyCap(), utcDay(), active, monday (+1 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (40): boxOffset(), boxValues(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode (+32 more)

### Community 58 - "signature-section.tsx"
Cohesion: 0.08
Nodes (41): nodemailer@^10.6.3, nodemailer, ReconnectToImport(), SignatureSection(), refresh(), EmailPreview(), EmailPreviewProps, Palette (+33 more)

### Community 59 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.17
Nodes (15): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), toggle(), isUuid(), Env, fetchSendAsSignature(), importSignatureAtConnect() (+7 more)

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "template-form.tsx"
Cohesion: 0.10
Nodes (27): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate() (+19 more)

### Community 64 - "tokens.test.ts"
Cohesion: 0.40
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "@playwright/test"
Cohesion: 0.17
Nodes (4): pool, pool, @playwright/test@^1.65.2, @playwright/test

### Community 67 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 68 - "connect/route.ts"
Cohesion: 0.11
Nodes (22): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, add() (+14 more)

### Community 69 - "Sender"
Cohesion: 0.19
Nodes (8): TestMailboxDeps, classifySendError(), deliver(), parkForReconnect(), record(), SendJob, TickDeps, Sender

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 71 - "prepare"
Cohesion: 0.22
Nodes (8): nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback, suppressionCandidates()

### Community 72 - "tick/route.ts"
Cohesion: 0.27
Nodes (8): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), hasDueWork(), loadConfig()

### Community 73 - "schedule.int.test.ts"
Cohesion: 0.15
Nodes (9): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps() (+1 more)

### Community 74 - "route.int.test.ts"
Cohesion: 0.12
Nodes (16): OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage(), metadata (+8 more)

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (23): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+15 more)

### Community 78 - "cache.ts"
Cohesion: 0.13
Nodes (13): AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache(), download() (+5 more)

### Community 79 - "client.test.ts"
Cohesion: 0.08
Nodes (16): Tick (every 5 s since 0010; idle ticks exit after one cheap query), dryRunSender(), NotAllowedMailbox, SendingDisabled, allowed, draftsCreate, gmailFactory, JWT (+8 more)

### Community 80 - "inventory.tsx"
Cohesion: 0.08
Nodes (45): name(), PreviewTabs(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS (+37 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.23
Nodes (8): assertPath(), localStore(), file(), files(), StoreError, supabaseStore(), bucket(), page()

### Community 83 - "new/page.tsx"
Cohesion: 0.11
Nodes (32): ContactsStep(), next(), ModeStep(), next(), OPTIONS, LATER_DEFAULTS, metadata, NewCampaignPage() (+24 more)

### Community 84 - "oauthSenderFor"
Cohesion: 0.27
Nodes (8): GmailSendError, oauthSenderFor(), gmailFor(), sendErrorOf(), tokenAad(), ENV, KEY, run()

### Community 85 - "template/queries.ts"
Cohesion: 0.23
Nodes (12): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), previewSignature() (+4 more)

### Community 86 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 90 - "auditWith"
Cohesion: 0.14
Nodes (17): Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason, Row, SUPPRESSED_SQL() (+9 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 721 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db/server.ts` to `pacing.ts`, `recent.ts`, `devDependencies`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `oauth.ts`, `tick.int.test.ts`, `template-editor.tsx`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `draft.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `campaign-controls.tsx`, `db.ts`, `Button`, `campaigns/[id]/page.tsx`, `templates/actions.ts`, `my-gmail.ts`, `followups.ts`, `ref_node_path`, `dailyCap`, `signature-section.tsx`, `add-contacts.int.test.ts`, `signature.ts`, `gc.int.test.ts`, `template-form.tsx`, `tokens.test.ts`, `connect/route.ts`, `htmlPolicyViolations`, `prepare`, `schedule.int.test.ts`, `route.int.test.ts`, `db/followups.int.test.ts`, `cache.ts`, `client.test.ts`, `inventory.tsx`, `supabase-store.test.ts`, `new/page.tsx`, `oauthSenderFor`, `preview.int.test.ts`, `result-copy.ts`, `signature.int.test.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13756613756613756 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `tick.ts`, `package.json`, `devDependencies`, `tick.int.test.ts`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `withService`, `admin.spec.ts`, `add-contacts.int.test.ts`, `signature.ts`, `gc.int.test.ts`, `template-form.tsx`, `@playwright/test`, `schedule.int.test.ts`, `db/followups.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `auditWith`, `signature.int.test.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `tick.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1076923076923077 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `package.json`, `devDependencies`, `app/layout.tsx`, `suppressions/page.tsx`, `resolveUser`, `import/actions.ts`, `parse.ts`, `campaign-controls.tsx`, `withService`, `connect.ts`, `campaigns/[id]/page.tsx`, `templates/actions.ts`, `signature-section.tsx`, `signature.ts`, `template-form.tsx`, `connect/route.ts`, `route.int.test.ts`, `campaigns/actions.ts`, `inventory.tsx`, `new/page.tsx`, `template/queries.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._