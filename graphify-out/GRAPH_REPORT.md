# Graph Report - vigor-email-broadcast  (2026-12-13)

## Corpus Check
- 282 files · ~177,966 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .csv 4, (none) 2, .example 1)

## Summary
- 1960 nodes · 5771 edges · 97 communities (84 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 119 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e1527549`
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
- tick.ts
- cn
- signature.ts
- upload.ts
- disposable-email-domains.d.ts
- Vigor Outreach: production runbook
- new/page.tsx
- import/actions.ts
- parse.ts
- draft.ts
- make-fixtures.ts
- package.json
- sniff.test.ts
- flagLinks
- css-color.ts
- types.ts
- campaign.spec.ts
- mailboxes.ts
- db.ts
- oauth-callback.int.test.ts
- schedule.int.test.ts
- PRD — Vigor Outreach (internal cold-email tool)
- admin.spec.ts
- import.test.ts
- oauth-callback.int.test.ts
- inventory.tsx
- attachments-section.tsx
- convert
- pool-config.ts
- import/actions.ts
- cleanImage
- signature-policy.ts
- my-gmail.ts
- Button
- add-contacts.int.test.ts
- oauth.ts
- recent.ts
- templates/actions.ts
- schedule.ts
- Phase 2 backlog (deferred from Phase 1 reviews)
- unsubscribe.spec.ts
- geist
- suppression-tools.tsx
- result-copy.ts
- auditWith
- date-fns@^4.4.0
- @radix-ui/react-slot
- tick.int.test.ts
- token.ts
- preview.ts
- vitest
- react-dom
- cache.ts
- client.test.ts
- template-form.tsx
- sidebar.tsx
- assertPath
- u/layout.tsx
- Review Focus
- template/queries.ts
- mx.ts
- attachments.spec.ts
- import.spec.ts
- AuthUser
- commit.ts
- htmlPolicyViolations
- attachments.int.test.ts
- highlight.ts
- senderFor
- InternalStream
- toHtml

## God Nodes (most connected - your core abstractions)
1. `Button` - 68 edges
2. `vitest` - 68 edges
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
- `1. Stack` --references--> `withUser()`  [INFERRED]
  docs/02-architecture.md → src/lib/db/server.ts
- `5. Deliverability ("spam reducer") — layers` --references--> `sentHtml()`  [INFERRED]
  docs/02-architecture.md → src/components/ui/email-preview.tsx
- `Task 1: Migration 0008 — auth mode, OAuth status, private token table` --references--> `MailboxAuthMode`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/db/types.ts
- `Task 6: UI` --references--> `setCampaignMode()`  [INFERRED]
  docs/superpowers/plans/2026-12-06-gmail-oauth-connect.md → src/lib/campaign/draft.ts

## Import Cycles
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/oauth.ts -> src/lib/gmail/client.ts`
- 2-file cycle: `src/lib/gmail/client.ts -> src/lib/gmail/token-crypto.ts -> src/lib/gmail/client.ts`

## Communities (97 total, 13 thin omitted)

### Community 0 - "pacing.ts"
Cohesion: 0.07
Nodes (51): Task 9: Pacing — caps, warm-up, windows, gaps, date-fns-tz, capNote(), ReviewStep(), Row(), AttachmentList(), estimateSchedule(), pad() (+43 more)

### Community 1 - "email-preview.tsx"
Cohesion: 0.10
Nodes (33): Global Constraints, EmailPreview(), EmailPreviewProps, Palette, PREVIEW_CSP, previewDocument(), previewHtml(), sentHtml() (+25 more)

### Community 2 - "campaigns/actions.ts"
Cohesion: 0.19
Nodes (24): addContactsAction(), AddContactsActionResult, cancelAction(), createDraftAction(), Done, Failure, pauseAction(), recentContactsAction() (+16 more)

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
Cohesion: 0.18
Nodes (11): metadata, RootLayout(), viewport, Toaster(), toastPanel, ToastView(), TooltipProvider(), parseTheme() (+3 more)

### Community 14 - "eslint.config.mjs"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 15 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, test:e2e, test:int (+1 more)

### Community 16 - "inventory.tsx"
Cohesion: 0.10
Nodes (56): MailboxesPage(), metadata, STATUS, metadata, REASON, SuppressionsPage(), Loading(), Unresolved() (+48 more)

### Community 18 - "require.ts"
Cohesion: 0.10
Nodes (26): clear(), dynamic, GET(), done(), runtime, back(), dynamic, POST() (+18 more)

### Community 19 - "resolveUser"
Cohesion: 0.10
Nodes (27): @supabase/ssr@^0.12.7, @supabase/ssr, GET(), POST(), assertNoDevAuthInProduction(), devAuthEmail(), Env, DomainClaims (+19 more)

### Community 20 - "client.ts"
Cohesion: 0.08
Nodes (32): Tick (every 5 s since 0010; idle ticks exit after one cheap query), Task 7: Gmail client + MIME builder, TickResult, decodeKey(), DraftData, draftIds(), Env, GmailAuthError (+24 more)

### Community 21 - "render.ts"
Cohesion: 0.07
Nodes (38): Global Constraints, Review Focus, Self-review notes, Task 10: Engine tick (claim → check → render → send → record), Task 12: Admin — mailboxes, suppressions, test connection, Task 13: Production deploy & go-live checks, Task 1: Project scaffold, CI, Supabase init, Task 2: Database schema, RLS, SQL functions (+30 more)

### Community 22 - "contrast.test.ts"
Cohesion: 0.21
Nodes (10): contrast(), css, lum(), over(), REQUIRED, rgb(), SEMANTIC, TEXT_PAIRS (+2 more)

### Community 23 - "store.ts"
Cohesion: 0.09
Nodes (23): dynamic, PUT(), runtime, dynamic, json(), maxDuration, POST(), runtime (+15 more)

### Community 24 - "Vigor Outreach — Design System (DESIGN.md)"
Cohesion: 0.15
Nodes (12): 1. Principles, 2.1 Color — dark (default) and light, 2.2 Typography, 2.3 Space, radius, elevation, motion, 2.4 Layout, 2. Tokens, 3. Components (Phase 1 inventory), 4. Patterns (+4 more)

### Community 25 - "preview.int.test.ts"
Cohesion: 0.31
Nodes (7): ColumnMapping, daysAgo(), mapping, noAddr(), preview(), resolver(), sentTo()

### Community 26 - "tick.ts"
Cohesion: 0.09
Nodes (26): TestMailboxDeps, MailboxPacingInput, AbortReason, AttachmentFetcher, ClaimedRow, classifySendError(), Config, deliver() (+18 more)

### Community 27 - "cn"
Cohesion: 0.09
Nodes (39): next(), ModeStep(), next(), CHOICES, ScheduleStep(), next(), StartForm(), submit() (+31 more)

### Community 28 - "signature.ts"
Cohesion: 0.12
Nodes (20): refreshSignatureAction(), setSignatureEnabledAction(), refresh(), toggle(), NO_RETRY, isUuid(), signatureResultCopy(), Env (+12 more)

### Community 29 - "upload.ts"
Cohesion: 0.18
Nodes (21): LimitCode, isPendingPath(), newPendingPath(), assertLimits(), attachedSizes(), AttachmentError, AttachmentErrorCode, byBlob() (+13 more)

### Community 31 - "Vigor Outreach: production runbook"
Cohesion: 0.07
Nodes (27): 0. Rules that must never be broken, 10. Rotating the Google service-account key (every 90 days, or at once if leaked), 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation), 12. Quick reference, 1. Go-live checklist (do in order), 2. Environment summary, 3. Checking that the 5-second tick really works, 4. DATABASE_URL: which connection to use and why it is safe (+19 more)

