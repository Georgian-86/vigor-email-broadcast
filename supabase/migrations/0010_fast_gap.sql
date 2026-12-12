-- Owner decision 2026-12-12: gap drawn 25-30 s + <=5 s tick latency ~ 25-35 s between sends from
-- one mailbox (was 90-300 s).
-- Daily caps, the warm-up ramp, the 500/day domain cap, the suppression re-check before each send
-- and at-most-once delivery are unchanged. The engine floor is 25 s (src/lib/engine/pacing.ts);
-- the 0007 check mailboxes_max_gap_le_300 stays as is.
-- Additive / data only: safe to re-run. NOTE: it resets every mailbox's gap, custom ones included.

alter table mailboxes
  alter column min_gap_s set default 25,
  alter column max_gap_s set default 30,
  -- Task 11: new mailboxes use Connect Gmail unless an admin chooses delegation (raw inserts too).
  alter column auth_mode set default 'oauth';

-- One statement, so the existing max_gap_s >= min_gap_s check holds for every row.
update mailboxes set min_gap_s = 25, max_gap_s = 30;

-- With a 1-minute tick every gap would really be >= 60 s, so the engine tick runs every 5 s; the
-- route returns after one cheap query when nothing is due (hasDueWork), and overlapping ticks are
-- safe per mailbox (row lock, in-flight check, next_send_at).
-- Same guard as 0004: only where pg_cron, pg_net and Supabase Vault exist (native Postgres in
-- tests skips it), and only on pg_cron >= 1.5, the first version that accepts '5 seconds'.
-- Older pg_cron keeps the 0004 every-minute schedule. Re-scheduling the same job name updates it
-- in place; the command is identical to 0004.
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    execute 'create extension if not exists pg_net';
    -- A 5 s tick logs ~17k cron.job_run_details rows a day: purge rows older than a day, hourly.
    -- Run logging itself stays on (changing it needs superuser, and the logs help debugging).
    if exists (select 1 from cron.job where jobname = 'purge-cron-run-details') then
      perform cron.unschedule('purge-cron-run-details');
    end if;
    perform cron.schedule(
      'purge-cron-run-details',
      '0 * * * *',
      $purge$delete from cron.job_run_details where end_time < now() - interval '1 day'$purge$
    );
    if (select string_to_array(extversion, '.')::int[] >= array[1, 5]
          from pg_extension where extname = 'pg_cron') then
      execute $sql$
        select cron.schedule(
          'engine-tick',
          '5 seconds',
          $job$
            select net.http_post(
              url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_base_url')
                     || '/api/engine/tick',
              headers := jsonb_build_object(
                'Content-Type', 'application/json',
                'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
              ),
              body := '{}'::jsonb,
              timeout_milliseconds := 60000
            )
          $job$
        )
      $sql$;
    end if;
  end if;
end
$guard$;
