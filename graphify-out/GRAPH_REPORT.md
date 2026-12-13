# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 286 files · ~184,397 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1995 nodes · 5880 edges · 98 communities (85 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 122 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `46f31b4b`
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
- types.ts
- db.ts
- oauth-callback.int.test.ts
- schedule.int.test.ts
- withService
- admin.spec.ts
- Button
- pg
- inventory.tsx
- templates/actions.ts
- cleanSignature
- import-flow.tsx
- import/actions.ts
- [token]/route.ts
- signature-policy.ts
- mime.ts
- review-step.tsx
- add-contacts.int.test.ts
- eta.ts
- gc.int.test.ts
- template-form.tsx
- ist.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- pg
- cleanImage
- UiInventory
- result-copy.ts
- prepare
- import/actions.ts
- cleanStyle
- tick.int.test.ts
- token.ts
- convert
- vitest
- campaigns/actions.ts
- cache.ts
- tick/route.ts
- cn
- supabase-store.test.ts
- assertPath
- new/page.tsx
- client.test.ts
- template/queries.ts
- mx.ts
- attachments.spec.ts
- import.spec.ts
- package.json
- schedule.ts
- geist
- attachments.int.test.ts
- u/layout.tsx
- senderFor
- InternalStream
- date-fns@^4.4.0
- @radix-ui/react-slot

