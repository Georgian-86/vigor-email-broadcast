-- Attachments (PRD R7, Phase 2 plan A1/A2). One row per stored object; the object path is
-- `<campaign_id>/<uuid>` and is never reused.
create unique index if not exists attachments_storage_path_key on attachments (storage_path);

-- Private bucket, 10 MB per object, the four allowed types. Only on Supabase (plain Postgres in
-- tests has no storage schema). No storage.objects policies: authenticated users can neither read
-- nor list it; uploads use one-time signed URLs minted server-side, reads use the service role.
do $guard$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage')
     and exists (select 1 from pg_tables where schemaname = 'storage' and tablename = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'attachments', 'attachments', false, 10485760,
      array['application/pdf', 'image/png', 'image/jpeg',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    )
    on conflict (id) do update
      set public = false,
          file_size_limit = excluded.file_size_limit,
          allowed_mime_types = excluded.allowed_mime_types;
  end if;
end
$guard$;
