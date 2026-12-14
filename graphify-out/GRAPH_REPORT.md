# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 294 files · ~200,384 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2056 nodes · 6024 edges · 97 communities (83 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 130 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fa15556`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- inventory.tsx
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
- tick.ts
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
- classify.ts
- campaign.spec.ts
- types.ts
- db.ts
- @supabase/ssr
- schedule.ts
- withService
- admin.spec.ts
- Button
- copy.ts
- next
- templates/actions.ts
- template/queries.ts
- followups.ts
- mx.ts
- toast.tsx
- signature-policy.ts
- mime.ts
- Vigor Outreach — Technical Architecture
- add-contacts.int.test.ts
- signature.ts
- store.ts
- template-form.tsx
- vitest
- Phase 2 backlog (deferred from Phase 1 reviews)
- cleanImage
- gc/route.ts
- require.ts
- geist
- htmlPolicyViolations
- client.test.ts
- attachments.int.test.ts
- schedule.int.test.ts
- gc.int.test.ts
- convert
- db/followups.int.test.ts
- campaigns/actions.ts
- cache.ts
- reply-check.test.ts
- inventory.tsx
- supabase-store.test.ts
- assertPath
- new/page.tsx
- disposable-email-domains
- templates/[id]/page.tsx
- preview.int.test.ts
- attachments.spec.ts
- import.spec.ts
- result-copy.ts
- auditWith
- date-fns@^4.4.0
- @radix-ui/react-slot
- @radix-ui/react-tooltip
- senderFor
- InternalStream
- zod@^4.6.7