## God Nodes (most connected - your core abstractions)
1. `vitest` - 70 edges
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
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 4: Engine + tick route + Test connection` --references--> `SkipReason`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/engine/tick.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (98 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.13
Nodes (24): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, ALWAYS_OPEN, assertTimezone(), canSend(), CanSendResult, dailyCap(), DEFAULT_MAX_GAP_S (+16 more)

### Community 1 - "signature-section.tsx"
Cohesion: 0.05
Nodes (53): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+45 more)

### Community 2 - "recent.ts"
Cohesion: 0.21
Nodes (9): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+1 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "dependencies"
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
Cohesion: 0.08
Nodes (32): AppLayout(), metadata, RootLayout(), viewport, AppShell(), AppShellProps, Quota, ADMIN (+24 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.13
Nodes (45): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage(), Loading() (+37 more)

### Community 18 - "require.ts"
Cohesion: 0.07
Nodes (40): RFC-7636, clear(), dynamic, GET(), done(), runtime, back(), dynamic (+32 more)

### Community 19 - "resolveUser"
Cohesion: 0.11
Nodes (20): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+12 more)

### Community 20 - "client.ts"
Cohesion: 0.09
Nodes (27): Task 7: Gmail client + MIME builder, DraftData, draftIds(), Env, GmailAuthError, gmailSenderFor(), client(), mediaDraftParams() (+19 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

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
Cohesion: 0.08
Nodes (27): TestMailboxDeps, MailboxPacingInput, WindowConfig, AbortReason, AttachmentFetcher, ClaimedRow, classifySendError(), Config (+19 more)

### Community 27 - "template-editor.tsx"
Cohesion: 0.29
Nodes (6): MARK, TemplateEditor, TemplateEditorProps, highlightSegments(), SCAN, Segment

### Community 28 - "signature.ts"
Cohesion: 0.11
Nodes (21): googleapis, ForbiddenError, MailboxOauthStatus, MyGmailMailbox, myOauthMailboxes(), READONLY_SCOPE, Env, fetchSendAsSignature() (+13 more)

### Community 29 - "upload.ts"
Cohesion: 0.13
Nodes (22): collectAttachmentGarbage(), AttachmentStore, blobPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode (+14 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "require.ts"
Cohesion: 0.11
Nodes (21): dynamic, POST(), runtime, AuthUser, currentUser(), devUser(), endsWithDomain(), Env (+13 more)

### Community 33 - "preview.ts"
Cohesion: 0.17
Nodes (12): INVALID_LABEL, SUPPRESSED_LABEL, ImportErrorCode, buildImportPreview(), clean(), ContactRow, InvalidReason, NewRow (+4 more)

### Community 34 - "parse.ts"
Cohesion: 0.25
Nodes (12): assertSafeZip(), cellText(), cellToString(), Field, ImportError, inflateWithinBudget(), MAX_ROWS, parseCsv() (+4 more)

### Community 35 - "draft.ts"
Cohesion: 0.14
Nodes (24): AddContactsPage(), metadata, LATEST_ATTEMPTED_STATUS_SQL(), AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), ELIGIBLE_LIMIT (+16 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.13
Nodes (9): exceljs@^4.4.0, exceljs, dir, HEADERS, lead, merged, ROWS, ws1 (+1 more)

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
Cohesion: 0.20
Nodes (8): jszip@^3.10.2, jszip, DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "types.ts"
Cohesion: 0.15
Nodes (12): AppEvent, Attachment, CampaignContact, CampaignContactStatus, CampaignMode, CampaignStep, Contact, ContactStatus (+4 more)

### Community 44 - "db.ts"
Cohesion: 0.10
Nodes (21): ContactListRow, CONTACTS_PAGE_SIZE, listContacts(), D, seed(), assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+13 more)

### Community 45 - "oauth-callback.int.test.ts"
Cohesion: 0.12
Nodes (23): encodeCookie(), revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken() (+15 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.24
Nodes (8): ALL_DAYS, draft(), ENV, messages(), q(), status(), tickDeps(), unknownTo()

### Community 47 - "withService"
Cohesion: 0.07
Nodes (53): Task 4: Engine + tick route + Test connection, AddMailboxResult, FORBIDDEN, Fail, FORBIDDEN, AdminValidationError, addMailbox(), AddMailboxInput (+45 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "Button"
Cohesion: 0.10
Nodes (46): class-variance-authority, lucide-react, next, react, AddContactsForm(), ContactsStep(), next(), ModeStep() (+38 more)

### Community 50 - "pg"
Cohesion: 0.13
Nodes (7): pool, pool, pg, buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS

### Community 51 - "inventory.tsx"
Cohesion: 0.08
Nodes (31): metadata, STATUS_ORDER, OverviewPage(), CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Row(), ROWS (+23 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.15
Nodes (25): AttachmentActionResult, attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), SaveTemplateResult, AttachmentsSection(), onFile() (+17 more)

### Community 53 - "cleanSignature"
Cohesion: 0.24
Nodes (9): cleanSignature(), escAttr(), escText(), SIGNATURE_MAX_BYTES, toHtml(), PreviewSignature, CO, ok() (+1 more)

### Community 54 - "import-flow.tsx"
Cohesion: 0.11
Nodes (25): confirmImport(), parse(), parseUpload(), previewImport(), previewOptions(), validMapping(), FIELDS, ImportFlow() (+17 more)

### Community 55 - "import/actions.ts"
Cohesion: 0.36
Nodes (5): nextConfig, IMPORT_ERROR_COPY, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, MAX_BYTES

### Community 56 - "[token]/route.ts"
Cohesion: 0.25
Nodes (10): RFC-9110, Ctx, GET(), POST(), redirect(), text(), RFC-8058, ctx() (+2 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (26): cleanImageSrc(), CleanOptions, CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS, googleImage(), IMG_STYLE_PROPS (+18 more)

### Community 58 - "mime.ts"
Cohesion: 0.18
Nodes (18): isAttachmentMime(), assertAttachments(), assertHttps(), assertNoLineBreak(), buildMime(), buildMimeMessage(), buildMimeWithText(), hasLineBreak() (+10 more)

### Community 59 - "review-step.tsx"
Cohesion: 0.15
Nodes (20): capNote(), ReviewStep(), Row(), ScheduleButton(), schedule(), AttachmentList(), DAY, DAY_NAMES (+12 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "eta.ts"
Cohesion: 0.31
Nodes (7): estimateSchedule(), pad(), ScheduleEstimate, seconds(), active, monday, WEEKDAYS

### Community 62 - "gc.int.test.ts"
Cohesion: 0.43
Nodes (4): GC_AGE_MS, blob(), q(), sha()

### Community 63 - "template-form.tsx"
Cohesion: 0.09
Nodes (31): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+23 more)

### Community 64 - "ist.ts"
Cohesion: 0.54
Nodes (6): MyGmailCard(), APP_TIME_ZONE, asDate(), formatDateIST(), formatDateTimeIST(), formatTimeIST()

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "pg"
Cohesion: 0.10
Nodes (10): OUT, THEMES, token, RFC-8058, VIEWPORTS, OUT, THEMES, VIEWPORTS (+2 more)

### Community 67 - "cleanImage"
Cohesion: 0.33
Nodes (6): cleanImage(), cleanImageStyle(), collapse(), declarations(), imageCssSize(), imagePx()

### Community 68 - "UiInventory"
Cohesion: 0.13
Nodes (47): addMailboxAction(), changeAuthModeAction(), testMailboxAction(), AddMailboxDialog(), submit(), AUTH_OPTIONS, ChangeAuthModeButton(), run() (+39 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 70 - "prepare"
Cohesion: 0.19
Nodes (10): Tick (every 5 s since 0010; idle ticks exit after one cheap query), nextUtcMidnight(), prepare(), cancel(), defer(), fail(), release(), Rollback (+2 more)

### Community 71 - "import/actions.ts"
Cohesion: 0.18
Nodes (10): Task 6: Contacts import flow + suppression check (UI + server action), BAD_MAPPING, ConfirmResult, Failure, UploadInfo, GENERIC_IMPORT_ERROR, AddRefusal, ParsedSheet (+2 more)

### Community 72 - "cleanStyle"
Cohesion: 0.33
Nodes (6): boxOffset(), boxValues(), cleanStyle(), opaqueBackground(), readableFontSize(), sizeOk()

### Community 73 - "tick.int.test.ts"
Cohesion: 0.07
Nodes (23): maxDuration, ATTACHMENT_MIN_REMAINING_MS, ATTACHMENT_WARM_TIMEOUT_MS, DEFAULT_DEADLINE_MS, RECORD_MARGIN_MS, TICK_BUDGET_MS, TICK_MAX_DURATION_S, TOKEN_REFRESH_MS (+15 more)

### Community 74 - "token.ts"
Cohesion: 0.18
Nodes (12): ConfirmPage(), DonePage(), metadata, UnsubCard(), loadConfig(), Env, mac(), makeUnsubToken() (+4 more)

### Community 75 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 76 - "vitest"
Cohesion: 0.18
Nodes (6): vitest, MIGRATION, files(), root, scanned, TOKEN_SOURCE

### Community 77 - "campaigns/actions.ts"
Cohesion: 0.19
Nodes (24): 3. Data model (Postgres), addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction() (+16 more)

### Community 78 - "cache.ts"
Cohesion: 0.10
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "tick/route.ts"
Cohesion: 0.16
Nodes (10): dynamic, json(), POST(), runtime, assertTickConfig(), hasDueWork(), runTick(), dryRunSender() (+2 more)

### Community 80 - "cn"
Cohesion: 0.17
Nodes (19): submit(), name(), PreviewTabs(), Panel(), contactLabel(), PreviewContact, TemplatePreview(), TemplatePreviewProps (+11 more)

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.19
Nodes (9): BUCKET, ALLOWED, handle(), json(), notFound(), objects, Seen, seen (+1 more)

### Community 82 - "assertPath"
Cohesion: 0.11
Nodes (22): dynamic, PUT(), runtime, assertPath(), Env, isNotFound(), isPendingPath(), isPendingPathFor() (+14 more)

### Community 83 - "new/page.tsx"
Cohesion: 0.13
Nodes (20): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+12 more)

### Community 84 - "client.test.ts"
Cohesion: 0.07
Nodes (27): Global Constraints, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto (+19 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.22
Nodes (15): metadata, TemplatePage(), listIn(), listTemplateAttachments(), withUser(), Template, getTemplate(), mailboxSignature() (+7 more)

### Community 86 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

### Community 90 - "schedule.ts"
Cohesion: 0.12
Nodes (35): Task 11: Templates & campaign builder UI, AddContactsResult, addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL() (+27 more)

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-5322` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 715 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `signature-section.tsx`, `recent.ts`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `template-editor.tsx`, `signature.ts`, `upload.ts`, `require.ts`, `draft.ts`, `make-fixtures.ts`, `sniff.test.ts`, `import.test.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `withService`, `Button`, `pg`, `inventory.tsx`, `templates/actions.ts`, `cleanSignature`, `import/actions.ts`, `mime.ts`, `review-step.tsx`, `add-contacts.int.test.ts`, `eta.ts`, `gc.int.test.ts`, `template-form.tsx`, `ist.ts`, `result-copy.ts`, `prepare`, `tick.int.test.ts`, `token.ts`, `cache.ts`, `supabase-store.test.ts`, `client.test.ts`, `mx.ts`, `package.json`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1349206349206349 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `pg` to `dependencies`, `tick.ts`, `signature.ts`, `upload.ts`, `draft.ts`, `campaign.spec.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `withService`, `admin.spec.ts`, `add-contacts.int.test.ts`, `gc.int.test.ts`, `template-form.tsx`, `tick.int.test.ts`, `vitest`, `attachments.spec.ts`, `import.spec.ts`, `package.json`, `schedule.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `signature-section.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05273937532002048 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `signature-section.tsx`, `dependencies`, `app/layout.tsx`, `suppressions/page.tsx`, `require.ts`, `resolveUser`, `signature.ts`, `require.ts`, `draft.ts`, `withService`, `inventory.tsx`, `templates/actions.ts`, `import-flow.tsx`, `import/actions.ts`, `review-step.tsx`, `template-form.tsx`, `UiInventory`, `import/actions.ts`, `token.ts`, `campaigns/actions.ts`, `new/page.tsx`, `template/queries.ts`, `package.json`, `u/layout.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._