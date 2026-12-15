# Vigor Outreach: production runbook

Who this is for: the person who takes Vigor Outreach live and keeps it running (the "operator"). You need access to: the Google Workspace Admin console, Google Cloud, your DNS provider, the Supabase project (SQL editor), and the Vercel project.

Reference: `docs/02-architecture.md` (section 7 is the checklist this runbook expands). Where this runbook says "SQL editor", use Supabase Dashboard -> SQL Editor (it runs as the `postgres` role, which is what you need).

## 0. Rules that must never be broken

- Production sends only when **both** are true: Vercel `VERCEL_ENV=production` (Vercel sets this itself) **and** `SENDING_ENABLED=true`.
- Everywhere else (local, Vercel Preview, any test project) `SENDING_ENABLED=false`. Even if `SENDING_ENABLED=true` is copied there by mistake, the app uses the dry-run sender outside `VERCEL_ENV=production` (nothing reaches Gmail).
- In production, if `SENDING_ENABLED` is not `true`, every tick stops before touching any message (`aborted: "config"`). That is the safe state.
- `AUTH_DEV_USER_EMAIL` and `AUTH_DEV_USER_ROLE` must **never** be set on Vercel, in any environment. Every request errors when `NODE_ENV=production` and `AUTH_DEV_USER_EMAIL` is set, and Vercel sets `NODE_ENV=production` on every deployment, previews included.
- Never add open or click tracking. Never raise caps in the database (the code caps: 100 per mailbox per day, 500 per domain per day, gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12), warm-up ramp 20/40/70/100 per week).
- Never auto-retry a message that may have reached Gmail. Section 9 explains how to handle `unknown` messages by hand.
- `UNSUBSCRIBE_SECRET` must never change after the first real email goes out. Every unsubscribe link already sitting in prospects' inboxes is signed with it; changing it breaks them all.

---

## 1. Go-live checklist (do in order)

### Step 1. Google Workspace and DNS (Workspace admin)

Replace `example.com` below with your real sending domain (the value you will use as `ALLOWED_DOMAIN`).

1. **Google Cloud project**: enable the Gmail API, create a service account, create a JSON key. Keep the file private. If key creation is refused, an organisation policy (`iam.disableServiceAccountKeyCreation`) is blocking it; ask the Cloud org admin to allow it for this project.
2. **Domain-wide delegation**: Admin console -> Security -> Access and data control -> API controls -> Manage domain-wide delegation -> Add new. Client ID = the service account's numeric "Unique ID" / OAuth client ID. Scopes, exactly these two and nothing else:
   ```
   https://www.googleapis.com/auth/gmail.compose,https://www.googleapis.com/auth/gmail.readonly
   ```
3. **DKIM**: Admin console -> Apps -> Google Workspace -> Gmail -> Authenticate email -> pick the domain -> Generate new record, key length **2048**. Publish the TXT record it shows (host `google._domainkey`) at your DNS provider, then click **Start authentication**.
4. **SPF**: one TXT record on the root domain. If one exists, merge into it (there must be only one SPF record):
   ```
   v=spf1 include:_spf.google.com ~all
   ```
5. **DMARC**: TXT record at `_dmarc.example.com`:
   ```
   v=DMARC1; p=none; rua=mailto:dmarc@example.com; adkim=s; aspf=s
   ```
   Make sure `dmarc@example.com` is a real mailbox or group. Move to `p=quarantine` only after 30 days of clean reports.
6. **Google Postmaster Tools**: add and verify the domain (a TXT record).
7. **OAuth consent screen** (the Google Cloud project used for Supabase sign-in): User type **Internal**.

Check (from any terminal; DNS can take up to an hour to appear):
```
dig +short TXT example.com
dig +short TXT google._domainkey.example.com
dig +short TXT _dmarc.example.com
```
Expected: the SPF line, a `v=DKIM1; k=rsa; p=...` record, the DMARC line. The Admin console DKIM page must say "Authenticating email".

If a check fails: SPF/DKIM/DMARC records not showing -> wrong host name or not yet propagated; DKIM page not "Authenticating" -> the TXT is wrong or you did not click Start authentication.

### Step 2. Supabase production project

1. Create the project (note the **project ref**, the short id in the URL).
2. Push the schema from a machine with the repo and the Supabase CLI:
   ```
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   ```
   Expected: migrations `0001_core` to `0009_mailbox_signature` are applied (`0007_hardening` adds the sign-up domain guard, the `app_settings` table and the profile-row requirement on every row-level-security policy; `0008_gmail_oauth` adds the `auth_mode` / `oauth_*` columns on `mailboxes` and the private `private.mailbox_oauth_tokens` table; `0009_mailbox_signature` adds the `signature_*` columns on `mailboxes`). Verify in the SQL editor:
   ```sql
   select version from supabase_migrations.schema_migrations order by version;
   ```
   Expect 9 rows.
   Then tell the database which Workspace domain may sign up (the same value as `ALLOWED_DOMAIN` on Vercel, lower case, no `@`):
   ```sql
   insert into app_settings (allowed_domain) values ('example.com');
   select allowed_domain from app_settings;
   ```
   Expect 1 row. **Until this row exists every sign-up is refused** (the database fails closed; Google sign-in shows a "Database error saving new user" error). To change it later: `update app_settings set allowed_domain = 'new-domain.com';`
3. **Vault secrets** for the cron job (section 3 explains the job). In the SQL editor. `app_base_url` has **no trailing slash**, and `cron_secret` is exactly the same value you will set as `CRON_SECRET` on Vercel (generate with `openssl rand -hex 32`):
   ```sql
   select vault.create_secret('https://outreach.example.com', 'app_base_url');
   select vault.create_secret('PASTE-THE-SAME-VALUE-AS-CRON_SECRET', 'cron_secret');
   ```
   To change one later: `select vault.update_secret(id, 'new value') from vault.secrets where name = 'cron_secret';`
   Check the names exist (this does not show the values):
   ```sql
   select name from vault.decrypted_secrets where name in ('app_base_url', 'cron_secret');
   ```
   Expect 2 rows.