### Community 32 - "new/page.tsx"
Cohesion: 0.12
Nodes (25): LATER_DEFAULTS, metadata, NewCampaignPage(), STEP_TITLE, stepperSteps(), STEP_LABEL, WIZARD_STEPS, WizardStep (+17 more)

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

### Community 37 - "package.json"
Cohesion: 0.11
Nodes (17): clsx@^2.1.1, disposable-email-domains@^1.0.62, parse5@^7.3.0, @radix-ui/react-select@^2.4.2, @radix-ui/react-tabs@^1.2.2, zod@^4.6.7, engines, node (+9 more)

### Community 38 - "sniff.test.ts"
Cohesion: 0.10
Nodes (17): AttachmentMime, createSniffer(), note(), scan(), JPEG, PDF, PNG, sniffBuffer() (+9 more)

### Community 39 - "flagLinks"
Cohesion: 0.25
Nodes (11): flagLinks(), hostOf(), mailtoAddress(), normUrl(), telValue(), textOf(), toText(), brk() (+3 more)

### Community 40 - "css-color.ts"
Cohesion: 0.20
Nodes (14): alpha(), args(), channel(), clamp(), contrast(), hslToRgb(), f(), k() (+6 more)

### Community 41 - "types.ts"
Cohesion: 0.12
Nodes (27): addSuppressionAction(), Fail, fail(), FORBIDDEN, removeSuppressionAction(), uploadSuppressionsAction(), submit(), remove() (+19 more)

