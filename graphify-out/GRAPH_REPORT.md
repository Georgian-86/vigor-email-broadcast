# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 306 files · ~211,766 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2143 nodes · 6403 edges · 102 communities (87 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 138 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1ee729c2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- inventory.tsx
- campaigns/actions.ts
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
- Table
- postcss.config.mjs
- withService
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- oauth.ts
- campaigns/actions.ts
- template-form.tsx
- oauth-store.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- route.int.test.ts
- import/actions.ts
- parse.ts
- draft.ts
- Button
- Review Focus
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- preview-tabs.tsx
- db.ts
- types.ts
- schedule.ts
- mailboxes.ts
- admin.spec.ts
- followup-progress.ts
- copy.ts
- contacts/page.tsx
- templates/actions.ts
- template/queries.ts
- followups-section.tsx
- mx.ts
- toast.tsx
- signature-policy.ts
- UiInventory
- mime.ts
- add-contacts.int.test.ts
- signature.ts
- store.ts
- template-form.tsx
- ref_node_path
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc.int.test.ts
- require.ts
- preview.ts
- htmlPolicyViolations
- import-flow.tsx
- attachments.int.test.ts
- senderFor
- campaigns/[id]/page.tsx
- TemplateStep
- db/followups.int.test.ts
- new/page.tsx
- cache.ts
- schedule.int.test.ts
- unsubscribe.spec.ts
- supabase-store.test.ts
- assertPath
- Button
- cleanImage
- template/queries.ts
- preview.int.test.ts
- attachments.spec.ts
- import.spec.ts
- (app)/page.tsx
- dryRunSender
- pool-config.ts
- package.json
- convert
- senderFor
- InternalStream
- u/layout.tsx
- geist
- FlaggedLink
- date-fns@^4.4.0
- @radix-ui/react-slot
- react-dom

