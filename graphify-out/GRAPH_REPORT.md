# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 284 files · ~183,490 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1991 nodes · 5845 edges · 91 communities (82 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3b210bdb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- email-preview.tsx
- campaigns/actions.ts
- Vigor Outreach
- dependencies
- devDependencies
- test
- .claude/CLAUDE.md
- compilerOptions
- components.json
- app/layout.tsx
- eslint.config.mjs
- scripts
- inventory.tsx
- postcss.config.mjs
- require.ts
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- store.ts
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- Sender
- cn
- signature.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- store.ts
- import/actions.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- (app)/page.tsx
- sniff.test.ts
- flagLinks
- css-color.ts
- types.ts
- campaign.spec.ts
- withService
- db.ts
- oauth-callback.int.test.ts
- schedule.int.test.ts
- mailboxes.ts
- admin.spec.ts
- import.test.ts
- db/server.ts
- inventory.tsx
- attachments-section.tsx
- convert
- GmailAuthError
- import/actions.ts
- route.int.test.ts
- signature-policy.ts
- my-gmail.ts
- Button
- add-contacts.int.test.ts
- oauth.ts
- gc.int.test.ts
- templates/actions.ts
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- unsubscribe.spec.ts
- senderFor
- suppression-tools.tsx
- result-copy.ts
- auditWith
- tick.int.test.ts
- token.ts
- vitest
- cache.ts
- client.test.ts
- template-form.tsx
- assertPath
- u/layout.tsx
- Review Focus
- template/queries.ts
- mx.ts
- attachments.spec.ts
- import.spec.ts
- require.ts
- add-contacts.ts
- htmlPolicyViolations
- attachments.int.test.ts
- highlight.ts
- InternalStream
- toHtml

## God Nodes (most connected - your core abstractions)
1. `vitest` - 69 edges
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
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (91 total, 9 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.06
Nodes (54): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), AttachmentList(), estimateSchedule(), pad() (+46 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.05
Nodes (48): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+40 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.11
Nodes (31): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+23 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.06
Nodes (34): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+26 more)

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
Cohesion: 0.11
Nodes (19): geist@^1.9.2, geist, AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps (+11 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.11
Nodes (50): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), Loading() (+42 more)

### Community 18 - "require.ts"
Cohesion: 0.08
Nodes (39): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+31 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (21): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+13 more)

### Community 20 - "client.ts"
Cohesion: 0.11
Nodes (19): DraftData, draftIds(), Env, gmailSenderFor(), client(), mediaDraftParams(), mediaSendParams(), oauthErrorOf() (+11 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (37): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+29 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "store.ts"
Cohesion: 0.14
Nodes (10): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), AttachmentStore, cronAuthorised() (+2 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "Sender"
Cohesion: 0.36
Nodes (4): TestMailboxDeps, deliver(), SendJob, Sender

### Community 27 - "cn"
Cohesion: 0.11
Nodes (27): react, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+19 more)

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (22): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), READONLY_SCOPE (+14 more)