### Community 42 - "campaign.spec.ts"
Cohesion: 0.10
Nodes (14): CAMPAIGN_NAMES, DESKTOP, devUserId(), LINT_TEMPLATE, MOBILE, OUT, pool, Row (+6 more)

### Community 43 - "mailboxes.ts"
Cohesion: 0.08
Nodes (33): addMailboxAction(), AddMailboxResult, changeAuthModeAction(), FORBIDDEN, submit(), run(), addMailbox(), AddMailboxInput (+25 more)

### Community 44 - "db.ts"
Cohesion: 0.11
Nodes (18): pg, ContactListRow, CONTACTS_PAGE_SIZE, D, MIGRATION, ENV, assertTestDatabaseUrl(), CampaignWithMessage (+10 more)

### Community 45 - "oauth-callback.int.test.ts"
Cohesion: 0.16
Nodes (17): googleapis, revokeToken(), DisconnectDeps, disconnectMailbox(), Env, saveConnection(), decryptToken(), encryptToken() (+9 more)

### Community 46 - "schedule.int.test.ts"
Cohesion: 0.18
Nodes (13): Task 11: Templates & campaign builder UI, assertId(), cancelCampaign(), pauseCampaign(), resumeCampaign(), UnresolvedPlaceholders, ALL_DAYS, draft() (+5 more)

### Community 47 - "PRD — Vigor Outreach (internal cold-email tool)"
Cohesion: 0.08
Nodes (24): 1. Problem statement, 2. Goals, 3. Non-goals (v1), 4. Personas & user stories, 5. Requirements, 6. Success metrics, 7. Open questions, 8. Timeline & phasing (+16 more)

### Community 48 - "admin.spec.ts"
Cohesion: 0.14
Nodes (7): CSV_DOMAINS, DESKTOP, MOBILE, OUT, pool, SUPPRESSIONS, THEMES

### Community 49 - "import.test.ts"
Cohesion: 0.18
Nodes (9): Task 6: Contacts import flow + suppression check (UI + server action), DISPOSABLE, ROLE_LOCAL_PARTS, ROLE_SET, RowClass, INVISIBLE, suggestMapping(), HEADERS (+1 more)

### Community 50 - "oauth-callback.int.test.ts"
Cohesion: 0.17
Nodes (12): COOKIE_MAX_AGE_S, encodeCookie(), loadAuths(), cookieFor(), deps(), ENV, loadAuthsViaService(), NOW (+4 more)