## God Nodes (most connected - your core abstractions)
1. `vitest` - 79 edges
2. `Button` - 72 edges
3. `cn()` - 69 edges
4. `withService()` - 65 edges
5. `Callout()` - 55 edges
6. `withUser()` - 54 edges
7. `next` - 54 edges
8. `requireUser()` - 52 edges
9. `react` - 51 edges
10. `auditWith()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (102 total, 15 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.05
Nodes (64): Task 9: Pacing — caps, warm-up, windows, gaps, Rulings, date-fns-tz, capNote(), ReviewStep(), Row(), estimateSchedule(), pad() (+56 more)

### Community 1 - "inventory.tsx"
Cohesion: 0.13
Nodes (24): CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Panel(), Row(), ROWS, Section(), AttachmentList() (+16 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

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

### Community 13 - "app/layout.tsx"
Cohesion: 0.18
Nodes (16): QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+8 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "Table"
Cohesion: 0.23
Nodes (21): Loading(), Unresolved(), Rows(), Loading(), metadata, TemplatesPage(), Checkbox(), ContactPicker() (+13 more)

### Community 18 - "withService"
Cohesion: 0.15
Nodes (20): Task 4: Engine + tick route + Test connection, testMailbox(), audit(), auditWith(), getPool(), inTransaction(), withService(), checkReplies() (+12 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 20 - "client.ts"
Cohesion: 0.05
Nodes (52): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 7: Gmail client + MIME builder, Task 3: OAuth sender + error classification in `client.ts`, TickResult, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread() (+44 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (39): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+31 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.04
Nodes (64): dynamic, json(), maxDuration, POST(), runtime, TestMailboxDeps, AttachmentIntegrityError, StoreNotFoundError (+56 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.14
Nodes (15): RFC-7636, GmailConfigError, defaultDeps(), buildAuthUrl(), COMPOSE_SCOPE, CONNECT_SCOPES, Env, exchangeCode() (+7 more)

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.20
Nodes (23): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+15 more)

### Community 27 - "template-form.tsx"
Cohesion: 0.12
Nodes (16): Draft, htmlToText(), kb(), TemplateForm(), onFile(), LintPanel(), PreviewContact, Dropzone() (+8 more)

### Community 28 - "oauth-store.ts"
Cohesion: 0.11
Nodes (19): revokeToken(), DisconnectDeps, Env, decryptToken(), encryptToken(), Env, loadKey(), tokenAad() (+11 more)

### Community 29 - "upload.ts"
Cohesion: 0.21
Nodes (18): blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY (+10 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.11
Nodes (24): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+16 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.15
Nodes (17): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), previewImport(), previewOptions(), UploadInfo (+9 more)

### Community 34 - "parse.ts"
Cohesion: 0.14
Nodes (18): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+10 more)

### Community 35 - "draft.ts"
Cohesion: 0.13
Nodes (26): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), SUPPRESSED_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign() (+18 more)

### Community 36 - "Button"
Cohesion: 0.22
Nodes (15): RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), AppError(), ReconnectToImport(), SignatureSection(), AlertDialog, AlertDialogContent() (+7 more)

### Community 37 - "Review Focus"
Cohesion: 0.17
Nodes (11): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 2: Token crypto, Task 5: Connect / callback / disconnect, Task 6: UI (+3 more)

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
Cohesion: 0.19
Nodes (11): Task 6: Contacts import flow + suppression check (UI + server action), classifyRow(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, normalizeEmail() (+3 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "preview-tabs.tsx"
Cohesion: 0.17
Nodes (16): CampaignsPage(), metadata, name(), PreviewTabs(), Badge(), BadgeProps, BadgeTone, badgeVariants (+8 more)

### Community 44 - "db.ts"
Cohesion: 0.11
Nodes (21): pg, vitest, D, oauthBox(), q(), q(), steps(), MIGRATION (+13 more)

### Community 45 - "types.ts"
Cohesion: 0.08
Nodes (32): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), listMailboxes(), listOwners() (+24 more)

### Community 46 - "schedule.ts"
Cohesion: 0.14
Nodes (30): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+22 more)

### Community 47 - "mailboxes.ts"
Cohesion: 0.09
Nodes (38): Task 1: Migration 0008 — auth mode, OAuth status, private token table, AddMailboxResult, changeAuthModeAction(), FORBIDDEN, run(), addSuppressionAction(), Fail, fail() (+30 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (11): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+3 more)

### Community 49 - "followup-progress.ts"
Cohesion: 0.15
Nodes (17): followupProgress(), Progress, ProgressInput, ProgressMessage, stopped(), followupStopReason(), messageNote(), CampaignContactStatus (+9 more)

### Community 50 - "copy.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 51 - "contacts/page.tsx"
Cohesion: 0.15
Nodes (14): parseUpload(), ImportFlow(), onFile(), readFile(), ImportContactsPage(), maxDuration, metadata, ContactsPage() (+6 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.15
Nodes (24): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+16 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.24
Nodes (9): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), previewSignature(), CO, ok() (+1 more)

### Community 54 - "followups-section.tsx"
Cohesion: 0.11
Nodes (37): FollowupsPanel(), save(), FollowupAccessNotice(), FollowupsSection(), toggle(), FollowupsSectionProps, addFollowupRow(), applyTemplateToAll() (+29 more)

### Community 55 - "mx.ts"
Cohesion: 0.26
Nodes (9): RFC-5321, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver, Timeout (+1 more)

### Community 56 - "toast.tsx"
Cohesion: 0.14
Nodes (16): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, SidebarProps (+8 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "UiInventory"
Cohesion: 0.21
Nodes (28): addMailboxAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton() (+20 more)

### Community 59 - "mime.ts"
Cohesion: 0.05
Nodes (56): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+48 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.09
Nodes (28): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), myOauthMailboxes() (+20 more)

### Community 62 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 63 - "template-form.tsx"
Cohesion: 0.12
Nodes (24): AttachmentActionResult, duplicateTemplateAction(), saveTemplateAction(), SaveTemplateResult, duplicate(), save(), duplicateTemplate(), liveCampaignCount() (+16 more)

### Community 64 - "ref_node_path"
Cohesion: 0.07
Nodes (17): OUT, THEMES, VIEWPORTS, blob(), q(), sha(), files(), root (+9 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.11
Nodes (8): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seed(), seeded, SHA, TEMPLATE_NAMES

### Community 67 - "gc.int.test.ts"
Cohesion: 0.13
Nodes (11): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+3 more)

### Community 68 - "require.ts"
Cohesion: 0.06
Nodes (54): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+46 more)

### Community 69 - "preview.ts"
Cohesion: 0.16
Nodes (13): INVALID_LABEL, SUPPRESSED_LABEL, recentContacts(), buildImportPreview(), clean(), ContactRow, InvalidReason, NewRow (+5 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "import-flow.tsx"
Cohesion: 0.12
Nodes (16): class-variance-authority, FIELDS, Stage, Upload, MARK, STATE_TEXT, Step, Stepper() (+8 more)

### Community 72 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 74 - "campaigns/[id]/page.tsx"
Cohesion: 0.24
Nodes (12): CampaignPage(), metadata, STATUS_ORDER, FollowupProgressTable(), TONE, Meter(), meterTone(), align() (+4 more)

### Community 75 - "TemplateStep"
Cohesion: 0.25
Nodes (10): next(), ModeStep(), next(), ScheduleStep(), next(), StartForm(), submit(), TemplateStep() (+2 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "new/page.tsx"
Cohesion: 0.11
Nodes (31): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+23 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (13): AttachmentCache, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache(), download() (+5 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (8): ALL_DAYS, draft(), ENV, messages(), q(), status(), tickDeps(), unknownTo()

### Community 80 - "unsubscribe.spec.ts"
Cohesion: 0.22
Nodes (5): OUT, THEMES, token, RFC-8058, VIEWPORTS

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.23
Nodes (8): assertPath(), localStore(), file(), files(), StoreError, supabaseStore(), bucket(), page()

### Community 83 - "Button"
Cohesion: 0.16
Nodes (24): lucide-react, next, react, AddContactsForm(), ContactsStep(), OPTIONS, ScheduleButton(), CHOICES (+16 more)

### Community 84 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 85 - "template/queries.ts"
Cohesion: 0.20
Nodes (12): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, getTemplate(), PreviewContact, previewContacts() (+4 more)

### Community 86 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "(app)/page.tsx"
Cohesion: 0.24
Nodes (11): MyGmailCard(), NoMailboxCard(), metadata, OverviewPage(), Stat(), StatGroup(), StatProps, GmailNotice (+3 more)

### Community 91 - "pool-config.ts"
Cohesion: 0.40
Nodes (4): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 92 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

### Community 93 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 98 - "FlaggedLink"
Cohesion: 0.67
Nodes (3): SignatureSectionProps, MyGmailSignature, FlaggedLink

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-7636`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 771 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `campaigns/actions.ts`, `devDependencies`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `tick.int.test.ts`, `oauth.ts`, `template-form.tsx`, `oauth-store.ts`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `draft.ts`, `Button`, `sniff.test.ts`, `import.test.ts`, `mailboxes.ts`, `followup-progress.ts`, `copy.ts`, `templates/actions.ts`, `template/queries.ts`, `followups-section.tsx`, `mx.ts`, `UiInventory`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `ref_node_path`, `require.ts`, `preview.ts`, `htmlPolicyViolations`, `attachments.int.test.ts`, `db/followups.int.test.ts`, `new/page.tsx`, `cache.ts`, `schedule.int.test.ts`, `supabase-store.test.ts`, `Button`, `preview.int.test.ts`, `(app)/page.tsx`, `pool-config.ts`, `package.json`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-7636`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05333333333333334 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `package.json`, `withService`, `tick.int.test.ts`, `oauth-store.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `campaign.spec.ts`, `schedule.ts`, `mailboxes.ts`, `admin.spec.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `ref_node_path`, `followups.spec.ts`, `require.ts`, `attachments.int.test.ts`, `db/followups.int.test.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `pool-config.ts`, `package.json`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `inventory.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13446969696969696 - nodes in this community are weakly interconnected._
- **Why does `withService()` connect `withService` to `campaigns/actions.ts`, `gc.int.test.ts`, `require.ts`, `Review Focus`, `preview.ts`, `types.ts`, `schedule.ts`, `mailboxes.ts`, `new/page.tsx`, `resolveUser`, `contacts/page.tsx`, `signature.ts`, `tick.int.test.ts`, `toast.tsx`, `oauth-store.ts`, `upload.ts`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._