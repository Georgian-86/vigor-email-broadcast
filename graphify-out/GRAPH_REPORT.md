# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 288 files · ~184,071 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1997 nodes · 5875 edges · 90 communities (81 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `29adbdb5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- signature-section.tsx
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
- tick.ts
- template-editor.tsx
- oauth-store.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- routes.test.ts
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
- mailboxes/page.tsx
- db.ts
- schedule.ts
- schedule.int.test.ts
- withService
- admin.spec.ts
- Button
- connect.ts
- campaigns/[id]/page.tsx
- templates/actions.ts
- my-gmail.ts
- confirmImport
- import/actions.ts
- email-preview.tsx
- signature-policy.ts
- mime.ts
- Vigor Outreach — Technical Architecture
- add-contacts.int.test.ts
- signature.ts
- gc.int.test.ts
- template-form.tsx
- vitest
- Phase 2 backlog (deferred from Phase 1 reviews)
- @playwright/test
- store.ts
- connect/route.ts
- Sender
- htmlPolicyViolations
- defaultDeps
- signature-no-retry.test.ts
- senderFor
- route.int.test.ts
- convert
- requireUser
- cache.ts
- client.test.ts
- Meter
- supabase-store.test.ts
- assertPath
- new/page.tsx
- Review Focus
- template/queries.ts
- attachments.spec.ts
- import.spec.ts
- auditWith
- attachments.int.test.ts
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `vitest` - 71 edges
2. `Button` - 68 edges
3. `cn()` - 67 edges
4. `withService()` - 62 edges
5. `Callout()` - 53 edges
6. `next` - 52 edges
7. `requireUser()` - 51 edges
8. `withUser()` - 50 edges
9. `react` - 48 edges
10. `UiInventory()` - 47 edges

## Surprising Connections (you probably didn't know these)
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (90 total, 9 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.07
Nodes (44): Task 5.5: Design system tokens, UI primitives, app shell, Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN (+36 more)

### Community 1 - "signature-section.tsx"
Cohesion: 0.32
Nodes (10): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), usePalette(), Switch() (+2 more)