### Community 51 - "inventory.tsx"
Cohesion: 0.09
Nodes (33): CampaignPage(), metadata, STATUS_ORDER, CAMPAIGN_STATUSES, MAILBOXES, MESSAGE_STATUSES, Row(), ROWS (+25 more)

### Community 52 - "attachments-section.tsx"
Cohesion: 0.21
Nodes (19): attachmentFailure(), createAttachmentUploadAction(), finalizeAttachmentAction(), removeAttachmentAction(), AttachmentsSection(), onFile(), remove(), putFile() (+11 more)

### Community 53 - "convert"
Cohesion: 0.50
Nodes (4): cleanHref(), convert(), isElement(), isText()

### Community 54 - "pool-config.ts"
Cohesion: 0.29
Nodes (6): buildPoolConfig(), Env, LOCAL_HOSTS, SSL_PARAMS, getPool(), inTransaction()

### Community 55 - "import/actions.ts"
Cohesion: 0.17
Nodes (11): nextConfig, GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY, INVALID_LABEL, SUPPRESSED_LABEL, MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES, ImportErrorCode (+3 more)

### Community 56 - "cleanImage"
Cohesion: 0.25
Nodes (8): cleanImage(), cleanImageSrc(), cleanImageStyle(), collapse(), declarations(), googleImage(), imageCssSize(), imagePx()

### Community 57 - "signature-policy.ts"
Cohesion: 0.08
Nodes (29): boxOffset(), boxValues(), CleanOptions, cleanStyle(), CNode, Ctx, DROP_WITH_CONTENT, FONT_SIZE_KEYWORDS (+21 more)

### Community 58 - "my-gmail.ts"
Cohesion: 0.20
Nodes (13): SignatureSectionProps, MyGmailSignature, myOauthMailboxes(), READONLY_SCOPE, CleanSignature, cleanSignature(), FlaggedLink, mailboxDomain() (+5 more)

### Community 59 - "Button"
Cohesion: 0.10
Nodes (49): lucide-react, next, react, RemoveSuppressionButton(), AddContactsForm(), AddContactsPage(), metadata, CampaignControls() (+41 more)

### Community 60 - "add-contacts.int.test.ts"
Cohesion: 0.38
Nodes (4): ALL_DAYS, campaign(), q(), rows()

### Community 61 - "oauth.ts"
Cohesion: 0.11
Nodes (24): RFC-7636, GmailConfigError, CallbackParams, completeConnect(), ConnectCookie, ConnectDeps, ConnectError, decodeCookie() (+16 more)

### Community 62 - "recent.ts"
Cohesion: 0.21
Nodes (9): RECENT_CONTACT_DAYS, RECENT_KINDS, RECENT_LOOKUP_BATCH, RECENT_MESSAGES_PER_CONTACT, RecentContact, RecentKind, RecentMessage, RecentRow (+1 more)

### Community 63 - "templates/actions.ts"
Cohesion: 0.16
Nodes (16): AttachmentActionResult, SaveTemplateResult, TemplateAttachment, duplicateTemplate(), liveCampaignCount(), saveTemplate(), TemplateLocked, TemplateNotFound (+8 more)

### Community 64 - "schedule.ts"
Cohesion: 0.17
Nodes (23): 3. Data model (Postgres), addContactsToCampaign(), AddRefusalReason, ackCovers(), Candidate, classifyCandidates(), LATEST_UNKNOWN_AT_SQL(), Refusal (+15 more)

### Community 65 - "Phase 2 backlog (deferred from Phase 1 reviews)"
Cohesion: 0.29
Nodes (6): From Task 10 re-review (signature), From Task 8 review (Draft mode for OAuth), From the final whole-branch review, Per-task deferred minors, Phase 2 backlog (deferred from Phase 1 reviews), Task 12 review follow-ups (2026-12-12, minor)

### Community 66 - "unsubscribe.spec.ts"
Cohesion: 0.10
Nodes (9): pool, pool, OUT, THEMES, token, RFC-8058, VIEWPORTS, @playwright/test@^1.65.2 (+1 more)

