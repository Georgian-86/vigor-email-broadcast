# Phase 2 backlog (deferred from Phase 1 reviews)

Minor findings that Phase 1 reviewers raised and deliberately deferred. Items fixed later in Phase 1 are struck out with a note. Copied from the Phase 1 build ledger on 2026-12-06.

## From the final whole-branch review
- Send-window starvation: one mailbox's narrow window can delay others (review Minor 4).
- Missing tests for at-most-once edge cases (review Minor 5).
- ~~Revoke Data API grants on future tables by default (`alter default privileges`) (review Minor 7).~~ Done in 0009 (tables, sequences and functions).
- A message that throws while being prepared rolls back and is retried on every tick; it should be marked failed after N attempts.
- Import files over 3 MB: upload to Supabase Storage instead of the server-action body.

## Per-task deferred minors
- Task 1: minor (deferred): supabase/config.toml is a minimal hand-written stub (CLI blocked) — regenerate with `supabase init` when network allows.
- ~~Task 1: playwright testDir e2e/ empty until Task 11.~~ (done)
- Task 1: minor (deferred): vitest.int.config duplicates alias boilerplate.
- Task 2: minor (deferred): withTransaction should release(err) on rollback failure (server.ts).
- Task 2: minor (deferred): SECURITY DEFINER fns use search_path=public; Supabase guidance is '' + qualified names.
- Task 2: minor (deferred): claim_next_message returns all-null row when empty (callers must check id).
- ~~Task 2: minor (deferred, SECURITY): campaign_steps.template_id may reference another rep's template — add exists() check in policy with_check.~~ (fixed by R28 in 0006)
- Task 2: minor (deferred): reps can insert arbitrary events for themselves; restrict before metrics read events.
- Task 2: minor (deferred): lower(btrim()) check trims spaces only; send_days may be empty; timezone unvalidated.
- Task 2: minor (deferred): missing RLS deny tests for rep writes to suppressions/mailboxes; concurrency test weak (lock-holding test better).
- Task 2: minor (deferred): Vite CJS warning in int test output.
- Task 2: minor (deferred): getPool singleton has no guard if created before resetDb in tests.
- Task 3: minor (deferred): middleware image-extension exclusion broad; route handlers must call requireUser.
- Task 3: minor (deferred): unauthenticated /api/* gets 307 not 401.
- Task 3: minor (deferred): login button drops signInWithOAuth error.
- Task 3: minor (deferred): prod guard not in instrumentation.ts register().
- Task 3: minor (deferred): no automated tests for callback/middleware.
- Task 3: minor (deferred): endsWith('@domain') accepts multi-@ malformed emails; no direct lookalike-domain tests; auth.users row of rejected user remains.
- Task 4: minor (deferred): spintax expander O(n²) on many unbalanced `{` (100KB ≈ 17s) → carry to Task 11: cap template body at 20 KB server-side.
- Task 4: minor (deferred): lone stray `}` not reported in invalid; SPAM_PHRASES bare includes (word boundaries); empty fallback `{{x|}}` silent.
- Task 5: minor (deferred, final review should consider fixing): duplicate header names drop later column data silently; header row that is actually data (email in header) not detected; Papa errors ignored; untested cellToString variants/corrupt xlsx/leading-blank CSV; EMAIL_RE leading/consecutive dots, punycode TLD; null MX; Buffer cast; only first worksheet read.
- ~~Task 5: minor (deferred, fix in final wave): assertSafeZip `?? 0` fails open if JSZip internal size field missing → should reject; forged declared sizes not verified.~~ (fixed in final fix wave, I3)
- Task 5.5: minor (deferred): light brand tile shifts nav ~11px; logo not aligned to nav icon column; quota badge baselines; dropzone uneven heights; dark danger button loud; disabled vs empty input; user email truncation; no quota in rail; apostrophe/copy nits (login, QuotaCard hint, Overview description); inventory Mode select reuses mailbox options; tokens.test misses `-(…)`/`[&` arbitrary syntax; cn/twMerge doesn't know text-display/shadow names (use extendTailwindMerge); dropzone dragleave flicker; root cookies() makes all routes dynamic (comment); no screenshot of focused primary button; 14px badge icon deviation undocumented.
- Task 5.5: minor (deferred): Button asChild+disabled still runs the child's own onClick (Slot composes); duplicate hidden home link in aside.
- Task 6: minor (deferred): M1 document rep-creates-contacts-via-service-role in arch §3/§6; M2 IMPORT_SKIP_MX into env schema + throw in prod; M3 global 8MB serverActions body limit (consider route handler/Storage upload); M4 tokens.test should scope to className strings so `\x2d` hack can go; M6 replied/contacted-without-date classified new — confirm rule; M8 show target campaign name; M9 mono on email cells in mapping sample; M10 admins can link to others' drafts; M11 test gaps (unsubscribed/bounced status → suppressed; actions validation unit tests); M12 e2e cleanup deletes all recent contacts.imported events.
- Task 6: minor (deferred): scheduled-before-commit test doesn't prove the for-share lock under concurrency; suppressionCandidates assumes normalized input (add lowercase/trailing-dot guard); public-suffix suppression over-matches (admin-only); confirm MX budget 5s vs preview 10s may flip no_mx→new.
- Task 7: minor (deferred): M3 validate decoded SA key fields + fixed parse-error message (V8 echoes input); M4 allowlist set not normalized (fails closed); M5 from.email single-address/equals mailbox; ~~M6 attachment filename CRLF throw + contentType regex~~ (Phase 2: buildMime rejects bad filenames and types outside the allowlist); M7 List-Unsubscribe URL non-ASCII/998-octet; M8 html footer before </body>; M9 `import "server-only"` in client.ts; M10 test gaps (QP decoder ASCII-only, CRLF in unsubscribeUrl test).
- Task 7: minor (deferred): `"a@x.com b@y.com"` parses as a@x.com (name=b@y.com) — optionally throw on name without `<`; malformed PEM surfaces at JWT sign inside try → GmailSendError(no status) though nothing sent (fails closed; Task 10 aware).
- Task 8: minor (deferred): M1 MAC accepts non-canonical base64url (require canonical/regex); ~~M2 bounced contact overwritten to unsubscribed~~ (Phase 2: status precedence S7, unsubscribed > bounced); M3 no audit when suppression pre-existed or no contact; M5 Referrer-Policy no-referrer + X-Robots-Tag noindex on /u/*; M6 done page renders for any token / overpromises vs in-flight `sending`; M7 mixed apostrophes; M8 arch doc §5 token format stale (update to v1.<payload>.<mac>).
- Task 8: minor (deferred): optional Content-Length cap (e.g. 4KB) before formData() on /u POST.
- Task 9: minor (deferred): zoned getters host-TZ DST edge (use formatInTimeZone/Intl parts); window-start inside DST gap/overlap untested; NaN/negative max_daily untested (fails closed); nextGapSeconds fractional degenerate branch; weak process.env default test.
- Task 10: minor (deferred): M1 pause campaign on per-campaign config error; ~~M2 per-mailbox exception stalls engine~~ (fixed in final fix wave); M3 dailyLimitExceeded → next_send_at next UTC midnight; M4 log when guarded success update rowCount=0; M6 explicit Gmail timeout ~25s; M10 tests: two-mailbox domain-cap concurrency, sent-after-unknown, T2 failure; M11 bearer regex /i; verify cron SQL on real Supabase (T13); pooler + advisory lock behaviour (T13).
- Task 10: minor (deferred): cooldown counts dry-run sent/drafted rows (non-prod only; record dry_run on message); R24 prod detection relies on VERCEL_ENV; route status on aborted:config (monitoring); no href scheme validation for vars in templates.
- Task 10: ⚠️ carry to Task 11/12: UI must warn that Gmail drafts of later-unsubscribed contacts remain in rep mailbox. ~~UI must not create attachments rows (R23)~~ (attachments shipped in Phase 2).
- Task 11: minor (deferred): setCampaignContacts doesn't enforce eligibility server-side (tick re-checks); preview seed comment wrong; sticky footer hides content in full-page screenshots; e2e runs as admin only; cancel-vs-claim race (at-most-once holds); no completed transition; QuotaCard empty; 12h vs 24h time display.
- Deferred minors (Task 11 re-review) for final fix wave: end-tag attributes not rejected (html-policy onEndTag); duplicate attributes pass (parse5 keeps first); CDATA mislabelled as conditional comment; liveCampaignCount under RLS can undercount legacy cross-owner rows; R28 lock is app-level only (tick re-check backstops); review step shows "0" cap on invalid window (use "—"); styled legacy templates now fail at tick (heads-up in runbook); parse5 in client bundle (accepted).
- Task 12 review: CHANGES REQUESTED. Important: #1 suppression email normalisation (ZWSP etc.) inconsistent with normalizeEmail; #2 testMailbox allowlist bypasses ALLOWED_DOMAIN; #3 bulk upload row-by-row inserts. Fix round 1 dispatched (resume implementer) incl. minors 4,6,8. Deferred minors: test-send throttle (5), removal reason required for unsubscribe/complaint rows (7, PRD R4), active/backdated onboarding confirm (9), action-level 403 test (10); ⚠️ real signOut cookie clearing + live Gmail test -> Task 13 manual checks.
- ~~OAuth Gmail: a non-auth 4xx from Gmail currently aborts the whole tick; consider mailbox-scoped handling.~~ Phase 2 P1: an OAuth mailbox's 401/403 parks that mailbox; the tick continues.
- OAuth Gmail: admin action to change a mailbox's auth mode. Only Add mailbox sets `auth_mode` today; changing it means disconnect, then delete and re-add the mailbox or a manual SQL update (runbook section 11).

## From Task 8 review (Draft mode for OAuth)
- Docs: a mailbox connected before gmail.compose keeps sending only until its first draft-mode message parks it as needs_reconnect; after that all its sending waits for Reconnect. Fix wording in runbook §11 and the plan amendment.
- Overview card: show a specific line for `oauth_error = 'insufficient_scope'` ("Reconnect and tick both permissions").
- tests/gmail/oauth-callback.int.test.ts scope_missing cases: also assert no row in private.mailbox_oauth_tokens.

## From Phase 2 (sync and attachments)
- Follow-up steps (`step_no > 0`) are still failed closed in the tick; enqueue them now that reply/bounce sync exists.
- Orphaned uploads: an upload requested but never confirmed leaves an object with no row. Add a daily cleanup (runbook §9 has the query) (attachments review M2).
- Admins can still write `breaker_reset_at`, `bounced_at`, `status` and sync columns directly through PostgREST under the admin write policies, bypassing the audited `setMailboxStatus`. Consider column-level revokes (sync review M8).
- Sync route test covers zero mailboxes only; add one that runs `readerFor` with the allowlist and a not-allowed mailbox through the route.
- A mailbox with more than 2 000 inbound messages within 3 hours stays `list_truncated` (and so `sync_stale`, not sending). Narrow pass (c) further (per-thread queries) if this ever happens in practice.
- Attachment sends outside production use the same Storage path; without `SUPABASE_SERVICE_ROLE_KEY` they fail `attachment_unavailable` after three attempts (dry run too).
- Two concurrent confirms of the same upload path: if one fails while the other is between download and commit, the cleanup can delete the object the other is about to record (the send then fails `attachment_unavailable`; nothing wrong is sent). Check `referenced` under the campaign lock (re-review minor 2).
- When even a 3-hour window holds more than 2 000 inbound messages the cursor stays put until the 7-day floor passes it; consider advancing with an audit event instead (re-review minor 1).