### Community 2 - "recent.ts"
Cohesion: 0.12
Nodes (19): AddContactsActionResult, Done, Failure, recentContactsAction(), ScheduleResult, AddContactsResult, ScheduleInput, RECENT_CONTACT_DAYS (+11 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (46): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, geist@^1.9.2, lucide-react@^1.88.0, next@15.5.29 (+38 more)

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

### Community 13 - "app/layout.tsx"
Cohesion: 0.09
Nodes (30): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+22 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.09
Nodes (65): metadata, REASON, SuppressionsPage(), Loading(), Unresolved(), CampaignsPage(), parseUpload(), FIELDS (+57 more)

### Community 18 - "db/server.ts"
Cohesion: 0.10
Nodes (18): pg, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+10 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (24): GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims, hdFromUser(), isAllowedUser() (+16 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (24): Task 7: Gmail client + MIME builder, googleapis@^191.0.0, googleapis, DraftData, draftIds(), Env, gmailSenderFor(), client() (+16 more)

### Community 21 - "render.ts"
Cohesion: 0.05
Nodes (45): RFC-5321, Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+37 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "gc/route.ts"
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.14
Nodes (19): RFC-7636, decodeKey(), GmailAuthError, GmailConfigError, oauthSenderFor(), gmailFor(), sendErrorOf(), buildAuthUrl() (+11 more)

### Community 26 - "tick.ts"
Cohesion: 0.05
Nodes (44): Task 10: Engine tick (claim → check → render → send → record), maxDuration, StoreNotFoundError, AbortReason, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, AttachmentFetcher, ClaimedRow (+36 more)

### Community 27 - "template-editor.tsx"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 28 - "oauth-store.ts"
Cohesion: 0.20
Nodes (13): DisconnectDeps, Env, saveConnection(), decryptToken(), encryptToken(), Env, loadKey(), tokenAad() (+5 more)

### Community 29 - "upload.ts"
Cohesion: 0.14
Nodes (20): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "routes.test.ts"
Cohesion: 0.20
Nodes (7): completeConnect, currentUser, disconnectMailbox, ENVV, query, saved, user

### Community 33 - "import/actions.ts"
Cohesion: 0.11
Nodes (22): BAD_MAPPING, ConfirmResult, Failure, UploadInfo, AddRefusal, classifyRow(), buildImportPreview(), clean() (+14 more)

### Community 34 - "parse.ts"
Cohesion: 0.13
Nodes (16): jszip@^3.10.2, jszip, assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget() (+8 more)

### Community 35 - "draft.ts"
Cohesion: 0.15
Nodes (27): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign() (+19 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 37 - "withService"
Cohesion: 0.13
Nodes (24): Rulings, Task 3: OAuth sender + error classification in `client.ts`, Task 4: Engine + tick route + Test connection, dynamic, json(), POST(), runtime, addMailbox() (+16 more)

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
Nodes (10): Task 6: Contacts import flow + suppression check (UI + server action), disposable-email-domains@^1.0.62, disposable-email-domains, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping() (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "mailboxes/page.tsx"
Cohesion: 0.36
Nodes (8): MailboxesPage(), metadata, STATUS, DisconnectGmailButton(), listMailboxes(), listOwners(), requireAdminPage(), liveSendingEnabled()

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (15): D, ENV, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "schedule.ts"
Cohesion: 0.13
Nodes (21): AttachmentSummary, CampaignListRow, CampaignView, MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption (+13 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (15): Task 11: Templates & campaign builder UI, assertId(), CampaignError, cancelCampaign(), lockCampaign(), pauseCampaign(), resumeCampaign(), UnresolvedPlaceholders (+7 more)

### Community 47 - "withService"
Cohesion: 0.06
Nodes (76): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS (+68 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "Button"
Cohesion: 0.08
Nodes (55): class-variance-authority, lucide-react, next, react, AddContactsForm(), ContactsStep(), OPTIONS, CHOICES (+47 more)

### Community 50 - "connect.ts"
Cohesion: 0.14
Nodes (19): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+11 more)

### Community 51 - "campaigns/[id]/page.tsx"
Cohesion: 0.06
Nodes (55): CampaignPage(), metadata, STATUS_ORDER, capNote(), ReviewStep(), Row(), ScheduleButton(), schedule() (+47 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.16
Nodes (23): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+15 more)

### Community 53 - "my-gmail.ts"
Cohesion: 0.20
Nodes (12): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, READONLY_SCOPE, CleanSignature, cleanSignature(), FlaggedLink (+4 more)

### Community 54 - "confirmImport"
Cohesion: 0.31
Nodes (8): confirmImport(), parse(), previewImport(), previewOptions(), validMapping(), check(), fullMapping(), save()

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "email-preview.tsx"
Cohesion: 0.26
Nodes (13): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml(), sentHtml(), Sig (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (38): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+30 more)

### Community 58 - "mime.ts"
Cohesion: 0.17
Nodes (19): Tick (every 5 s since 0010; idle ticks exit after one cheap query), isAttachmentMime(), TickResult, assertAttachments(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText() (+11 more)

### Community 59 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.07
Nodes (25): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+17 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.21
Nodes (12): ForbiddenError, NO_RETRY, Env, importSignatureAtConnect(), ownedMailbox(), refreshSignature(), setSignatureEnabled(), SIGNATURE_FETCH_TIMEOUT_MS (+4 more)

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "template-form.tsx"
Cohesion: 0.11
Nodes (27): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, htmlToText(), kb(), TemplateForm(), duplicate() (+19 more)

### Community 64 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "@playwright/test"
Cohesion: 0.10
Nodes (7): pool, pool, OUT, THEMES, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

### Community 67 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 68 - "connect/route.ts"
Cohesion: 0.22
Nodes (14): back(), dynamic, POST(), runtime, dynamic, POST(), runtime, currentUser() (+6 more)

### Community 69 - "Sender"
Cohesion: 0.24
Nodes (6): TestMailboxDeps, deliver(), parkForReconnect(), record(), SendJob, Sender

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 72 - "signature-no-retry.test.ts"
Cohesion: 0.47
Nodes (3): fetchSendAsSignature(), SignatureFetchError, run()

### Community 74 - "route.int.test.ts"
Cohesion: 0.07
Nodes (32): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+24 more)

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 77 - "requireUser"
Cohesion: 0.12
Nodes (32): addContactsAction(), cancelAction(), createDraftAction(), pauseAction(), refresh(), resumeAction(), run(), saveContactsAction() (+24 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 80 - "Meter"
Cohesion: 0.43
Nodes (5): QuotaCard(), FILL, Meter(), MeterProps, meterTone()

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.23
Nodes (8): assertPath(), localStore(), file(), files(), StoreError, supabaseStore(), bucket(), page()

### Community 83 - "new/page.tsx"
Cohesion: 0.14
Nodes (18): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+10 more)

### Community 84 - "Review Focus"
Cohesion: 0.15
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 5: Connect / callback / disconnect (+4 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.19
Nodes (15): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate(), PreviewContact (+7 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 90 - "auditWith"
Cohesion: 0.18
Nodes (19): 3. Data model (Postgres), auditWith(), ADD_CONTACTS_MAX, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates() (+11 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-822`, `RFC-5322` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 714 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `recent.ts`, `package.json`, `devDependencies`, `suppressions/page.tsx`, `db/server.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `oauth.ts`, `tick.ts`, `template-editor.tsx`, `oauth-store.ts`, `upload.ts`, `routes.test.ts`, `import/actions.ts`, `parse.ts`, `draft.ts`, `withService`, `sniff.test.ts`, `import.test.ts`, `db.ts`, `schedule.int.test.ts`, `withService`, `Button`, `campaigns/[id]/page.tsx`, `templates/actions.ts`, `my-gmail.ts`, `import/actions.ts`, `email-preview.tsx`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `gc.int.test.ts`, `template-form.tsx`, `htmlPolicyViolations`, `signature-no-retry.test.ts`, `route.int.test.ts`, `cache.ts`, `client.test.ts`, `supabase-store.test.ts`, `new/page.tsx`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-5322`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07137254901960784 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db/server.ts` to `package.json`, `tick.ts`, `oauth-store.ts`, `upload.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `schedule.ts`, `schedule.int.test.ts`, `withService`, `admin.spec.ts`, `add-contacts.int.test.ts`, `signature.ts`, `gc.int.test.ts`, `template-form.tsx`, `vitest`, `@playwright/test`, `route.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `auditWith`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `recent.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12318840579710146 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `signature-section.tsx`, `recent.ts`, `package.json`, `app/layout.tsx`, `suppressions/page.tsx`, `resolveUser`, `routes.test.ts`, `import/actions.ts`, `draft.ts`, `withService`, `connect.ts`, `campaigns/[id]/page.tsx`, `templates/actions.ts`, `import/actions.ts`, `signature.ts`, `template-form.tsx`, `connect/route.ts`, `route.int.test.ts`, `requireUser`, `new/page.tsx`, `template/queries.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._