4. **Google sign-in**: Dashboard -> Authentication -> Sign In / Providers -> Google -> enable, paste the OAuth client ID and secret (from the Internal Google OAuth client). In Google Cloud, that client's authorised redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`. Then Authentication -> URL Configuration: Site URL = your `APP_BASE_URL`; add redirect URL `https://outreach.example.com/auth/callback`.
5. Confirm the cron job exists:
   ```sql
   select jobid, jobname, schedule, active from cron.job where jobname = 'engine-tick';
   ```
   Expect 1 row, schedule `5 seconds` (migration 0010; gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12)), active `t`. Idle ticks return `{"idle":true}` after one cheap query. Migration 0010 also schedules an hourly `purge-cron-run-details` job (deletes `cron.job_run_details` rows older than 1 day; run logging stays on), so expect 2 rows if you drop the `jobname` filter (3 with 0011's daily `purge-message-bodies`, see section 9). A schedule of `* * * * *` means pg_cron is older than 1.5 and 0010 left the 0004 every-minute job: sending still works, but every gap is then at least 60 s. **If 0 rows**: the migration's guard skipped the job because `pg_cron`, `pg_net` or Vault was not available. Enable both extensions (Dashboard -> Database -> Extensions), then re-run the `do $guard$ ... $guard$;` block from `supabase/migrations/0004_cron.sql` and then the one from `0010_fast_gap.sql` in the SQL editor.
   **Note:** applying `0010_fast_gap.sql` resets every mailbox's `min_gap_s`/`max_gap_s` to 25/30, including any gap an admin had widened on purpose; re-apply custom gaps afterwards. It also makes `auth_mode` default to `oauth` for new rows.
6. **Close the Data API and other sign-up routes.** The app never uses Supabase's REST Data API (PostgREST); leaving it open lets anyone who can create a Supabase account query it.
   - Dashboard -> Project Settings -> Data API (API settings): remove `public` from **Exposed schemas** (or switch the Data API off entirely). Save.
   - Dashboard -> Authentication -> Sign In / Providers: **disable Email, Phone and Anonymous sign-ins**. Google must be the only enabled provider.
   - Verify from any terminal (`SUPABASE_URL` and the anon key are in Dashboard -> Project Settings -> API):
     ```
     curl -s -i "$SUPABASE_URL/rest/v1/contacts?select=*" -H "apikey: $ANON_KEY"
     ```
     Expected: **no rows**. An error status is correct (e.g. `404`/`406` with "The schema must be one of the following" or a disabled-API message, or `401`/`403` permission denied). If you see `200` with a JSON array, stop: the Data API still exposes `public`.
7. Database connection string (see section 4 for why): Dashboard -> Connect -> **Transaction pooler** (port **6543**). This is your `DATABASE_URL`.
   **TLS:** Dashboard -> Database -> Settings -> **SSL Configuration**: switch on **Enforce SSL on incoming connections**, and click **Download certificate**. The PEM file's whole contents become `DATABASE_CA_CERT` on Vercel (Step 3). Production refuses to start without it (the app verifies the database server's certificate).
8. Check the database role (see section 5): run the SQL there before going further.
9. **Attachments bucket and GC job (migration 0012).** Check the private bucket exists:
   ```sql
   select id, public from storage.buckets where id = 'attachments';
   ```
   Expect 1 row with `public = f`. If missing (the 0012 guard skipped it because the `storage` schema was absent), create it in Dashboard -> Storage -> New bucket, name `attachments`, **Public off**. Check the daily GC job and that `engine-tick` now has a 90 s timeout:
   ```sql
   select jobname, schedule, active from cron.job where jobname in ('attachments-gc', 'engine-tick');
   ```
   Expect `attachments-gc` at `41 4 * * *` and `engine-tick` at `5 seconds`. If `attachments-gc` is missing, enable the extensions and re-run the `do $guard$ ... $guard$;` block from `0012_attachments.sql`. The phase-1 `attachments` table is unused and stays empty.

### Step 3. Vercel project

1. Vercel -> Add New Project -> import this repo. Framework: Next.js. Production branch: `main`.
2. Environment variables. Set these for the **Production** environment:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (Dashboard -> Project Settings -> API) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon (public) key from the same page |
   | `SUPABASE_SERVICE_ROLE_KEY` | the service-role key (server-only; never expose it) |
   | `DATABASE_URL` | the transaction-pooler URL from Step 2.7 (any `sslmode` parameter in it is ignored; TLS is set by the app) |
   | `DATABASE_CA_CERT` | the full text of the Supabase CA certificate from Step 2.7, including the `-----BEGIN CERTIFICATE-----` lines (newlines may be pasted as `\n`). **Required in Production** |
   | `GOOGLE_SA_KEY_B64` | base64 of the whole service-account JSON, on one line: `base64 -w0 key.json` (Linux) or `base64 -i key.json \| tr -d '\n'` (macOS) |
   | `ALLOWED_DOMAIN` | bare domain, e.g. `example.com` (no `@`) |
   | `CRON_SECRET` | same value as the Vault `cron_secret` |
   | `UNSUBSCRIBE_SECRET` | `openssl rand -hex 32`; never change it later |
   | `APP_BASE_URL` | the production URL, **https**, no trailing slash |
   | `COMPANY_POSTAL_ADDRESS` | the postal address printed in every email footer |
   | `DOMAIN_DAILY_CAP` | `500` (this value can only lower the cap, never raise it above 500) |
   | `SENDING_ENABLED` | `false` for now (set to `true` in Step 5 only) |

