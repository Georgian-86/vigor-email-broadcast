-- Reply & bounce sync every 10 minutes, off the tick's minute (Phase 2 plan S11). Guarded like
-- 0004: runs only where pg_cron, pg_net and Supabase Vault exist, so plain Postgres (tests) skips
-- it. Uses the same Vault secrets as the tick (`app_base_url`, `cron_secret`).
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    execute 'create extension if not exists pg_net';
    execute $sql$
      select cron.schedule(
        'engine-sync',
        '3-59/10 * * * *',
        $job$
          select net.http_post(
            url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_base_url')
                   || '/api/engine/sync',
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
