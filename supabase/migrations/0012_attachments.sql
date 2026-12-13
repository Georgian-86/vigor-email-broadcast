-- Task 14 (owner request 2026-12-12): real email attachments, stored once and cached.
-- Owner-approved limits: at most 3 files per template, 15 MB each, 17 MB (17825792 bytes) in total
-- (Gmail's 25 MB limit applies after base64). Additive and prod-safe; safe to re-run.
--
-- Attachments belong to the TEMPLATE, not the campaign, so the R28 template lock (a template used
-- by a scheduled, running or paused campaign cannot change) freezes them too. Each distinct file is
-- stored once, content-addressed: storage object `blobs/<sha256>` in the PRIVATE bucket
-- `attachments`. Uploads go browser -> Storage through a signed upload URL to `pending/<uuid>`;
-- the server verifies them (sha256, magic bytes, limits) and moves them to blobs/.
--
-- The phase-1 `attachments` table (0001, campaign-level) was never used. It is left alone here.

-- 1. One row per distinct file (content-addressed).
create table if not exists attachment_blobs (
  sha256 text primary key check (sha256 ~ '^[0-9a-f]{64}$'),
  size_bytes int not null check (size_bytes between 1 and 15728640),
  mime text not null check (mime in (
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )),
  created_at timestamptz not null default now()
);

-- 2. A template's files. The filename is what recipients see; it is sanitised by the app and
--    checked again here (no control characters, quotes or slashes; 1..120 characters).
create table if not exists template_attachments (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references templates (id) on delete cascade,
  blob_sha256 text not null references attachment_blobs (sha256),
  filename text not null check (
    char_length(filename) between 1 and 120 and filename !~ '[[:cntrl:]"''/\\]'
  ),
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (template_id, blob_sha256)
);
create index if not exists template_attachments_blob_idx on template_attachments (blob_sha256);

-- 3. Limits and the template lock, for every writer (the app checks the same first).
--    Security definer: the lock counts every live campaign, not only those the actor can see.
--    `for update` on the template row serialises concurrent adds (count/size) and orders them
--    against scheduleCampaign, which reads the template `for share`: an add either commits before
--    the campaign is scheduled (and is sent) or sees the campaign live and is refused.
create or replace function template_attachments_guard() returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  tpl uuid := case when tg_op = 'DELETE' then old.template_id else new.template_id end;
  live int;
  n int;
  total bigint;
begin
  perform 1 from templates where id = tpl for update;
  if not found then
    -- The template itself is being deleted (on delete cascade): nothing to guard.
    if tg_op = 'DELETE' then return old; end if;
    raise exception using errcode = '23503', message = 'template_not_found';
  end if;
  select count(distinct ca.id) into live
    from campaign_steps s join campaigns ca on ca.id = s.campaign_id
   where s.template_id = tpl and ca.status in ('scheduled', 'running', 'paused');
  if live > 0 then
    raise exception using errcode = 'P0001', message = 'template_locked',
      detail = format('Used by %s live campaign(s).', live);
  end if;
  if tg_op = 'DELETE' then return old; end if;

  select count(*), coalesce(sum(b.size_bytes), 0) into n, total
    from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
   where ta.template_id = tpl and (tg_op = 'INSERT' or ta.id <> old.id);
  if n + 1 > 3 then
    raise exception using errcode = '23514', message = 'attachments_too_many';
  end if;
  if total + (select size_bytes from attachment_blobs where sha256 = new.blob_sha256) > 17825792 then
    raise exception using errcode = '23514', message = 'attachments_too_large';
  end if;
  return new;
end;
$$;
revoke execute on function template_attachments_guard() from public, anon, authenticated;

drop trigger if exists template_attachments_guard on template_attachments;
create trigger template_attachments_guard
  before insert or update or delete on template_attachments
  for each row execute function template_attachments_guard();

-- 4. RLS: the template owner (and admins) read, add and remove their template's attachments.
--    Blobs are readable only through those rows; only the service role writes blobs.
alter table attachment_blobs enable row level security;
alter table template_attachments enable row level security;
revoke all on attachment_blobs, template_attachments from anon, authenticated;
grant all on attachment_blobs, template_attachments to service_role;
grant select on attachment_blobs to authenticated;
grant select, insert, delete on template_attachments to authenticated;

drop policy if exists template_attachments_select on template_attachments;
create policy template_attachments_select on template_attachments for select to authenticated
  using (exists (select 1 from templates t where t.id = template_id and (t.owner_id = auth.uid() or is_admin())));
drop policy if exists template_attachments_insert on template_attachments;
create policy template_attachments_insert on template_attachments for insert to authenticated
  with check (exists (select 1 from templates t where t.id = template_id and (t.owner_id = auth.uid() or is_admin())));
drop policy if exists template_attachments_delete on template_attachments;
create policy template_attachments_delete on template_attachments for delete to authenticated
  using (exists (select 1 from templates t where t.id = template_id and (t.owner_id = auth.uid() or is_admin())));
drop policy if exists attachment_blobs_select on attachment_blobs;
create policy attachment_blobs_select on attachment_blobs for select to authenticated
  using (exists (select 1 from template_attachments ta where ta.blob_sha256 = sha256));

-- 5. The private bucket. Only where Supabase Storage exists (native Postgres in tests skips it).
--    No storage.objects policies are added: anon/authenticated get no access at all. Uploads use
--    server-issued signed upload URLs; reads, moves and deletes use the service role (server only).
do $storage$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage')
     and exists (select 1 from pg_tables where schemaname = 'storage' and tablename = 'buckets') then
    execute $sql$
      insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('attachments', 'attachments', false, 15728640, array[
        'application/pdf',
        'image/png',
        'image/jpeg',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ])
      on conflict (id) do update
        set public = false,
            file_size_limit = excluded.file_size_limit,
            allowed_mime_types = excluded.allowed_mime_types
    $sql$;
  end if;
end
$storage$;

-- 6. Cron (same guard as 0004/0010/0011: only where pg_cron, pg_net and Supabase Vault exist).
--    a) Daily attachment GC: /api/engine/gc (same bearer secret as the tick) deletes pending/*
--       objects older than 24 h and blobs no template references, older than 24 h.
--    b) The tick route's maxDuration is 90 s now (one attachment send may take 30 s), so the
--       engine-tick HTTP timeout follows. Same command as 0010 otherwise; pg_cron >= 1.5 only.
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    execute 'create extension if not exists pg_net';
    if exists (select 1 from cron.job where jobname = 'attachments-gc') then
      perform cron.unschedule('attachments-gc');
    end if;
    perform cron.schedule(
      'attachments-gc',
      '41 4 * * *',
      $job$
        select net.http_post(
          url := (select decrypted_secret from vault.decrypted_secrets where name = 'app_base_url')
                 || '/api/engine/gc',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
          ),
          body := '{}'::jsonb,
          timeout_milliseconds := 60000
        )
      $job$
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
              timeout_milliseconds := 90000
            )
          $job$
        )
      $sql$;
    end if;
  end if;
end
$guard$;