3. For **Preview** (and Development) environments: use a separate Supabase project or branch, and `SENDING_ENABLED=false`. Do not copy the production service-account key or `CRON_SECRET` into previews.
4. Deploy. Open `APP_BASE_URL/login`; the Google button must show.
5. After the first deploy, add the production domain to the Supabase redirect URLs if you have not already (Step 2.4).

### Step 4. Verify the tick endpoint and cron

Set `APP` to your production URL and `SECRET` to the CRON_SECRET value.

1. No credentials must be refused:
   ```
   curl -i -X POST $APP/api/engine/tick
   ```
   Expected: `HTTP 401` with `{"error":"unauthorized"}`. (`500 {"error":"not_configured"}` means `CRON_SECRET` is not set on Vercel, or the deploy predates it: fix and redeploy.)
2. With the right secret, while `SENDING_ENABLED=false`:
   ```
   curl -i -X POST -H "Authorization: Bearer $SECRET" $APP/api/engine/tick
   ```
   Expected: `HTTP 200` and JSON containing `"aborted":"config"`. That is correct and safe: production refuses to run while sending is off. While `SENDING_ENABLED` is unset or `false` in production, Vercel logs an `engine.config_error` (`dry_run_in_production`) on every tick, idle or not (the config check runs before the idle check); this is expected until sending is switched on. A bad `ALLOWED_DOMAIN`, `APP_BASE_URL` not https, or a missing `COMPANY_POSTAL_ADDRESS` / `UNSUBSCRIBE_SECRET` also gives `200` with `"aborted":"config"`, and `engine.config_error` names the setting. (`500 tick_failed` -> look at Vercel runtime logs for `engine.tick_failed`; usually a bad `DATABASE_URL` or migration `0008`/`0009` not applied to this database: the code reads the new `mailboxes` columns.)
3. Wait 2-3 minutes, then check the scheduler. See section 3: **both** queries must look good.
4. **Attachment smoke test** (once after each deploy that touches attachments, and before any campaign uses attachments; needs sending on, so do it during Step 5 with your own address). Open a template, attach a small PDF (under 1 MB): the upload must show progress and the file must appear in the list. If the upload fails, check the browser console for a CORS or 4xx error from `<project-ref>.supabase.co/storage/v1/object/upload/sign/...` and the bucket check in Step 2.9. Then create a campaign with that template and **one contact: yourself**, Send now, and wait for it to show `sent`. In the received email check: the PDF opens, the filename is right, the unsubscribe link and the postal address are there, and Gmail "Show original" shows SPF/DKIM/DMARC `PASS`. Only then use attachments in a real campaign.

### Step 5. Pilot (one rep, five test inboxes)

Only do this when Steps 1-4 are fully green.

Note on order: the engine refuses to run in production while `SENDING_ENABLED` is not `true`, so the pilot itself needs sending on. Keep the blast radius tiny: at this point there must be exactly one mailbox registered (the pilot rep's) and no other campaigns.

1. The pilot rep signs in once (this creates their profile). Make yourself admin (section 7).
2. Admin -> Mailboxes -> **Add a Gmail account**: the pilot rep's address, person = the pilot rep, status **Building up** (`warming`). Warm-up caps: 20/day in week 1, then 40, 70, 100.
3. With `SENDING_ENABLED` still `false`, click **Test connection**. Expected: "Test passed" with "Test mode: the message was built and checked, but nothing was sent." (a dry run). This confirms the config but not Google.
4. Set `SENDING_ENABLED=true` on Vercel **Production**, redeploy. Click **Test connection** again. Expected: success, and an email "Vigor Outreach connection test" arrives in the owner's inbox. This is the live Gmail domain-wide-delegation check. If it fails, the error text says what to check:
   - "Google refused to let the app act as this mailbox (unauthorized_client / invalid_grant...)": delegation is missing/wrong (client ID or scopes in Step 1.2), the mailbox is not a real active user, or the delegation change has not propagated yet (can take up to a few minutes, occasionally longer).
   - "Gmail credentials are not configured correctly": `GOOGLE_SA_KEY_B64` is missing or not base64 of the JSON key.
   - "Gmail rejected the test message (HTTP ...)": the mailbox is not a real user.
   If Test connection fails, set `SENDING_ENABLED=false` again until fixed.
5. Import 5 test contacts: Contacts -> Import. Use: one Gmail address, one Outlook/Microsoft 365 address, the unique address from mail-tester.com, and two more internal inboxes you can read.
6. Create a template with a signature, then Campaigns -> New: that template, those contacts, mode **Send**, **Send now** (the default: starts at once, any hour) or **Schedule for later** with a sending window (default Mon-Fri 09:00-17:00 in the campaign time zone). Either way emails go one at a time; five emails take roughly 2-3 minutes: gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12).
7. Expected results (all must pass):
   - All five arrive in the **inbox**, not spam.
   - In Gmail: open a message -> three dots -> **Show original**: SPF `PASS`, DKIM `PASS`, DMARC `PASS`.
   - mail-tester.com score is **9/10 or better**.
   - The message has the plain-text part, the postal address, and the "unsubscribe" line, and the mail client shows an Unsubscribe option (List-Unsubscribe headers).
   - Click the unsubscribe link in one message and confirm. Then:
     ```sql
     select kind, value, reason from suppressions where value = 'that-test-address@example.net';
     ```
     Expect one row, reason `unsubscribe`.
   - The campaign page shows 5 sent, 0 failed, 0 unknown.
8. If anything fails, set `SENDING_ENABLED=false`, redeploy, and fix before continuing. Note the pilot contacts are now inside the 90-day contact cooldown; that is fine for test inboxes.
9. Pilot passed -> leave `SENDING_ENABLED=true`, then invite the other reps one by one. Each new mailbox starts as **Building up**.

