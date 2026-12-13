# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 288 files · ~184,556 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1998 nodes · 5887 edges · 93 communities (79 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 122 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8b1a1a82`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- pacing.ts
- signature-section.tsx
- recent.ts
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
- suppressions/page.tsx
- postcss.config.mjs
- require.ts
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- gc/route.ts
- Vigor Outreach — Design System (DESIGN.md)
- preview.int.test.ts
- tick.ts
- template-editor.tsx
- signature.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- require.ts
- preview.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- react-dom
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- Button
- db.ts
- templates/actions.ts
- schedule.int.test.ts
- withService
- admin.spec.ts
- Button
- pool-config.ts
- toast.tsx
- templates/actions.ts
- cleanSignature
- import/actions.ts
- import/actions.ts
- email-preview.tsx
- signature-policy.ts
- mime.ts
- Vigor Outreach — Technical Architecture
- add-contacts.int.test.ts
- PRD — Vigor Outreach (internal cold-email tool)
- gc.int.test.ts
- template-form.tsx
- ist.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- visual.spec.ts
- @radix-ui/react-alert-dialog
- UiInventory
- result-copy.ts
- @radix-ui/react-dialog
- cleanStyle
- senderFor
- route.int.test.ts
- convert
- campaigns/actions.ts
- cache.ts
- dryRunSender
- inventory.tsx
- supabase-store.test.ts
- assertPath
- new/page.tsx
- Review Focus
- template/queries.ts
- mx.ts
- attachments.spec.ts
- import.spec.ts
- @radix-ui/react-slot
- schedule.ts
- geist
- attachments.int.test.ts
- u/layout.tsx
- date-fns@^4.4.0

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
- `Tick (every 5 s since 0010; idle ticks exit after one cheap query)` --references--> `TickResult`  [INFERRED]
  docs/02-architecture.md → src/lib/engine/tick.ts
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (93 total, 14 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.05
Nodes (63): Task 9: Pacing — caps, warm-up, windows, gaps, Rulings, date-fns-tz, capNote(), ReviewStep(), Row(), AttachmentList(), estimateSchedule() (+55 more)

### Community 1 - "signature-section.tsx"
Cohesion: 0.17
Nodes (16): refreshSignatureAction(), setSignatureEnabledAction(), ReconnectToImport(), SignatureSection(), refresh(), toggle(), SignatureSectionProps, previewDocument() (+8 more)

### Community 2 - "recent.ts"
Cohesion: 0.20
Nodes (10): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+2 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, clsx@^2.1.1, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29, nodemailer@^10.6.3 (+21 more)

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
Cohesion: 0.09
Nodes (29): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, QuotaCard() (+21 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.11
Nodes (51): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), metadata (+43 more)

### Community 18 - "require.ts"
Cohesion: 0.07
Nodes (44): RFC-7636, back(), dynamic, POST(), runtime, getPool(), inTransaction(), GmailConfigError (+36 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 20 - "client.ts"
Cohesion: 0.06
Nodes (42): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 3: OAuth sender + error classification in `client.ts`, decodeKey(), DraftData, draftIds(), Env, GmailAuthError, gmailSenderFor() (+34 more)

### Community 21 - "render.ts"
Cohesion: 0.06
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 3: Auth — Google sign-in restricted to company domain (+30 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "gc/route.ts"
Cohesion: 0.33
Nodes (7): dynamic, json(), maxDuration, POST(), runtime, cronAuthorised(), digest()

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "tick.ts"
Cohesion: 0.05
Nodes (60): Task 10: Engine tick (claim → check → render → send → record), Task 4: Engine + tick route + Test connection, dynamic, json(), maxDuration, POST(), runtime, TestMailboxDeps (+52 more)

### Community 27 - "template-editor.tsx"
Cohesion: 0.31
Nodes (5): MARK, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 28 - "signature.ts"
Cohesion: 0.07
Nodes (37): googleapis, ForbiddenError, MailboxOauthStatus, NO_RETRY, MyGmailMailbox, myOauthMailboxes(), READONLY_SCOPE, revokeToken() (+29 more)

### Community 29 - "upload.ts"
Cohesion: 0.14
Nodes (20): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.10
Nodes (25): clear(), dynamic, GET(), done(), runtime, dynamic, POST(), runtime (+17 more)

### Community 33 - "preview.ts"
Cohesion: 0.16
Nodes (14): classifyRow(), DISPOSABLE, ROLE_SET, RowClass, INVISIBLE, normalizeEmail(), buildImportPreview(), clean() (+6 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (14): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), InternalStream, MAX_ROWS (+6 more)

### Community 35 - "draft.ts"
Cohesion: 0.13
Nodes (26): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT (+18 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.12
Nodes (11): files(), root, scanned, TOKEN_SOURCE, dir, HEADERS, lead, merged (+3 more)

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
Cohesion: 0.18
Nodes (7): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, ROLE_LOCAL_PARTS, HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "Button"
Cohesion: 0.14
Nodes (26): lucide-react, RemoveSuppressionButton(), CampaignControls(), DisconnectGmailButton(), AppError(), ConnectForm(), MyGmailCard(), NoMailboxCard() (+18 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (19): vitest, ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), D, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage (+11 more)

### Community 45 - "templates/actions.ts"
Cohesion: 0.15
Nodes (19): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, remove(), storeFromEnv() (+11 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.14
Nodes (10): ALL_DAYS, draft(), ENV, fakeSender(), senderFor(), messages(), q(), status() (+2 more)

### Community 47 - "withService"
Cohesion: 0.07
Nodes (53): Global Constraints, AddMailboxResult, FORBIDDEN, Fail, FORBIDDEN, AdminValidationError, addMailbox(), AddMailboxInput (+45 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (12): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+4 more)

### Community 49 - "Button"
Cohesion: 0.10
Nodes (39): next, AddContactsForm(), ContactsStep(), next(), ModeStep(), next(), OPTIONS, ScheduleButton() (+31 more)

### Community 50 - "pool-config.ts"
Cohesion: 0.40
Nodes (4): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 51 - "toast.tsx"
Cohesion: 0.11
Nodes (18): class-variance-authority@^0.7.1, class-variance-authority, Badge(), BadgeProps, BadgeTone, badgeVariants, CAMPAIGN, MESSAGE (+10 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.21
Nodes (16): AttachmentsSection(), onFile(), putFile(), sanitiseFilename(), ATTACHMENT_ACCEPT, ATTACHMENT_LIMITS, ATTACHMENT_TYPES, ATTACHMENT_WARNING (+8 more)

### Community 53 - "cleanSignature"
Cohesion: 0.24
Nodes (9): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), previewSignature(), CO, ok() (+1 more)

### Community 54 - "import/actions.ts"
Cohesion: 0.13
Nodes (20): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+12 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "email-preview.tsx"
Cohesion: 0.30
Nodes (12): EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewHtml(), sentHtml(), Sig, escapeHtml() (+4 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (25): cleanImageSrc(), CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS, googleImage(), IMG_STYLE_PROPS (+17 more)

### Community 58 - "mime.ts"
Cohesion: 0.18
Nodes (17): isAttachmentMime(), assertAttachments(), assertHttps(), assertNoLineBreak(), buildMimeMessage(), buildMimeWithText(), hasLineBreak(), MAX_ENCODED_BYTES (+9 more)

### Community 59 - "Vigor Outreach — Technical Architecture"
Cohesion: 0.14
Nodes (12): 1. Stack, 2. System overview, 4. Sending engine, 5. Deliverability ("spam reducer") — layers, 6. Security, 7. Deployment & one-time setup, 8. Code layout, 9. How we build it with Claude Code (Opus as advisor) (+4 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.15
Nodes (13): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+5 more)

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "template-form.tsx"
Cohesion: 0.12
Nodes (25): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+17 more)

### Community 64 - "ist.ts"
Cohesion: 0.62
Nodes (5): APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatTimeIST()

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "visual.spec.ts"
Cohesion: 0.25
Nodes (3): OUT, THEMES, VIEWPORTS

### Community 68 - "UiInventory"
Cohesion: 0.14
Nodes (37): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+29 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 72 - "cleanStyle"
Cohesion: 0.20
Nodes (10): boxOffset(), boxValues(), cleanImageStyle(), cleanStyle(), declarations(), imageCssSize(), imagePx(), opaqueBackground() (+2 more)

### Community 74 - "route.int.test.ts"
Cohesion: 0.07
Nodes (32): RFC-9110, OUT, THEMES, token, RFC-8058, VIEWPORTS, ConfirmPage(), DonePage() (+24 more)

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.21
Nodes (22): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+14 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (14): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+6 more)

### Community 80 - "inventory.tsx"
Cohesion: 0.09
Nodes (40): react, FIELDS, onFile(), readFile(), Stage, Upload, name(), PreviewTabs() (+32 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.11
Nodes (22): dynamic, PUT(), runtime, assertPath(), Env, isNotFound(), isPendingPath(), isPendingPathFor() (+14 more)

### Community 83 - "new/page.tsx"
Cohesion: 0.12
Nodes (27): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+19 more)

### Community 84 - "Review Focus"
Cohesion: 0.17
Nodes (11): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 5: Connect / callback / disconnect, Task 6: UI (+3 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.20
Nodes (13): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, getTemplate(), PreviewContact, previewContacts() (+5 more)

### Community 86 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "@radix-ui/react-slot"
Cohesion: 0.20
Nodes (6): @radix-ui/react-slot@^1.5.1, zod@^4.6.7, engines, node, @radix-ui/react-slot, zod

### Community 90 - "schedule.ts"
Cohesion: 0.14
Nodes (29): 3. Data model (Postgres), Task 11: Templates & campaign builder UI, AddContactsResult, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates() (+21 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-7636`, `RFC-822`, `RFC-822`, `RFC-822`, `RFC-9110` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 715 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `signature-section.tsx`, `recent.ts`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `tick.ts`, `template-editor.tsx`, `signature.ts`, `upload.ts`, `require.ts`, `preview.ts`, `draft.ts`, `make-fixtures.ts`, `sniff.test.ts`, `import.test.ts`, `Button`, `schedule.int.test.ts`, `withService`, `pool-config.ts`, `templates/actions.ts`, `cleanSignature`, `import/actions.ts`, `email-preview.tsx`, `mime.ts`, `add-contacts.int.test.ts`, `gc.int.test.ts`, `template-form.tsx`, `ist.ts`, `UiInventory`, `result-copy.ts`, `route.int.test.ts`, `cache.ts`, `supabase-store.test.ts`, `new/page.tsx`, `mx.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-7636`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05442428730099963 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `admin.spec.ts` to `dependencies`, `devDependencies`, `require.ts`, `tick.ts`, `signature.ts`, `upload.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `templates/actions.ts`, `schedule.int.test.ts`, `withService`, `pool-config.ts`, `add-contacts.int.test.ts`, `gc.int.test.ts`, `route.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `schedule.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `signature-section.tsx`, `dependencies`, `devDependencies`, `app/layout.tsx`, `suppressions/page.tsx`, `require.ts`, `resolveUser`, `signature.ts`, `require.ts`, `draft.ts`, `Button`, `templates/actions.ts`, `withService`, `templates/actions.ts`, `import/actions.ts`, `import/actions.ts`, `template-form.tsx`, `UiInventory`, `route.int.test.ts`, `campaigns/actions.ts`, `inventory.tsx`, `new/page.tsx`, `template/queries.ts`, `u/layout.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._