### Community 68 - "suppression-tools.tsx"
Cohesion: 0.16
Nodes (29): class-variance-authority, AddMailboxDialog(), AUTH_OPTIONS, ChangeAuthModeButton(), STATUS_OPTIONS, TestMailboxButton(), AddSuppressionDialog(), KIND_OPTIONS (+21 more)

### Community 69 - "result-copy.ts"
Cohesion: 0.47
Nodes (4): GmailNotice, gmailNotice(), GmailNoticeTone, VOCAB

### Community 70 - "auditWith"
Cohesion: 0.15
Nodes (18): Rulings, Task 4: Engine + tick route + Test connection, testMailboxAction(), run(), readable(), testMailbox(), audit(), auditWith() (+10 more)

### Community 73 - "tick.int.test.ts"
Cohesion: 0.07
Nodes (27): dynamic, json(), maxDuration, POST(), runtime, assertTickConfig(), ATTACHMENT_MIN_REMAINING_MS, DEFAULT_DEADLINE_MS (+19 more)

### Community 74 - "token.ts"
Cohesion: 0.11
Nodes (26): RFC-9110, ConfirmPage(), DonePage(), metadata, Ctx, GET(), POST(), redirect() (+18 more)

### Community 75 - "preview.ts"
Cohesion: 0.23
Nodes (10): classifyRow(), normalizeEmail(), buildImportPreview(), clean(), ContactRow, NewRow, PreviewOptions, RecentBadge (+2 more)

### Community 76 - "vitest"
Cohesion: 0.11
Nodes (11): OUT, THEMES, VIEWPORTS, vitest, blob(), q(), sha(), files() (+3 more)

### Community 78 - "cache.ts"
Cohesion: 0.13
Nodes (10): AttachmentCache, AttachmentIntegrityError, BlobSource, CACHE_DIR, CACHE_MAX_BYTES, createAttachmentCache(), download(), evict() (+2 more)

### Community 79 - "client.test.ts"
Cohesion: 0.10
Nodes (13): dryRunSender(), allowed, draftsCreate, gmailFactory, JWT, KEY, KEY_B64, NO_RETRY (+5 more)

### Community 80 - "template-form.tsx"
Cohesion: 0.19
Nodes (15): duplicateTemplateAction(), saveTemplateAction(), Draft, htmlToText(), kb(), TemplateForm(), duplicate(), onFile() (+7 more)

### Community 81 - "sidebar.tsx"
Cohesion: 0.18
Nodes (15): ADMIN, initials(), isActive(), Logo(), LOGO_SIZE, MAIN, NavItem, NavLink() (+7 more)

### Community 82 - "assertPath"
Cohesion: 0.27
Nodes (6): assertPath(), localStore(), file(), StoreError, supabaseStore(), bucket()

### Community 84 - "Review Focus"
Cohesion: 0.14
Nodes (13): 6. Security, Go-live-for-testing sequence (after Tasks 1–7 merged to `main`), Manual-only verification, Review Focus, Risks, Task 1: Migration 0008 — auth mode, OAuth status, private token table, Task 2: Token crypto, Task 3: OAuth sender + error classification in `client.ts` (+5 more)

### Community 85 - "template/queries.ts"
Cohesion: 0.23
Nodes (12): metadata, TemplatePage(), Template, getTemplate(), mailboxSignature(), PreviewContact, previewContacts(), previewSignature() (+4 more)

### Community 86 - "mx.ts"
Cohesion: 0.23
Nodes (10): RFC-5321, Task 5: Import — parse, normalise, classify, checkMx(), check(), worker(), defaultAddrResolver(), isNoRecords(), Resolver (+2 more)

### Community 87 - "attachments.spec.ts"
Cohesion: 0.18
Nodes (11): CAMPAIGN_NAMES, cleanup(), CONTACTS, LOCKED_PDF, OUT, PDF, pool, seed() (+3 more)