Also complete section 6 (auth checks) and section 5 (role check) before real reps use the tool.

---

## 2. Environment summary

| Where | `SENDING_ENABLED` | Notes |
|---|---|---|
| Local, tests | `false` | `AUTH_DEV_USER_EMAIL` allowed only here |
| Vercel Preview | `false` | Separate Supabase project/branch; no production secrets |
| Vercel Production | `true` once Step 5 starts | Needs `VERCEL_ENV=production` (automatic) |

---

## 3. Checking that the 5-second tick really works

Supabase runs `engine-tick` every 5 seconds (migration 0010; every minute on pg_cron < 1.5) (pg_cron calls `net.http_post` on `APP_BASE_URL/api/engine/tick` with `Authorization: Bearer <cron_secret>`, both read from Vault at run time).

`cron.job_run_details` only tells you the request was **queued**. It does not tell you whether the app accepted it. Always check both:

```sql
-- 1. Was the request queued every 5 seconds?
select start_time, status, return_message
from cron.job_run_details
where jobid = (select jobid from cron.job where jobname = 'engine-tick')
order by start_time desc limit 5;

-- 2. What did the app answer? (pg_net keeps these for a few hours)
select created, status_code, timed_out, error_msg, left(content, 120) as body
from net._http_response
order by created desc limit 10;
```

Healthy: `status = succeeded` every 5 seconds, and each answer is `status_code = 200` with a body that is either `{"idle":true}` (nothing due) or the tick counts. A body containing `"aborted"` is never healthy: see the table.

| Symptom | Meaning | Fix |
|---|---|---|
| `status_code = 401` | Vault `cron_secret` differs from Vercel `CRON_SECRET` | Make them identical (`vault.update_secret`, or change Vercel and redeploy) |
| `status_code = 404/308` | Wrong `app_base_url` (typo, trailing slash, redirecting domain) | Fix the Vault secret |
| `error_msg` set / `timed_out` | URL unreachable, or a tick took over 60 s | Check the domain and Vercel status |
| `cron_run_details.status = failed` with a null-url message | A Vault secret is missing | Create `app_base_url` / `cron_secret` |
| Body contains `"aborted":"config"` with status 200 | Production but `SENDING_ENABLED` is not `true`, or config invalid | Expected while sending is off (Vercel logs `engine.config_error` with `dry_run_in_production` on every tick); otherwise `engine.config_error` names the setting to fix |
| Body contains `"aborted":"auth"` | Google refused delegation (see `events` type `engine.auth_error`) | Re-check Step 1.2, key, user suspended |

Any 200 response also lists counts (`sent`, `deferred`, `unknown`, `failed`, `skipped...`); it never contains addresses.

---

## 4. DATABASE_URL: which connection to use and why it is safe

Use the Supabase **transaction pooler** (port **6543**, user `postgres.<project-ref>`). A session-mode pooler (port 5432) or a direct connection also works. Direct connections to Supabase are IPv6 only, which Vercel does not use unless you buy the IPv4 add-on, so the transaction pooler is the practical choice.

Why the engine's lock is safe on the transaction pooler: the engine takes `pg_advisory_xact_lock(hashtext('domain_cap'))` (and a `select ... for update skip locked` row lock on the mailbox) **inside a single transaction** and releases it automatically on commit/rollback. A transaction pooler keeps you on the same database connection for the whole transaction, so the lock lives exactly as long as it should. What would be unsafe on a transaction pooler is a *session-level* lock (`pg_advisory_lock`) or session-level `set`: the engine uses neither. The user-role switch also uses transaction-scoped settings (`set local role`, `set_config(..., true)`), and the code uses no named prepared statements.

TLS: the app always uses TLS for a non-local database host. With `DATABASE_CA_CERT` set it verifies the server certificate; in Production it refuses to start without it (`DATABASE_CA_CERT is not set` in the logs). In Preview/Development without the certificate the connection is encrypted but the certificate is not checked.

If someone later changes the code to use session-level locks, `SET` without `local`, or named prepared statements, switch `DATABASE_URL` to session mode (port 5432 on the pooler host) first.

---

## 5. The database role must be able to become `authenticated`

The app runs signed-in users' queries with `set local role authenticated` so that row-level security applies. The role in `DATABASE_URL` (normally `postgres`) must be allowed to do that. Check in the SQL editor:

```sql
select pg_has_role('postgres', 'authenticated', 'member') as can_switch;
```
Expected: `t`. A definitive test that mirrors what the app does:
```sql
begin;
set local role authenticated;
select current_user;   -- expect: authenticated
rollback;
```
If it fails with `permission denied to set role "authenticated"`:
```sql
grant authenticated to postgres;
```
(use the actual user name from `DATABASE_URL` instead of `postgres`, without the `.<project-ref>` suffix). The sign of this problem in the app: every page after sign-in errors, and Vercel logs show a permission error on `set local role`.

---

## 6. Manual auth checks (use a real production login, no dev bypass)

Do these once before real reps use the tool, and after any change to auth or Supabase settings. `AUTH_DEV_USER_EMAIL` must not be set (it never is on Vercel).

**Reject path.** In a private/incognito window, open `APP_BASE_URL/login` and sign in with a Google account **outside** `ALLOWED_DOMAIN` (e.g. a personal Gmail).
- Expected: you never get into the app. Either Google blocks it up front (Internal consent screen), or you land on `/login?error=domain` showing "Use your Vigor Google account".
- Then browse to `APP_BASE_URL/`. Expected: redirected to `/login` (no session).
- In the SQL editor: `select email from profiles where email = 'that-outsider@gmail.com';` Expect 0 rows. Since migration `0007_hardening` the database refuses the sign-up itself, so Dashboard -> Authentication -> Users should show no row for that account either (if one exists from before 0007, delete it).

