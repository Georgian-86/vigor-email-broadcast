# Graph Report - vigor-email-broadcast  (2026-12-14)

## Corpus Check
- 294 files · ~202,276 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 2060 nodes · 6039 edges · 97 communities (86 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 130 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0794dd12`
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
- suppressions/page.tsx
- postcss.config.mjs
- withService
- resolveUser
- client.ts
- render.ts
- contrast.test.ts
- tick.int.test.ts
- Vigor Outreach — Design System (DESIGN.md)
- oauth.ts
- tick.ts
- highlight.ts
- oauth-store.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- route.int.test.ts
- import/actions.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- client.test.ts
- sniff.test.ts
- flagLinks
- css-color.ts
- import.test.ts
- campaign.spec.ts
- schedule.ts
- db.ts
- types.ts
- schedule.ts
- actions.int.test.ts
- admin.spec.ts
- campaigns/[id]/page.tsx
- copy.ts
- oauth-callback.int.test.ts
- templates/actions.ts
- template/queries.ts
- followups.ts
- mx.ts
- toast.tsx
- signature-policy.ts
- mailboxes.ts
- mime.ts
- add-contacts.int.test.ts
- signature.ts
- store.ts
- template-form.tsx
- ref_node_path
- Phase 2 backlog (deferred from Phase 1 reviews)
- auth/callback/route.ts
- gc.int.test.ts
- connect.ts
- preview.ts
- htmlPolicyViolations
- requireAdmin
- attachments.int.test.ts
- senderFor
- AuthUser
- TemplateForm
- db/followups.int.test.ts
- new/page.tsx
- cache.ts
- routes.test.ts
- connect/route.ts
- supabase-store.test.ts
- assertPath
- Button
- disconnect/route.ts
- template/queries.ts
- preview.int.test.ts
- attachments.spec.ts
- import.spec.ts
- result-copy.ts
- auditWith
- 4. Sending engine
- clsx
- ui/page.tsx
- senderFor
- InternalStream
- u/layout.tsx

## God Nodes (most connected - your core abstractions)
1. `vitest` - 75 edges
2. `Button` - 68 edges
3. `cn()` - 67 edges
4. `withService()` - 63 edges
5. `Callout()` - 53 edges
6. `withUser()` - 52 edges
7. `next` - 52 edges
8. `requireUser()` - 51 edges
9. `auditWith()` - 48 edges
10. `react` - 48 edges

## Surprising Connections (you probably didn't know these)
- `Task 7: Gmail client + MIME builder` --references--> `NotAllowedMailbox`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/gmail/client.ts
- `6. Security` --references--> `GmailSendError`  [INFERRED]
  docs/02-architecture.md → src/lib/gmail/client.ts
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Global Constraints` --references--> `audit()`  [INFERRED]
  docs/superpowers/plans/2026-12-05-phase1-mvp-send.md → src/lib/audit.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 11 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.07
Nodes (43): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, estimateSchedule(), pad(), ScheduleEstimate, seconds(), ALWAYS_OPEN, assertTimezone() (+35 more)

### Community 1 - "inventory.tsx"
Cohesion: 0.10
Nodes (56): AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, AddSuppressionDialog(), KIND_OPTIONS, REASON_OPTIONS, RemoveSuppressionButton() (+48 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.15
Nodes (14): AddContactsActionResult, Done, Failure, ScheduleResult, AddContactsResult, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT (+6 more)

### Community 3 - "Vigor Outreach"
Cohesion: 0.40
Nodes (4): graphify, Non-negotiable invariants, Vigor Outreach, Working model (Opus as advisor)

### Community 4 - "package.json"
Cohesion: 0.06
Nodes (33): dependencies, class-variance-authority@^0.7.1, date-fns@^4.4.0, date-fns-tz@^3.2.0, disposable-email-domains@^1.0.62, googleapis@^191.0.0, lucide-react@^1.88.0, next@15.5.29 (+25 more)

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
Cohesion: 0.18
Nodes (15): @radix-ui/react-dialog, ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem (+7 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "suppressions/page.tsx"
Cohesion: 0.12
Nodes (50): class-variance-authority, MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), CampaignPage() (+42 more)

### Community 18 - "withService"
Cohesion: 0.13
Nodes (19): 3. Data model (Postgres), Global Constraints, audit(), auditWith(), recentContacts(), ContactListRow, listContacts(), buildPoolConfig() (+11 more)

### Community 19 - "resolveUser"
Cohesion: 0.15
Nodes (18): @supabase/ssr@^0.12.7, @supabase/ssr, POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, isPublicPath(), PUBLIC_EXACT (+10 more)

### Community 20 - "client.ts"
Cohesion: 0.07
Nodes (32): BOUNCE_LOCALPARTS, boundedReplyCheck(), checkThread(), classifyThread(), DraftData, draftIds(), Env, fromAddress() (+24 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (36): Global Constraints, Review Focus, Self-review notes, Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions, Task 4: Template engine — placeholders, fallbacks, spintax, lint (+28 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "tick.int.test.ts"
Cohesion: 0.06
Nodes (35): Task 10: Engine tick (claim → check → render → send → record), dynamic, json(), maxDuration, POST(), runtime, StoreNotFoundError, assertTickConfig() (+27 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "oauth.ts"
Cohesion: 0.14
Nodes (15): RFC-7636, decodeKey(), GmailConfigError, defaultDeps(), CONNECT_SCOPES, Env, exchangeCode(), MAILBOX_SCOPED (+7 more)

### Community 26 - "tick.ts"
Cohesion: 0.07
Nodes (35): Tick (every 5 s since 0010; idle ticks exit after one cheap query), TestMailboxDeps, AbortReason, AttachmentFetcher, ChainRow, checkReplies(), ClaimedRow, Config (+27 more)

### Community 27 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 28 - "oauth-store.ts"
Cohesion: 0.10
Nodes (22): GmailAuthError, oauthSenderFor(), gmailFor(), sendErrorOf(), DisconnectDeps, Env, decryptToken(), encryptToken() (+14 more)

### Community 29 - "upload.ts"
Cohesion: 0.18
Nodes (20): newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob(), COPY, createAttachmentUpload() (+12 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "route.int.test.ts"
Cohesion: 0.11
Nodes (24): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+16 more)

### Community 33 - "import/actions.ts"
Cohesion: 0.16
Nodes (19): BAD_MAPPING, confirmImport(), ConfirmResult, Failure, parse(), parseUpload(), previewImport(), previewOptions() (+11 more)

### Community 34 - "parse.ts"
Cohesion: 0.16
Nodes (16): exceljs@^4.4.0, jszip@^3.10.2, exceljs, jszip, assertSafeZip(), cellText(), cellToString(), Field (+8 more)

### Community 35 - "draft.ts"
Cohesion: 0.17
Nodes (24): AddableContact, CAMPAIGN_NAME_MAX, ContactRowSql, createDraftCampaign(), EligibleContact, isId(), listAddableContacts(), listEligibleContacts() (+16 more)

### Community 36 - "make-fixtures.ts"
Cohesion: 0.20
Nodes (7): dir, HEADERS, lead, merged, ROWS, ws1, ws2

### Community 37 - "client.test.ts"
Cohesion: 0.06
Nodes (31): Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Rulings, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+23 more)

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
Nodes (8): Task 6: Contacts import flow + suppression check (UI + server action), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, suggestMapping(), HEADERS, ROWS

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "schedule.ts"
Cohesion: 0.13
Nodes (21): AttachmentSummary, CampaignListRow, listCampaigns(), MailboxOption, MessageRow, ReviewCheck, reviewCheck(), TemplateOption (+13 more)

### Community 44 - "db.ts"
Cohesion: 0.12
Nodes (18): pg, vitest, CONTACTS_PAGE_SIZE, D, MIGRATION, assertTestDatabaseUrl(), CampaignWithMessage, closeDb() (+10 more)

### Community 45 - "types.ts"
Cohesion: 0.11
Nodes (23): AddMailboxInput, listMailboxes(), listOwners(), listSuppressions(), MailboxRow, OwnerOption, PAGE_SIZE, SuppressionRow (+15 more)

### Community 46 - "schedule.ts"
Cohesion: 0.15
Nodes (22): Task 11: Templates & campaign builder UI, submit(), addContactsToCampaign(), assertId(), assertRenders(), CampaignError, cancelCampaign(), loadSendSetup() (+14 more)

### Community 47 - "actions.int.test.ts"
Cohesion: 0.15
Nodes (18): Fail, FORBIDDEN, AdminValidationError, changeMailboxAuthMode(), addSuppression(), bulkAddSuppressions(), BulkResult, checkReason() (+10 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.08
Nodes (11): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES, pool (+3 more)

### Community 49 - "campaigns/[id]/page.tsx"
Cohesion: 0.08
Nodes (37): metadata, STATUS_ORDER, capNote(), ReviewStep(), Row(), ScheduleButton(), schedule(), AttachmentList() (+29 more)

### Community 50 - "copy.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 51 - "oauth-callback.int.test.ts"
Cohesion: 0.12
Nodes (12): saveConnection(), SignatureDeps, cookieFor(), deps(), ENV, NOW, params(), q() (+4 more)

### Community 52 - "templates/actions.ts"
Cohesion: 0.17
Nodes (22): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+14 more)

### Community 53 - "template/queries.ts"
Cohesion: 0.17
Nodes (14): SignatureSectionProps, MailboxOauthStatus, MyGmailMailbox, MyGmailSignature, CleanSignature, cleanSignature(), escAttr(), escText() (+6 more)

### Community 54 - "followups.ts"
Cohesion: 0.26
Nodes (10): DEFAULT_FOLLOWUP_DAYS, FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, FollowupStep, FollowupStepInput, FollowupValidation, isId(), MAX_FOLLOWUPS (+2 more)

### Community 55 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 56 - "toast.tsx"
Cohesion: 0.14
Nodes (13): geist@^1.9.2, geist, metadata, RootLayout(), viewport, Toaster(), toastPanel, ToastView() (+5 more)

### Community 57 - "signature-policy.ts"
Cohesion: 0.07
Nodes (41): boxOffset(), boxValues(), cleanHref(), cleanImage(), cleanImageSrc(), cleanImageStyle(), CleanOptions, cleanStyle() (+33 more)

### Community 58 - "mailboxes.ts"
Cohesion: 0.18
Nodes (14): addMailboxAction(), AddMailboxResult, FORBIDDEN, testMailboxAction(), TestMailboxButton(), run(), addMailbox(), AUTH_MODES (+6 more)

### Community 59 - "mime.ts"
Cohesion: 0.06
Nodes (52): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+44 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.32
Nodes (5): ADD_CONTACTS_MAX, ALL_DAYS, campaign(), q(), rows()

### Community 61 - "signature.ts"
Cohesion: 0.16
Nodes (14): googleapis, NO_RETRY, Env, fetchSendAsSignature(), importSignatureAtConnect(), ownedMailbox(), refreshSignature(), setSignatureEnabled() (+6 more)

### Community 62 - "store.ts"
Cohesion: 0.17
Nodes (13): dynamic, PUT(), runtime, Env, isNotFound(), isPendingPath(), isPendingPathFor(), localStoreAccept() (+5 more)

### Community 63 - "template-form.tsx"
Cohesion: 0.19
Nodes (16): AttachmentActionResult, SaveTemplateResult, duplicateTemplate(), saveTemplate(), TemplateLocked, TemplateNotFound, TemplateValidationError, encoder (+8 more)

### Community 64 - "ref_node_path"
Cohesion: 0.08
Nodes (12): OUT, THEMES, token, RFC-8058, VIEWPORTS, OUT, THEMES, VIEWPORTS (+4 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "auth/callback/route.ts"
Cohesion: 0.24
Nodes (8): GET(), DomainClaims, hdFromUser(), isAllowedUser(), UserWithClaims, deleteProfile(), rejectSignIn(), SignOutClient

### Community 67 - "gc.int.test.ts"
Cohesion: 0.11
Nodes (16): dynamic, json(), maxDuration, POST(), runtime, collectAttachmentGarbage(), GC_AGE_MS, AttachmentStore (+8 more)

### Community 68 - "connect.ts"
Cohesion: 0.14
Nodes (19): clear(), dynamic, GET(), done(), runtime, CallbackParams, completeConnect(), ConnectCookie (+11 more)

### Community 69 - "preview.ts"
Cohesion: 0.16
Nodes (10): RECENT_CONTACT_DAYS, clean(), ContactRow, ImportPreview, NewRow, PreviewOptions, RecentBadge, Row (+2 more)

### Community 70 - "htmlPolicyViolations"
Cohesion: 0.22
Nodes (10): parse5@^7.3.0, parse5, ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref() (+2 more)

### Community 71 - "requireAdmin"
Cohesion: 0.22
Nodes (11): Task 3: Auth — Google sign-in restricted to company domain, changeAuthModeAction(), run(), addSuppressionAction(), fail(), removeSuppressionAction(), uploadSuppressionsAction(), submit() (+3 more)

### Community 72 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 74 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 75 - "TemplateForm"
Cohesion: 0.27
Nodes (8): duplicateTemplateAction(), saveTemplateAction(), htmlToText(), kb(), TemplateForm(), duplicate(), onFile(), save()

### Community 76 - "db/followups.int.test.ts"
Cohesion: 0.29
Nodes (6): campaign(), contact(), member(), q(), rows(), template()

### Community 77 - "new/page.tsx"
Cohesion: 0.07
Nodes (53): addContactsAction(), cancelAction(), createDraftAction(), pauseAction(), recentContactsAction(), refresh(), resumeAction(), run() (+45 more)

### Community 78 - "cache.ts"
Cohesion: 0.11
Nodes (15): AttachmentCache, AttachmentIntegrityError, AttachmentSizeMismatchError, BAD_BLOB_MEMO_MS, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache() (+7 more)

### Community 79 - "routes.test.ts"
Cohesion: 0.20
Nodes (7): completeConnect, currentUser, disconnectMailbox, ENVV, query, saved, user

### Community 80 - "connect/route.ts"
Cohesion: 0.36
Nodes (8): back(), dynamic, POST(), runtime, encodeCookie(), buildAuthUrl(), pkcePair(), randomState()

### Community 81 - "supabase-store.test.ts"
Cohesion: 0.16
Nodes (11): @supabase/supabase-js@^2.120.0, @supabase/supabase-js, BUCKET, ALLOWED, handle(), json(), notFound(), objects (+3 more)

### Community 82 - "assertPath"
Cohesion: 0.23
Nodes (8): assertPath(), localStore(), file(), files(), StoreError, supabaseStore(), bucket(), page()

### Community 83 - "Button"
Cohesion: 0.09
Nodes (54): lucide-react, next, react, AddContactsForm(), ContactsStep(), OPTIONS, CHOICES, WizardFooter() (+46 more)

### Community 84 - "disconnect/route.ts"
Cohesion: 0.39
Nodes (7): dynamic, POST(), runtime, currentUser(), isUuid(), sameOriginPost(), disconnectMailbox()

### Community 85 - "template/queries.ts"
Cohesion: 0.17
Nodes (17): metadata, TemplatePage(), listIn(), listTemplateAttachments(), Template, mailboxDomain(), getTemplate(), listTemplates() (+9 more)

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
Cohesion: 0.21
Nodes (14): AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_ATTEMPTED_STATUS_SQL(), LATEST_UNKNOWN_AT_SQL(), Refusal, RefusalReason (+6 more)

### Community 91 - "4. Sending engine"
Cohesion: 0.50
Nodes (4): 4. Sending engine, Attachments: upload, cache, GC (Task 14, migration 0012), Daily cap & warm-up, Sync (every 10 minutes) — Phase 2

### Community 92 - "clsx"
Cohesion: 0.33
Nodes (4): clsx@^2.1.1, @radix-ui/react-tabs@^1.2.2, clsx, @radix-ui/react-tabs

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 740 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `db.ts` to `pacing.ts`, `campaigns/actions.ts`, `devDependencies`, `withService`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `tick.int.test.ts`, `oauth.ts`, `highlight.ts`, `oauth-store.ts`, `upload.ts`, `route.int.test.ts`, `parse.ts`, `draft.ts`, `client.test.ts`, `sniff.test.ts`, `import.test.ts`, `schedule.ts`, `actions.int.test.ts`, `campaigns/[id]/page.tsx`, `copy.ts`, `oauth-callback.int.test.ts`, `templates/actions.ts`, `template/queries.ts`, `followups.ts`, `mx.ts`, `mailboxes.ts`, `mime.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `ref_node_path`, `auth/callback/route.ts`, `gc.int.test.ts`, `preview.ts`, `htmlPolicyViolations`, `attachments.int.test.ts`, `db/followups.int.test.ts`, `new/page.tsx`, `cache.ts`, `routes.test.ts`, `supabase-store.test.ts`, `Button`, `preview.int.test.ts`, `result-copy.ts`, `ui/page.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-822` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07346938775510205 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `package.json`, `devDependencies`, `withService`, `tick.int.test.ts`, `tick.ts`, `oauth-store.ts`, `upload.ts`, `route.int.test.ts`, `draft.ts`, `campaign.spec.ts`, `schedule.ts`, `schedule.ts`, `actions.int.test.ts`, `admin.spec.ts`, `oauth-callback.int.test.ts`, `add-contacts.int.test.ts`, `signature.ts`, `template-form.tsx`, `gc.int.test.ts`, `attachments.int.test.ts`, `db/followups.int.test.ts`, `attachments.spec.ts`, `import.spec.ts`, `auditWith`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `inventory.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09855072463768116 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `inventory.tsx`, `campaigns/actions.ts`, `package.json`, `devDependencies`, `app/layout.tsx`, `suppressions/page.tsx`, `resolveUser`, `route.int.test.ts`, `import/actions.ts`, `actions.int.test.ts`, `campaigns/[id]/page.tsx`, `copy.ts`, `templates/actions.ts`, `toast.tsx`, `mailboxes.ts`, `signature.ts`, `template-form.tsx`, `auth/callback/route.ts`, `connect.ts`, `new/page.tsx`, `routes.test.ts`, `connect/route.ts`, `disconnect/route.ts`, `template/queries.ts`, `ui/page.tsx`, `u/layout.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._