### Community 88 - "import.spec.ts"
Cohesion: 0.18
Nodes (9): FIXTURE, OUT, pool, SAVED_EMAILS, SEEDED_CONTACTS, settle(), THEMES, toMapping() (+1 more)

### Community 89 - "AuthUser"
Cohesion: 0.33
Nodes (8): AppLayout(), AppShell(), AppShellProps, Quota, SidebarProps, AuthUser, UserRole, repQuota()

### Community 90 - "commit.ts"
Cohesion: 0.25
Nodes (7): ADD_CONTACTS_MAX, CampaignAccessError, commitImport(), CommitResult, ImportCounts, Row, draftCampaign()

### Community 91 - "htmlPolicyViolations"
Cohesion: 0.27
Nodes (8): ALLOWED_TAGS, HtmlPolicyViolation, htmlPolicyViolations(), add(), tag(), normaliseHref(), codes(), matches()

### Community 92 - "attachments.int.test.ts"
Cohesion: 0.39
Nodes (5): attach(), blob(), q(), sha(), useInLiveCampaign()

### Community 93 - "highlight.ts"
Cohesion: 0.40
Nodes (3): highlightSegments(), SCAN, Segment

### Community 96 - "toHtml"
Cohesion: 0.67
Nodes (3): escAttr(), escText(), toHtml()

## Knowledge Gaps
- **13 isolated node(s):** `RFC-822`, `RFC-822`, `RFC-5322`, `RFC-822`, `RFC-822` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 709 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `pacing.ts`, `email-preview.tsx`, `devDependencies`, `require.ts`, `resolveUser`, `client.ts`, `render.ts`, `contrast.test.ts`, `preview.int.test.ts`, `signature.ts`, `upload.ts`, `draft.ts`, `make-fixtures.ts`, `package.json`, `sniff.test.ts`, `types.ts`, `db.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `import.test.ts`, `oauth-callback.int.test.ts`, `attachments-section.tsx`, `pool-config.ts`, `import/actions.ts`, `my-gmail.ts`, `Button`, `add-contacts.int.test.ts`, `oauth.ts`, `recent.ts`, `templates/actions.ts`, `suppression-tools.tsx`, `result-copy.ts`, `auditWith`, `tick.int.test.ts`, `token.ts`, `preview.ts`, `cache.ts`, `client.test.ts`, `mx.ts`, `commit.ts`, `htmlPolicyViolations`, `attachments.int.test.ts`, `highlight.ts`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `withService()` (e.g. with `3. Data model (Postgres)` and `Global Constraints`) actually correct?**
  _`withService()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-822`, `RFC-822`, `RFC-5322` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `pacing.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06721311475409836 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Button` to `pacing.ts`, `campaigns/actions.ts`, `dependencies`, `app/layout.tsx`, `inventory.tsx`, `require.ts`, `resolveUser`, `cn`, `signature.ts`, `new/page.tsx`, `import/actions.ts`, `package.json`, `types.ts`, `mailboxes.ts`, `inventory.tsx`, `attachments-section.tsx`, `import/actions.ts`, `templates/actions.ts`, `suppression-tools.tsx`, `token.ts`, `template-form.tsx`, `sidebar.tsx`, `u/layout.tsx`, `template/queries.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `email-preview.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1048780487804878 - nodes in this community are weakly interconnected._
- **Why does `pg` connect `db.ts` to `dependencies`, `tick.ts`, `signature.ts`, `upload.ts`, `draft.ts`, `package.json`, `types.ts`, `campaign.spec.ts`, `oauth-callback.int.test.ts`, `schedule.int.test.ts`, `admin.spec.ts`, `oauth-callback.int.test.ts`, `pool-config.ts`, `add-contacts.int.test.ts`, `templates/actions.ts`, `schedule.ts`, `unsubscribe.spec.ts`, `auditWith`, `tick.int.test.ts`, `token.ts`, `vitest`, `attachments.spec.ts`, `import.spec.ts`, `attachments.int.test.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._