**Allowed account and sign-out.** Sign in with a team account on the allowed domain. Expect to land on the dashboard. Click **Sign out** (icon at the bottom of the sidebar). Expected: back at `/login`; opening `APP_BASE_URL/campaigns` redirects to `/login`; in browser dev tools -> Application -> Cookies the `sb-...-auth-token` cookies are gone.

---

## 7. Making the first admin, adding people and mailboxes

1. The person signs in once. This creates their profile as `rep`.
2. In the SQL editor (reps cannot change their own role):
   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```
   Expected: `UPDATE 1`. Reload the app; the Admin section (Mailboxes, Do-not-email list) appears.
3. Admin -> Mailboxes -> **Add a Gmail account**. The Person list only shows people who have signed in at least once. Status: **Building up** (default for new reps). **Ready** (`active`) skips the ramp: use it only for mailboxes that already send regularly.

Mailbox status meanings (column `mailboxes.status`): `warming` = daily cap follows the ramp 20/40/70/100 by week since `warmup_started_on` (never above `max_daily`); `active` = cap is `max_daily` (never above 100); `paused` = the engine skips the mailbox entirely, its queued messages simply wait.

---

## 8. Stopping sending in an emergency

Pick the lightest tool that does the job. All take effect within about a minute, except the env-var change, which needs a redeploy.

1. **Pause one campaign**: Campaigns -> the campaign -> Pause (UI).
2. **Pause one or all mailboxes** (engine skips them at the next tick; queued messages stay queued and nothing is lost):
   ```sql
   -- all mailboxes
   update mailboxes set status = 'paused', paused_reason = 'manual pause';
   -- one mailbox
   update mailboxes set status = 'paused', paused_reason = 'manual pause' where email = 'rep@example.com';
   ```
   A message already being handed to Gmail in the current tick still completes. To resume: `update mailboxes set status = 'warming', paused_reason = null where email = '...';` Restore each mailbox to the status it had before the pause: `'active'` for one that was `active`, `'warming'` for one that was `warming` (note which is which before you pause; this does not reset `warmup_started_on`). Note the ramp keeps counting from the original `warmup_started_on`.
3. **Stop the scheduler** (the app keeps working, nothing sends):
   ```sql
   select cron.alter_job((select jobid from cron.job where jobname = 'engine-tick'), active := false);
   -- resume
   select cron.alter_job((select jobid from cron.job where jobname = 'engine-tick'), active := true);
   ```
4. **Hard stop in the app**: set `SENDING_ENABLED=false` on Vercel **Production** and **redeploy**. Production ticks then abort before claiming anything (`aborted: "config"`), so nothing goes out. Set it back to `true` and redeploy to resume.
5. **Suspected key leak**: do 4 first, then rotate the service-account key (section 10).

---

## 9. Operations

### Daily glance (2 minutes)
```sql
select status, count(*) from messages
where created_at > now() - interval '2 days' group by status order by status;

select created_at, type, payload from events
where type in ('engine.auth_error','engine.config_error','engine.record_failed','mailbox.config_error','mailbox.engine_error','message.unknown')
  and created_at > now() - interval '2 days'
