# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 308 files · ~215,343 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2166 nodes · 6515 edges · 97 communities (82 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 140 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0459ea5e`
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
- Table
- postcss.config.mjs
- candidates.ts
- template-form.tsx
- client.ts
- render.ts
- preview-tabs.tsx
- tick.ts
- Vigor Outreach — Design System (DESIGN.md)
- ref_node_path
- campaigns/actions.ts
- cn
- visual.spec.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- route.int.test.ts
- buildImportPreview
- parse.ts
- preview.int.test.ts
- Button
- Review Focus
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- toast.tsx
- db.ts
- types.ts
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- followup-progress.ts
- import/actions.ts
- followup-checks.int.test.ts
- templates/actions.ts
- signature-policy.test.ts
- followups-section.tsx
- mx.ts
- import/limits.test.ts
- signature-policy.ts
- UiInventory
- mime.ts
- ref_node_fs
- signature.ts
- FlaggedLink
- validate.ts
- contrast.test.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- followups.spec.ts
- gc.int.test.ts
- require.ts
- withService
- htmlPolicyViolations
- import-flow.tsx
- clsx
- senderFor
- react-dom
- suppressions/page.tsx
- db/followups.int.test.ts
- campaigns/[id]/page.tsx
- cache.ts
- schedule.int.test.ts
- tailwind-merge
- supabase-store.test.ts
- assertPath
- Button
- attachments.spec.ts
- import.spec.ts
- reply-check.test.ts
- oauth-callback.int.test.ts
- package.json
- convert
- senderFor
- InternalStream
- u/layout.tsx
- make-fixtures.ts
- ist.ts
- @radix-ui/react-alert-dialog
- store.ts

