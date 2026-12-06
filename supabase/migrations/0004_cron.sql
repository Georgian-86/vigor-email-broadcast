-- Schedules the engine tick every minute via pg_cron + pg_net (Ruling R2, Task 10 design Q7).
-- Guarded: runs only where pg_cron, pg_net and Supabase Vault exist, so native Postgres (tests)
-- skips it cleanly. Vault secrets `app_base_url` and `cron_secret` are read when the job runs,
-- so they may be created after this migration (Task 13). Re-scheduling the same job name
-- updates it in place.
-- Note: cron.job_run_details only shows that the request was queued; check net._http_response
-- for the HTTP status of each tick.
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    execute 'create extension if not exists pg_net';
    execute $sql$
      select cron.schedule(
        'engine-tick',
        '* * * * *',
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
end
$guard$;