order by created_at desc limit 20;
```
Anything under `unknown`, `failed`, or those event types needs attention. `mailbox.engine_error` means one mailbox's turn hit an unexpected error (payload: `stage` and error name only); the tick carried on with the other mailboxes. If it repeats on every tick for the same mailbox, pause that mailbox and check Vercel logs for `engine.mailbox_error`. The campaign page also flags failed/unknown messages.

### `unknown` messages: never auto-retried
A message becomes `unknown` when the engine cannot be sure whether Gmail accepted it (crash, timeout, a 5xx, a failed record step; or a message stuck in `sending` for over 10 minutes). Sending it again could email the same prospect twice, so the engine never retries it. It still counts toward the daily caps. You decide by hand:

1. List them:
   ```sql
   select m.id, mb.email as mailbox, c.email as contact, m.subject, m.claimed_at,
          m.error, m.rfc822_message_id, cm.mode
   from messages m
   join mailboxes mb on mb.id = m.mailbox_id
   join campaign_contacts cc on cc.id = m.campaign_contact_id
   join contacts c on c.id = cc.contact_id
   join campaigns cm on cm.id = cc.campaign_id
   where m.status = 'unknown'
   order by m.claimed_at;
   ```
2. Ask the rep (or open the mailbox as the Workspace admin) and look in the rep's **Sent** folder (for a campaign in `draft` mode: **Drafts**). Search for the recipient, or paste the stored id without angle brackets: `rfc822msgid:<value of rfc822_message_id without the < >>`.
3. **It is there** -> mark it sent (use the real time shown in Gmail). For a draft-mode campaign (`mode` = `draft`) the message is in Drafts: use status `'drafted'` instead of `'sent'` in the first statement below (`status = 'drafted'`); the second statement is the same.
   ```sql
   update messages set status = 'sent', sent_at = '2026-01-15 14:03:00+00', error = null
   where id = '<message id>' and status = 'unknown';

   update contacts set
     status = case when status = 'new' then 'contacted' else status end,
     last_contacted_at = '2026-01-15 14:03:00+00',
     last_contacted_by = (select owner_id from campaigns where id =
        (select campaign_id from campaign_contacts where id =
           (select campaign_contact_id from messages where id = '<message id>')))
   where id = (select contact_id from campaign_contacts where id =
           (select campaign_contact_id from messages where id = '<message id>'));
   ```
4. **It is not there** -> mark it failed (do not put it back in the queue; if the person should still be contacted, add them to a new campaign later):
   ```sql
   update messages set status = 'failed', error = 'manual: not found in Sent'
   where id = '<message id>' and status = 'unknown';
   ```
5. If in doubt, choose `sent` (a missed email is cheaper than a duplicate).

Many `unknown` rows at once usually means Gmail or the network had an outage during a tick; check `events` and Vercel logs.

### Unsubscribes sent to the mailto: address (manual in Phase 1)
Every email carries both an https one-click link (handled automatically) and a `mailto:` unsubscribe address. Mail clients may use the mailto. Those requests arrive **in the rep's own inbox** (subject "unsubscribe"). Phase 1 does not read inboxes, so reps must act on them by hand, at least daily:
- Admin -> Do-not-email list -> **Add to the list** -> Email address, the address, Why **Manual** (the dialog has no Unsubscribe reason; if it offers a notes field, write "mailto unsubscribe"). Any rep can ask the admin to do this.
- Queued messages to that address are then cancelled at the moment the engine would send them (suppression is re-checked right before each send).
- Replies are also not detected in Phase 1. Reps must not manually contact people who asked not to be contacted; add them to the Do-not-email list too (Why: Manual or Existing client).

### Drafts of people who later unsubscribe
For campaigns in **draft** mode, the engine puts the email in the rep's Gmail **Drafts**. If that contact later unsubscribes (or is suppressed), the already-created draft stays in the drafts folder. The rep must delete it by hand (Gmail: search `in:drafts to:address`) and not send it.

### Templates with style or class attributes
The HTML part of a template is limited to simple formatting (paragraphs, bold, italics, lists, headings, tables, links). `style`, `class`, `id`, scripts, images and any attribute except `href` on links are rejected (rule R27, which also keeps tracking pixels out). The template editor refuses to save them. If a stored template somehow contains them (for example, edited directly in the database), the message fails at send time with error `template_policy` and is not retried. Find them:
```sql
select m.id, c.email as contact, m.error from messages m
join campaign_contacts cc on cc.id = m.campaign_contact_id
join contacts c on c.id = cc.contact_id
where m.status = 'failed' and m.error = 'template_policy';
```
Fix: the rep removes the offending markup in Templates (or uses plain text only), then creates a new campaign for those contacts.

### Recently contacted contacts and reusable campaigns (Task 13)
Nothing is held back for having been emailed before. Import review, the campaign wizard and **Add contacts** (campaign page) warn about anyone the team sent to, drafted in Gmail for, or may have delivered to (`unknown`) in the last 14 days, with a preview of what was sent. Reps add more contacts to an existing campaign instead of creating a new one; a contact already in it gets a new round. Refused when linked (add contacts, wizard, import into a campaign) and again when a draft is scheduled (refused rows become `skipped`): suppressed, role addresses, anyone with an email still queued or sending (the message names who and which campaign), and anyone whose last email is `unknown` unless the rep ticks "I understand this may already have been delivered" (recorded in `campaign_contacts.unknown_ack_at` for drafts and `messages.recent_contact_ack_at`). If two reps add the same person at the same moment, the tick sends one and cancels the other with reason `race_duplicate`; a message that would follow an unconfirmed (`unknown`) send without that acknowledgement is cancelled with reason `unknown_unacked`. Old rows may still show `cooldown` (the retired 90-day rule).

### Attachments (Task 14)
Files live in the private Storage bucket `attachments`: uploads land in `pending/<templateId>/<uuid>` and verified files in `blobs/<sha256>` (stored once, shared by every template that uses the same file). The tick keeps a 200 MB cache in `/tmp/vigor-att` on each Vercel instance and sends at most one message with attachments per tick. The `/api/engine/tick` route needs `maxDuration = 90`, which requires the Vercel **Pro** plan (Hobby caps functions at 60 s).

- **GC:** pg_cron `attachments-gc` (04:41 UTC daily) POSTs `/api/engine/gc` with the cron secret; it deletes `pending/` objects and unreferenced blobs older than 24 h. Check it ran:
  ```sql
  select status, start_time from cron.job_run_details
   where jobid = (select jobid from cron.job where jobname = 'attachments-gc') order by start_time desc limit 3;
  select status_code, content from net._http_response order by created desc limit 5;
  ```
  By hand: `curl -i -X POST -H "Authorization: Bearer $SECRET" $APP/api/engine/gc` returns counts only.
- **`attachment_unavailable`** (failed message, flagged on the campaign page): a file is missing from Storage or failed its SHA-256 check. That message was not sent (no Gmail call). Check the bucket and that `blobs/<sha256>` exists for the template's files; to fix, duplicate the template, upload the file again and use the copy.
- **`mailbox.attachments_unavailable`** in `events`: Storage did not answer in time, returned a 5xx, said the bucket does not exist, answered a bare 404 (wrong `NEXT_PUBLIC_SUPABASE_URL`), or a download came back shorter than the recorded size. The mailbox is parked for 5 minutes and nothing is sent or changed; it retries by itself. If it repeats, check Supabase Storage status, the bucket (Step 2.9) and the Vercel env values.
- **Locked files:** files of a template cannot change while a campaign using it is scheduled, running or paused (`template_locked`). Duplicate the template to change them.
- **Egress monitoring:** every message carries its files, so a 10 MB attachment to 100 contacts is about 1 GB of Gmail upload plus the cache fills. **Check Supabase egress + Vercel data transfer after the first attachment campaign** (Supabase Dashboard -> Usage -> Egress; Vercel -> Usage -> Data Transfer) and again weekly while attachment campaigns run.

### Stored email bodies (purge job)
`messages.body_text` keeps the plain-text part as sent, for the preview. The daily pg_cron job `purge-message-bodies` (03:17 UTC, migration 0011) clears bodies older than 30 days. Check it exists and ran:
```sql
select jobid, schedule, active from cron.job where jobname = 'purge-message-bodies';
select status, start_time from cron.job_run_details
 where jobid = (select jobid from cron.job where jobname = 'purge-message-bodies') order by start_time desc limit 3;