## God Nodes (most connected - your core abstractions)
1. `vitest` - 81 edges
2. `Button` - 72 edges
3. `cn()` - 69 edges
4. `withService()` - 65 edges
5. `withUser()` - 55 edges
6. `Callout()` - 55 edges
7. `next` - 54 edges
8. `requireUser()` - 52 edges
9. `react` - 51 edges
10. `auditWith()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: Contacts import flow + suppression check (UI + server action)` --references--> `suggestMapping()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/import/parse.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 15 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.05
Nodes (49): Task 9: Pacing — caps, warm-up, windows, gaps, geist@^1.9.2, date-fns-tz, geist, AppLayout(), metadata, RootLayout(), viewport (+41 more)

### Community 1 - "review-step.tsx"
Cohesion: 0.14
Nodes (21): capNote(), ReviewStep(), Row(), AttachmentList(), Stat(), StatProps, followupSummary(), DAY (+13 more)

### Community 2 - "unsubscribe.spec.ts"
Cohesion: 0.13
Nodes (8): pool, OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2, @playwright/test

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
Cohesion: 0.13
Nodes (21): @radix-ui/react-dialog, QuotaCard(), ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN (+13 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "Table"
Cohesion: 0.20
Nodes (25): Loading(), Unresolved(), Rows(), ContactsPage(), metadata, Loading(), Checkbox(), ContactPicker() (+17 more)

### Community 18 - "candidates.ts"
Cohesion: 0.16
Nodes (16): ADD_CONTACTS_MAX, Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason, Row (+8 more)

### Community 19 - "template-form.tsx"
Cohesion: 0.21
Nodes (11): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+3 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (47): Task 3: OAuth sender + error classification in `client.ts`, BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), decodeKey(), DraftData, draftIds() (+39 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (40): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+32 more)

### Community 22 - "preview-tabs.tsx"
Cohesion: 0.23
Nodes (9): ImportFlow(), ImportContactsPage(), maxDuration, metadata, name(), PreviewTabs(), EmptyState(), EmptyStateProps (+1 more)

### Community 23 - "tick.ts"
Cohesion: 0.04
Nodes (63): dynamic, json(), maxDuration, POST(), runtime, TestMailboxDeps, AbortReason, assertTickConfig() (+55 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 26 - "campaigns/actions.ts"
Cohesion: 0.11
Nodes (36): 3. Data model (Postgres), addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction() (+28 more)

### Community 27 - "cn"
Cohesion: 0.18
Nodes (16): react, contactLabel(), TemplatePreview(), TemplatePreviewProps, controlClasses, Tabs, TabsContent(), TabsList() (+8 more)

### Community 28 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 29 - "upload.ts"
Cohesion: 0.17
Nodes (21): blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.06
Nodes (44): RFC-9110, @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), ConfirmPage(), DonePage(), metadata (+36 more)

### Community 33 - "buildImportPreview"
Cohesion: 0.21
Nodes (11): confirmImport(), parse(), previewImport(), previewOptions(), validMapping(), check(), fullMapping(), save() (+3 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (16): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "preview.int.test.ts"
Cohesion: 0.36
Nodes (6): daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 36 - "Button"
Cohesion: 0.12
Nodes (25): RemoveSuppressionButton(), DisconnectGmailButton(), MyGmailCard(), NoMailboxCard(), metadata, OverviewPage(), ReconnectToImport(), SignatureSection() (+17 more)

### Community 37 - "Review Focus"
Cohesion: 0.15
Nodes (12): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 2: Token crypto, Task 5: Connect / callback / disconnect (+4 more)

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
Nodes (10): parseUpload(), onFile(), readFile(), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping() (+2 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "toast.tsx"
Cohesion: 0.12
Nodes (15): class-variance-authority, BadgeProps, BadgeTone, CAMPAIGN, MESSAGE, Spec, StatusBadgeProps, ToastContext (+7 more)

### Community 44 - "db.ts"
Cohesion: 0.07
Nodes (36): pg, vitest, RECENT_CONTACT_DAYS, ContactListRow, CONTACTS_PAGE_SIZE, buildPoolConfig(), Env, LOCAL_HOSTS (+28 more)

### Community 45 - "types.ts"
Cohesion: 0.10
Nodes (23): metadata, TemplatePage(), listIn(), listTemplateAttachments(), AppEvent, Attachment, Campaign, CampaignContact (+15 more)

### Community 46 - "schedule.ts"
Cohesion: 0.12
Nodes (39): Task 11: Templates & campaign builder UI, addContactsToCampaign(), AddRefusalReason, ackCovers(), parseSchedule(), isId(), mapGuardErrors(), saveTemplateStep() (+31 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.08
Nodes (45): Task 1: Migration 0008 — auth mode, OAuth status, private token table, addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, testMailboxAction(), run(), run() (+37 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "followup-progress.ts"
Cohesion: 0.16
Nodes (13): followupProgress(), Progress, ProgressInput, ProgressMessage, stopped(), WAITING, followupStopReason(), messageNote() (+5 more)

### Community 50 - "import/actions.ts"
Cohesion: 0.13
Nodes (19): BAD_MAPPING, ConfirmResult, Failure, UploadInfo, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL (+11 more)

### Community 51 - "followup-checks.int.test.ts"
Cohesion: 0.12
Nodes (35): AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact, isId(), listAddableContacts(), listEligibleContacts() (+27 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.16
Nodes (21): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+13 more)

### Community 53 - "signature-policy.test.ts"
Cohesion: 0.29
Nodes (6): parse5@^7.3.0, parse5, SIGNATURE_MAX_BYTES, CO, ok(), okCo()

### Community 54 - "followups-section.tsx"
Cohesion: 0.11
Nodes (36): FollowupsPanel(), save(), FollowupAccessNotice(), FollowupsSection(), toggle(), FollowupsSectionProps, Toaster(), addFollowupRow() (+28 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "import/limits.test.ts"
Cohesion: 0.43
Nodes (4): nextConfig, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (38): boxOffset(), boxValues(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle(), CNode, Ctx (+30 more)

### Community 58 - "UiInventory"
Cohesion: 0.17
Nodes (31): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS (+23 more)

### Community 59 - "mime.ts"
Cohesion: 0.06
Nodes (52): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+44 more)

### Community 60 - "ref_node_fs"
Cohesion: 0.33
Nodes (4): files(), root, scanned, TOKEN_SOURCE

### Community 61 - "signature.ts"
Cohesion: 0.08
Nodes (33): googleapis, refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), MailboxOauthStatus, NO_RETRY, isUuid() (+25 more)

### Community 62 - "FlaggedLink"
Cohesion: 0.67
Nodes (3): SignatureSectionProps, MyGmailSignature, FlaggedLink

### Community 63 - "validate.ts"
Cohesion: 0.27
Nodes (8): encoder, kb(), TEMPLATE_LIMITS, TemplateField, TemplateFieldErrors, utf8Bytes(), validateTemplate(), base

### Community 64 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "followups.spec.ts"
Cohesion: 0.11
Nodes (8): CAMPAIGN_NAMES, CONTACTS, OUT, pool, seed(), seeded, SHA, TEMPLATE_NAMES

### Community 67 - "gc.int.test.ts"
Cohesion: 0.13
Nodes (14): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+6 more)

### Community 68 - "require.ts"
Cohesion: 0.05
Nodes (63): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+55 more)

### Community 69 - "withService"
Cohesion: 0.10
Nodes (30): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 4: Engine + tick route + Test connection, AUTH_MODES, Env, readable(), STATUSES, testMailbox(), TestMailboxResult (+22 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 71 - "import-flow.tsx"
Cohesion: 0.19
Nodes (10): FIELDS, Stage, Upload, DropzoneProps, DropzoneState, MARK, STATE_TEXT, Step (+2 more)

### Community 75 - "suppressions/page.tsx"
Cohesion: 0.18
Nodes (18): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), metadata, TemplatesPage() (+10 more)

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "campaigns/[id]/page.tsx"
Cohesion: 0.11
Nodes (26): AddContactsPage(), metadata, CampaignPage(), metadata, STATUS_ORDER, NewCampaignPage(), stepperSteps(), ELIGIBLE_LIMIT (+18 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 79 - "schedule.int.test.ts"
Cohesion: 0.21
Nodes (9): submit(), ALL_DAYS, draft(), ENV, messages(), q(), status(), tickDeps() (+1 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.08
Nodes (20): 4. Sending engine, Attachments: upload, cache, GC (Task 14, migration 0012), Daily cap & warm-up, Sync (every 10 minutes) — Phase 2, putFile(), signedUploadRequest(), BUCKET, SEND_MEDIA_OPTS (+12 more)

### Community 82 - "assertPath"
Cohesion: 0.20
Nodes (9): assertPath(), localStore(), file(), files(), StoreError, StoreNotFoundError, supabaseStore(), bucket() (+1 more)

### Community 83 - "Button"
Cohesion: 0.11
Nodes (44): lucide-react, next, AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), OPTIONS (+36 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 90 - "reply-check.test.ts"
Cohesion: 0.12
Nodes (7): dryRunSender(), allowed, gmailFactory, JWT, KEY, sentByUs, threadsGet

### Community 91 - "oauth-callback.int.test.ts"
Cohesion: 0.13
Nodes (20): DisconnectDeps, disconnectMailbox(), Env, loadAuths(), saveConnection(), decryptToken(), encryptToken(), Env (+12 more)

### Community 92 - "package.json"
Cohesion: 0.12
Nodes (15): nodemailer@^10.6.3, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, @tailwindcss/postcss@^4, @types/react-dom@^19, engines, node, name (+7 more)

### Community 93 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 98 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 102 - "ist.ts"
Cohesion: 0.23
Nodes (11): CampaignsPage(), metadata, StatusBadge(), MODE_LABEL, listCampaigns(), scheduleZoneDefaults(), APP_TIME_ZONE, asDate() (+3 more)

### Community 106 - "store.ts"
Cohesion: 0.14
Nodes (16): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, dynamic, PUT(), runtime, ATTACHMENT_LIMITS, Env, isNotFound() (+8 more)

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 777 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `review-step.tsx`, `devDependencies`, `client.ts`, `render.ts`, `tick.ts`, `ref_node_path`, `campaigns/actions.ts`, `cn`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `preview.int.test.ts`, `Button`, `sniff.test.ts`, `import.test.ts`, `schedule.ts`, `actions.int.test.ts`, `followup-progress.ts`, `followup-checks.int.test.ts`, `templates/actions.ts`, `signature-policy.test.ts`, `followups-section.tsx`, `mx.ts`, `import/limits.test.ts`, `UiInventory`, `mime.ts`, `ref_node_fs`, `signature.ts`, `validate.ts`, `contrast.test.ts`, `gc.int.test.ts`, `require.ts`, `withService`, `htmlPolicyViolations`, `db/followups.int.test.ts`, `cache.ts`, `schedule.int.test.ts`, `supabase-store.test.ts`, `reply-check.test.ts`, `oauth-callback.int.test.ts`, `package.json`, `ist.ts`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05144230769230769 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `unsubscribe.spec.ts`, `package.json`, `candidates.ts`, `tick.ts`, `ref_node_path`, `upload.ts`, `route.int.test.ts`, `campaign.spec.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `followup-checks.int.test.ts`, `signature.ts`, `followups.spec.ts`, `gc.int.test.ts`, `withService`, `db/followups.int.test.ts`, `schedule.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `oauth-callback.int.test.ts`, `package.json`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `withUser()` (e.g. with `1. Stack` and `Global Constraints`) actually correct?**
  _`withUser()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `review-step.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._