### Community 29 - "upload.ts"
Cohesion: 0.23
Nodes (16): newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY, createAttachmentUpload() (+8 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "store.ts"
Cohesion: 0.09
Nodes (25): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, dynamic, PUT(), runtime, blobPath(), BUCKET, Env (+17 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.09
Nodes (29): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+21 more)

### Community 34 - "parse.ts"
Cohesion: 0.15
Nodes (16): jszip@^3.10.2, papaparse@^5.7.1, jszip, papaparse, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "draft.ts"
Cohesion: 0.20
Nodes (21): LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact, eligibleRows(), isId() (+13 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.17
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

### Community 37 - "(app)/page.tsx"
Cohesion: 0.12
Nodes (23): ConnectForm(), dateFmt, MyGmailCard(), syncedFmt, NoMailboxCard(), metadata, OverviewPage(), ReconnectToImport() (+15 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (19): centralDirectory(), createSniffer(), docx(), scan(), Entry, JPEG, PDF, plausibleLocal() (+11 more)

### Community 39 - "flagLinks"
Cohesion: 0.21
Nodes (13): cleanImage(), collapse(), flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf() (+5 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "types.ts"
Cohesion: 0.12
Nodes (23): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+15 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "withService"
Cohesion: 0.11
Nodes (26): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow (+18 more)

### Community 44 - "db.ts"
Cohesion: 0.11
Nodes (15): D, ENV, assertTestDatabaseUrl(), CampaignWithMessage, closeDb(), createCampaignWithMessage(), createMailbox(), createUser() (+7 more)

### Community 45 - "oauth-callback.int.test.ts"
Cohesion: 0.20
Nodes (12): saveConnection(), decryptToken(), encryptToken(), Env, loadKey(), tokenAad(), TokenDecryptError, ENV (+4 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.12
Nodes (12): submit(), ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q() (+4 more)

### Community 47 - "mailboxes.ts"
Cohesion: 0.16
Nodes (19): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), run(), run(), addMailbox() (+11 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (12): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+4 more)

### Community 49 - "import.test.ts"
Cohesion: 0.17
Nodes (10): Task 6: Contacts import flow + suppression check (UI + server action), disposable-email-domains@^1.0.62, disposable-email-domains, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping() (+2 more)

### Community 50 - "db/server.ts"
Cohesion: 0.11
Nodes (18): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool() (+10 more)

### Community 51 - "inventory.tsx"
Cohesion: 0.12
Nodes (20): metadata, STATUS_ORDER, QuotaCard(), Badge(), BadgeProps, BadgeTone, badgeVariants, FILL (+12 more)

### Community 52 - "attachments-section.tsx"
Cohesion: 0.17
Nodes (22): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+14 more)

### Community 53 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 54 - "GmailAuthError"
Cohesion: 0.23
Nodes (9): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 7: Gmail client + MIME builder, GmailAuthError, NotAllowedMailbox, oauthSenderFor(), gmailFor(), sendErrorOf(), SendingDisabled (+1 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 56 - "route.int.test.ts"
Cohesion: 0.36
Nodes (6): ctx(), emailOf(), post(), postForm(), SECRET, seed()

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (35): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+27 more)

### Community 58 - "my-gmail.ts"
Cohesion: 0.22
Nodes (11): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), FlaggedLink, SIGNATURE_MAX_BYTES (+3 more)

### Community 59 - "Button"
Cohesion: 0.08
Nodes (56): class-variance-authority, lucide-react, next, AddContactsForm(), AddContactsPage(), metadata, ContactsStep(), next() (+48 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "oauth.ts"
Cohesion: 0.13
Nodes (16): RFC-7636, decodeKey(), GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env (+8 more)

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "templates/actions.ts"
Cohesion: 0.12
Nodes (24): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), TemplateAttachment, duplicateTemplate() (+16 more)

### Community 64 - "schedule.ts"
Cohesion: 0.12
Nodes (32): Task 11: Templates & campaign builder UI, addContactsToCampaign(), ackCovers(), AttachmentSummary, CampaignListRow, listCampaigns(), MailboxOption, MessageRow (+24 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.12
Nodes (46): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+38 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 70 - "auditWith"
Cohesion: 0.19
Nodes (13): Rulings, Task 4: Engine + tick route + Test connection, auditWith(), classifySendError(), parkForReconnect(), prepare(), cancel(), defer() (+5 more)

### Community 73 - "tick.int.test.ts"
Cohesion: 0.06
Nodes (49): dynamic, json(), maxDuration, POST(), runtime, AbortReason, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS (+41 more)

### Community 74 - "token.ts"
Cohesion: 0.12
Nodes (21): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+13 more)

### Community 76 - "vitest"
Cohesion: 0.11
Nodes (9): OUT, THEMES, VIEWPORTS, vitest, MIGRATION, files(), root, scanned (+1 more)

### Community 78 - "cache.ts"
Cohesion: 0.12
Nodes (12): AttachmentCache, AttachmentIntegrityError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache(), download() (+4 more)

### Community 79 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 80 - "template-form.tsx"
Cohesion: 0.13
Nodes (22): day, name(), PreviewTabs(), Draft, htmlToText(), kb(), TemplateForm(), onFile() (+14 more)

### Community 82 - "assertPath"
Cohesion: 0.18
Nodes (11): assertPath(), isNotFound(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore() (+3 more)

### Community 84 - "Review Focus"
Cohesion: 0.13
Nodes (14): 6. Security, Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+6 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.18
Nodes (16): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate(), listTemplates() (+8 more)

### Community 86 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "require.ts"
Cohesion: 0.21
Nodes (11): AuthUser, devUser(), endsWithDomain(), Env, ForbiddenError, resolveUser(), SessionUser, UserRole (+3 more)

### Community 90 - "add-contacts.ts"
Cohesion: 0.15
Nodes (18): 3. Data model (Postgres), ADD_CONTACTS_MAX, AddContactsResult, AddRefusal, AddRefusalReason, Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+10 more)

### Community 91 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.19
Nodes (9): inCampaign(), q(), TPL, attach(), blob(), q(), sha(), useInLiveCampaign() (+1 more)

### Community 93 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 96 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-822`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `campaigns/actions.ts`, `dependencies`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `signature.ts`, `upload.ts`, `store.ts`, `import/actions.ts`, `parse.ts`, `sniff.test.ts`, `types.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `mailboxes.ts`, `import.test.ts`, `db/server.ts`, `attachments-section.tsx`, `import/actions.ts`, `route.int.test.ts`, `my-gmail.ts`, `Button`, `add-contacts.int.test.ts`, `oauth.ts`, `gc.int.test.ts`, `templates/actions.ts`, `suppression-tools.tsx`, `result-copy.ts`, `tick.int.test.ts`, `token.ts`, `cache.ts`, `client.test.ts`, `mx.ts`, `htmlPolicyViolations`, `attachments.int.test.ts`, `highlight.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-5322`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06398809523809523 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `admin.spec.ts` to `dependencies`, `devDependencies`, `signature.ts`, `upload.ts`, `draft.ts`, `types.ts`, `campaign.spec.ts`, `db.ts`, `schedule.int.test.ts`, `mailboxes.ts`, `db/server.ts`, `route.int.test.ts`, `add-contacts.int.test.ts`, `gc.int.test.ts`, `templates/actions.ts`, `schedule.ts`, `tick.int.test.ts`, `vitest`, `attachments.spec.ts`, `import.spec.ts`, `require.ts`, `add-contacts.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05454545454545454 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `campaigns/actions.ts`, `dependencies`, `devDependencies`, `app/layout.tsx`, `inventory.tsx`, `require.ts`, `resolveUser`, `cn`, `signature.ts`, `import/actions.ts`, `(app)/page.tsx`, `types.ts`, `mailboxes.ts`, `inventory.tsx`, `attachments-section.tsx`, `import/actions.ts`, `templates/actions.ts`, `suppression-tools.tsx`, `token.ts`, `template-form.tsx`, `u/layout.tsx`, `template/queries.ts`, `require.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._