```
If missing (the 0011 guard skipped it because pg_cron/pg_net/Vault were unavailable), enable the extensions and re-run the `do $guard$ ... $guard$;` block from `0011_reusable_campaigns.sql`. To purge by hand: `select purge_message_bodies();` (returns the number of rows cleared).

---

## 10. Rotating the Google service-account key (every 90 days, or at once if leaked)

The key lives only in Vercel `GOOGLE_SA_KEY_B64`. Domain-wide delegation stays attached to the service account, not to a particular key, so you do not need to touch Workspace settings.

1. Google Cloud -> IAM -> Service Accounts -> your account -> Keys -> Add key -> JSON. Download.
2. Encode: `base64 -w0 key.json` (Linux) / `base64 -i key.json | tr -d '\n'` (macOS).
3. Vercel -> Production env var `GOOGLE_SA_KEY_B64` -> paste the new value -> redeploy.
4. Admin -> Mailboxes -> **Test connection** on one mailbox. Expect success.
5. Delete the old key in Google Cloud (Keys -> delete). Delete the downloaded JSON file and clear the clipboard/terminal history.

If the key leaked: do section 8 step 4 first (SENDING_ENABLED=false + redeploy), delete the old key in Google Cloud immediately, create a new one, and only then continue. If you believe the service account itself is compromised, also remove its entry in Admin console -> API controls -> Domain-wide delegation until the incident is reviewed.

Also rotate `CRON_SECRET` the same way if it ever leaks: change Vercel `CRON_SECRET` and the Vault secret (`vault.update_secret`) to the same new value, redeploy.

---

## 11. Connect my Gmail (per-user OAuth, interim until domain-wide delegation)

Use this while the Workspace admin has not granted domain-wide delegation (Step 1). Each rep connects their own mailbox with one click. The app asks Google for `gmail.send` (send) and `gmail.compose` (create drafts), both required, so campaigns can use **Send automatically** or **Create Gmail drafts**, plus `gmail.readonly`, which is optional and used only to import the rep's Gmail signature (and later for reply sync). Replies are not synced yet. Everything else, caps, warm-up, gaps, unsubscribe headers, is unchanged.

**Mailboxes connected before drafts were supported** have only `gmail.send`. They keep sending, but the first draft-mode message for such a mailbox sets it to **Needs reconnect** (error `insufficient_scope`) and waits in the queue; the owner clicks **Reconnect Gmail** once and ticks both permissions.

**Gmail signature.** On Overview -> My Gmail the owner clicks **Import signature** (it is also imported automatically at connect), checks the preview, and switches on **Add to my emails**. Its logo is kept (up to two images hosted by Google or on our own domain) along with its table layout and colours, so the email then goes out with an HTML version; other images are removed and styles limited; links whose text names a different site are flagged. Changed it in Gmail? Click **Refresh signature** (the app never re-reads it on its own). After the Task 12 deploy, each rep clicks **Refresh signature** once to re-import the logo: signatures imported before it were stored with images removed. Mailboxes connected before read access was requested see **Reconnect to import your signature**: one reconnect, ticking read access, and they keep sending meanwhile. In Draft mode the signature is already in the draft; don't add it again in Gmail. Turning it on adds its links to the template's link count shown in Checks.

**Per person, once**
1. An admin: Admin -> Mailboxes -> **Add a Gmail account**. Address, person, status **Building up**, connection method **Person connects their own Gmail**.
2. The owner: Overview -> **My Gmail** -> **Connect Gmail**. On Google's screen sign in with the same work account and tick both "Send email on your behalf" and "Manage drafts and send emails". Overview then says "Gmail connected". If either box is left unticked, nothing is stored and Overview asks to connect again.
3. Admin -> Mailboxes -> **Test connection**.

Connecting never creates a mailbox; the address must already be added by an admin, and the Google account must match it exactly.

**If a mailbox shows Needs reconnect.** Google stopped accepting the connection (the person removed access at myaccount.google.com/permissions, changed their password under some policies, or a Workspace rule blocks the app). Nothing is lost and nothing is sent twice: queued emails for that mailbox wait and other mailboxes keep sending. The owner clicks **Reconnect Gmail** on Overview. If it fails again with "admin policy", a Workspace admin must allow the app under Security -> API controls -> App access control.

**Disconnect.** The owner (or an admin, from the mailbox row) clicks Disconnect. This revokes the grant at Google and deletes the stored token. The person may be asked to approve again at their next sign-in.

**Only OAuth mailboxes can be connected.** Connect Gmail works only for a mailbox whose Auth mode is *Connect Gmail*; for a domain-wide-delegation mailbox it answers "no mailbox" and stores nothing. The Auth mode is chosen only when an admin **adds** the mailbox; there is no edit for it in the app. To change it (for example from OAuth to domain-wide delegation): the owner (or an admin) clicks **Disconnect** first (this revokes the grant at Google and deletes the stored token), then either delete the mailbox and add it again with the new Auth mode, or run in the Supabase SQL editor:

```sql
update mailboxes set auth_mode = 'dwd', oauth_status = null, oauth_error = null, oauth_connected_at = null
 where email = 'rep@yourcompany.com';