## God Nodes (most connected - your core abstractions)
1. `vitest` - 75 edges
2. `Button` - 68 edges
3. `cn()` - 67 edges
4. `withService()` - 63 edges
5. `Callout()` - 53 edges
6. `withUser()` - 52 edges
7. `next` - 52 edges
8. `requireUser()` - 51 edges
9. `react` - 48 edges
10. `UiInventory()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.06
Nodes (50): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, AppLayout(), AppShell(), estimateSchedule(), pad(), ScheduleEstimate (+42 more)

### Community 1 - "inventory.tsx"
Cohesion: 0.11
Nodes (32): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), UiInventory() (+24 more)

### Community 2 - "recent.ts"
Cohesion: 0.10
Nodes (22): recentContactsAction(), RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, recentContacts(), RecentKind (+14 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+22 more)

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
Cohesion: 0.14
Nodes (21): AppShellProps, Quota, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+13 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.06
Nodes (98): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), AddContactsPage(), metadata (+90 more)

### Community 18 - "db/server.ts"
Cohesion: 0.12
Nodes (11): pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+3 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (24): GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims, hdFromUser(), isAllowedUser() (+16 more)

### Community 20 - "client.ts"
Cohesion: 0.10
Nodes (29): Tick (every 5 s since 0010; idle ticks exit after one cheap query), TickResult, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData (+21 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "Button"
Cohesion: 0.16
Nodes (23): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), EmailPreview(), EmailPreviewProps (+15 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.15
Nodes (15): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+7 more)

### Community 26 - "tick.ts"
Cohesion: 0.04
Nodes (58): Rulings, maxDuration, TestMailboxDeps, StoreNotFoundError, AbortReason, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, AttachmentFetcher (+50 more)

### Community 27 - "cn"
Cohesion: 0.19
Nodes (10): react, controlClasses, SelectOption, SelectProps, MARK, TemplateEditor, TemplateEditorProps, highlightSegments() (+2 more)

### Community 28 - "oauth-callback.int.test.ts"
Cohesion: 0.19
Nodes (14): revokeToken(), DisconnectDeps, disconnectMailbox(), Env, decryptToken(), encryptToken(), Env, loadKey() (+6 more)

### Community 29 - "upload.ts"
Cohesion: 0.14
Nodes (21): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.10
Nodes (27): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+19 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.15
Nodes (20): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport() (+12 more)

### Community 34 - "parse.ts"
Cohesion: 0.13
Nodes (19): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+11 more)

### Community 35 - "draft.ts"
Cohesion: 0.16
Nodes (24): Task 6: UI, AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT, EligibleContact, isId() (+16 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "withService"
Cohesion: 0.09
Nodes (31): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts`, Task 4: Engine + tick route + Test connection (+23 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (19): centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF, plausibleLocal() (+11 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "classify.ts"
Cohesion: 0.40
Nodes (4): DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.11
Nodes (23): AttachmentSummary, CampaignListRow, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption, assertSendableTemplate() (+15 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (20): SignatureDeps, D, q(), steps(), MIGRATION, mailbox(), ENV, assertTestDatabaseUrl() (+12 more)

### Community 45 - "@supabase/ssr"
Cohesion: 0.20
Nodes (6): @radix-ui/react-alert-dialog@^1.2.2, @supabase/ssr@^0.12.7, engines, node, @radix-ui/react-alert-dialog, @supabase/ssr

### Community 46 - "schedule.ts"
Cohesion: 0.20
Nodes (20): Task 11: Templates & campaign builder UI, auditWith(), addContactsToCampaign(), assertId(), assertRenders(), CampaignError, CampaignErrorCode, CampaignRow (+12 more)

### Community 47 - "withService"
Cohesion: 0.07
Nodes (47): Task 1: Migration 0008 — auth mode, OAuth status, private token table, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), submit(), run() (+39 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.06
Nodes (18): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+10 more)

### Community 49 - "Button"
Cohesion: 0.20
Nodes (18): lucide-react, RemoveSuppressionButton(), CampaignControls(), ScheduleButton(), DisconnectGmailButton(), AppError(), ConnectForm(), NoMailboxCard() (+10 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "next"
Cohesion: 0.13
Nodes (13): next, FIELDS, Stage, Upload, LoginButton(), ERRORS, LoginPage(), metadata (+5 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.16
Nodes (23): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+15 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.15
Nodes (18): SignatureSectionProps, Template, MyGmailSignature, myOauthMailboxes(), CleanSignature, cleanSignature(), FlaggedLink, mailboxDomain() (+10 more)

### Community 54 - "followups.ts"
Cohesion: 0.24
Nodes (11): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+3 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "toast.tsx"
Cohesion: 0.14
Nodes (13): class-variance-authority, metadata, RootLayout(), viewport, ToastContext, Toaster(), ToastInput, ToastItem (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (32): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, escAttr() (+24 more)

### Community 58 - "mime.ts"
Cohesion: 0.19
Nodes (17): isAttachmentMime(), assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText(), hasLineBreak(), MAX_ENCODED_BYTES (+9 more)

### Community 59 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.13
Nodes (15): googleapis, ForbiddenError, NO_RETRY, READONLY_SCOPE, Env, fetchSendAsSignature(), importSignatureAtConnect(), ownedMailbox() (+7 more)

### Community 62 - "store.ts"
Cohesion: 0.15
Nodes (15): dynamic, PUT(), runtime, ATTACHMENT_LIMITS, BUCKET, Env, isNotFound(), isPendingPath() (+7 more)

### Community 63 - "template-form.tsx"
Cohesion: 0.11
Nodes (26): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate() (+18 more)

### Community 64 - "vitest"
Cohesion: 0.14
Nodes (6): pool, vitest, files(), root, scanned, TOKEN_SOURCE

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 67 - "gc/route.ts"
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 68 - "require.ts"
Cohesion: 0.06
Nodes (50): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+42 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "client.test.ts"
Cohesion: 0.15
Nodes (12): allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY, OAuth2 (+4 more)

### Community 72 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 73 - "schedule.int.test.ts"
Cohesion: 0.14
Nodes (9): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), tickDeps() (+1 more)

### Community 74 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.27
Nodes (14): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), refresh() (+6 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 80 - "inventory.tsx"
Cohesion: 0.31
Nodes (21): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, UploadSuppressionsDialog() (+13 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.11
Nodes (13): SEND_MEDIA_OPTS, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+5 more)

### Community 82 - "assertPath"
Cohesion: 0.23
Nodes (8): assertPath(), localStore(), file(), files(), StoreError, supabaseStore(), bucket(), page()

### Community 83 - "new/page.tsx"
Cohesion: 0.10
Nodes (43): saveContactsAction(), saveModeAction(), saveScheduleAction(), saveTemplateStepAction(), AddContactsForm(), ContactsStep(), next(), ModeStep() (+35 more)

### Community 85 - "templates/[id]/page.tsx"
Cohesion: 0.39
Nodes (7): metadata, TemplatePage(), listIn(), listTemplateAttachments(), getTemplate(), previewContacts(), senderFor()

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
Cohesion: 0.25
Nodes (5): metadata, GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 90 - "auditWith"
Cohesion: 0.15
Nodes (18): 3. Data model (Postgres), AddContactsResult, AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL() (+10 more)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 739 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `inventory.tsx`, `recent.ts`, `devDependencies`, `suppressions/page.tsx`, `db/server.ts`, `resolveUser`, `render.ts`, `contrast.test.ts`, `Button`, `oauth.ts`, `tick.ts`, `cn`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `draft.ts`, `withService`, `sniff.test.ts`, `db.ts`, `Button`, `copy.ts`, `templates/actions.ts`, `template/queries.ts`, `followups.ts`, `mx.ts`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `require.ts`, `htmlPolicyViolations`, `client.test.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `gc.int.test.ts`, `db/followups.int.test.ts`, `cache.ts`, `reply-check.test.ts`, `supabase-store.test.ts`, `preview.int.test.ts`, `result-copy.ts`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05711263881544157 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `package.json`, `devDependencies`, `tick.ts`, `oauth-callback.int.test.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `withService`, `admin.spec.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `vitest`, `require.ts`, `attachments.int.test.ts`, `schedule.int.test.ts`, `gc.int.test.ts`, `db/followups.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `auditWith`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `inventory.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10808080808080808 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `inventory.tsx`, `package.json`, `devDependencies`, `app/layout.tsx`, `suppressions/page.tsx`, `resolveUser`, `Button`, `cn`, `route.int.test.ts`, `import/actions.ts`, `withService`, `Button`, `copy.ts`, `templates/actions.ts`, `toast.tsx`, `signature.ts`, `template-form.tsx`, `require.ts`, `campaigns/actions.ts`, `inventory.tsx`, `new/page.tsx`, `templates/[id]/page.tsx`, `result-copy.ts`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._