```

**Rotating `GMAIL_TOKEN_ENC_KEY`** (or if it leaked). Do section 8 step 4 first if a leak is suspected. Generate a new key and put it into Vercel Production, then redeploy. All stored tokens stop working: every OAuth mailbox shows Needs reconnect and each owner clicks Reconnect Gmail. There is no other migration. Generate the key without displaying it: `openssl rand -base64 32` straight into the Vercel prompt, never into chat or a ticket.

**Go-live for testing (first real send from the production app)**

Order matters: the code reads the `0008` and `0009` columns, so the database migrations must be applied **before** the code is merged or deployed. Preview deployments share the same database, so a preview built from the branch also needs them first.

1. Supabase: apply pending migrations `0001` to `0009` in order (Step 2). Before 0004 create the Vault secret `app_base_url` = `https://vigor-outreach.vercel.app`. Ensure `app_settings.allowed_domain` is the company domain, the `engine-tick` cron job is active, and the Data API does not expose `public` or `private`. Verify 9 rows in `supabase_migrations.schema_migrations`.
2. Merge the branch to `main`; Production deploys with `SENDING_ENABLED=false`.
3. Google Cloud console -> the existing Web OAuth client -> Authorised redirect URIs: add `https://vigor-outreach.vercel.app/api/gmail/callback` and keep the Supabase `.../auth/v1/callback`. Confirm the Gmail API is enabled, the consent screen is *Internal*, and `gmail.send`, `gmail.compose` and `gmail.readonly` are all in its scope list. `gmail.compose` and `gmail.readonly` are Restricted scopes: that is fine while the consent screen is Internal, but they would need Google's verification if the app were ever made External. Mailboxes connected before `gmail.compose` was added must reconnect once to use draft mode; mailboxes connected before `gmail.readonly` was added reconnect once to import their signature (sending is unaffected). Domain-wide delegation needs no change: the service account already has `gmail.readonly`.
4. Vercel -> Production env (Sensitive): `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`. Not in Preview. A Google OAuth client secret may be viewable only once: if the existing Web client's secret is no longer viewable, add a **second** secret to that client in Google Cloud and use it for `GOOGLE_OAUTH_CLIENT_SECRET`, leaving the one Supabase Auth uses alone.
5. Vercel Production: `APP_BASE_URL=https://vigor-outreach.vercel.app`; confirm `SENDING_ENABLED=false`, `ALLOWED_DOMAIN`, `UNSUBSCRIBE_SECRET`, `COMPANY_POSTAL_ADDRESS`, `DATABASE_URL`, `DATABASE_CA_CERT` exist.
6. Create `CRON_SECRET` and `GMAIL_TOKEN_ENC_KEY` without showing them: generate into a private file (`umask 077; openssl rand -hex 32 > cron_secret; openssl rand -base64 32 > token_key`), pipe each into `vercel env add NAME production --sensitive < file`, load `cron_secret` into the Supabase Vault as `cron_secret` with the value passed as a psql variable read from the file (never typed inline), then `shred -u` both files. Verify by name only.
   **Without a CLI:** in your own terminal run `openssl rand -hex 32` for `CRON_SECRET` and `openssl rand -base64 32` for `GMAIL_TOKEN_ENC_KEY`, paste each value into the Vercel dashboard -> Settings -> Environment Variables as `CRON_SECRET` / `GMAIL_TOKEN_ENC_KEY` (Production, Sensitive), and for the cron secret paste the same value into the Supabase SQL editor: `select vault.create_secret('<value>', 'cron_secret');`. Never paste a secret into chat or a ticket.
7. Supabase Auth -> URL Configuration: Site URL `https://vigor-outreach.vercel.app`; Redirect URLs include `https://vigor-outreach.vercel.app/auth/callback`; remove stale preview URLs.
8. Redeploy Production. Check `POST /api/engine/tick` without auth returns 401. Before `CRON_SECRET` is set the tick returns `500 not_configured`; once it is set, with `SENDING_ENABLED=false`, it returns `200` with `"aborted":"config"` (`net._http_response` shows this on every tick). Make sure Vercel Deployment Protection does not cover the production domain, or the scheduler gets 401.
9. Sign in on the production domain, confirm your role is admin, add your own mailbox (Building up, Person connects their own Gmail), then Connect Gmail on Overview. Check `oauth_status='connected'`, `warmup_started_on` is today and there is exactly one token row (never select the token column). Make sure no other mailboxes or scheduled campaigns exist.
10. Test connection with sending off: "Test passed" in test mode (a dry run). Set `SENDING_ENABLED=true` (Production), redeploy, Test connection again: a real "connection test" mail arrives in your inbox.
11. Safe first test: import 2 or 3 contacts that are your own addresses (a personal Gmail, an Outlook address, a mail-tester.com address), a template with signature, campaign mode **Send automatically**, **Send now** (or a window that is open). Day 1 cap is 20; three messages take about 5 to 15 minutes. Check inbox placement, Show original shows SPF, DKIM and DMARC PASS, the List-Unsubscribe header is shown, the plain-text part and postal address are present, one-click unsubscribe adds a suppression, and the campaign ends with 0 failed and 0 unknown. Do this only after the DNS checks in Step 1 pass.
12. Afterwards set `SENDING_ENABLED=false` and redeploy until the next deliberate test: the cron runs every 5 seconds. The test contacts are now in the 90-day cooldown, which is expected.

Never paste tokens, keys or client secrets into chat, tickets or shell history. Messages and logs for this feature carry error codes only.

---

## 12. Quick reference

| Thing | Where |
|---|---|
| Tick endpoint | `POST $APP/api/engine/tick` (Bearer `CRON_SECRET`) |
| Unsubscribe | `GET/POST $APP/u/<token>`; confirm page `/u/<token>/confirm` |
| Admin pages | `/admin/mailboxes`, `/admin/suppressions` |
| Gmail connect | Overview -> My Gmail; routes `/api/gmail/connect`, `/callback`, `/disconnect` (section 11) |
| Message statuses | `queued`, `sending`, `sent`, `drafted`, `failed`, `cancelled`, `unknown` |
| Mailbox statuses | `warming`, `active`, `paused` |
| Audit trail | table `events` (`type`, `entity`, `entity_id`, `payload`) |
| Scheduler | cron job `engine-tick` (`cron.job`), responses in `net._http_response` |
