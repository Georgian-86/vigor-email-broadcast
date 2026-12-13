-- Task 13 (owner request 2026-12-12): campaigns are reusable and "already contacted" is a 14-day
-- warning, not a block. Additive and prod-safe: new columns have defaults or are nullable, the
-- unique key is widened (every existing row is round 1, so it still holds), and the cron job is
-- guarded like 0004/0010. Safe to re-run.

-- 1. A contact can be added to the same campaign again: each addition is a new round with its own
--    campaign_contacts row, message(s) and thread. Rows that exist today are round 1.
alter table campaign_contacts add column if not exists round int not null default 1;
do $round$
begin
  if not exists (select 1 from pg_constraint where conname = 'campaign_contacts_round_positive') then
    alter table campaign_contacts add constraint campaign_contacts_round_positive check (round >= 1);
  end if;
end
$round$;
alter table campaign_contacts drop constraint if exists campaign_contacts_campaign_id_contact_id_key;
create unique index if not exists campaign_contacts_round_key on campaign_contacts (campaign_id, contact_id, round);
-- unknown_ack_at: a rep confirmed adding this contact although their latest attempted message is
-- 'unknown' (may already have been delivered). Set from the wizard / import / add-contacts flows;
-- scheduleCampaign copies it to messages.recent_contact_ack_at. Without it, an unknown-latest
-- contact is refused at every queueing path and cancelled by the tick ('unknown_unacked').
alter table campaign_contacts add column if not exists unknown_ack_at timestamptz;

-- 2. messages.body_text: the rendered plain-text part exactly as sent (signature, opt-out line and
--    postal address included), written by the tick in the transaction that commits the message to
--    'sending'. Shown in the "recently contacted" preview; purged after 30 days (job below).
--    recent_contact_ack_at: when a rep confirmed adding a contact whose latest message is 'unknown'
--    (may already have been delivered).
alter table messages add column if not exists body_text text;
alter table messages add column if not exists recent_contact_ack_at timestamptz;

-- 3. The recently-contacted lookup goes contact -> campaign_contacts (campaign_contacts_contact_idx)
--    -> messages by campaign_contact_id; this partial index serves the last hop for sent messages
--    newest first. The race guard in the tick uses the same path (unique (campaign_contact_id, step_no)).
create index if not exists messages_sent_by_cc_idx on messages (campaign_contact_id, sent_at desc)
  where status = 'sent';
-- The purge job's scan: only rows that still hold a body.
create index if not exists messages_body_text_idx on messages ((coalesce(sent_at, claimed_at, created_at)))
  where body_text is not null;

-- 4. Daily purge of stored bodies older than 30 days. messages has no updated_at, so the age is
--    sent_at, else claimed_at (when it went to 'sending'), else created_at. A function, so the
--    job and the tests run the same SQL.
create or replace function purge_message_bodies() returns int
language plpgsql security definer set search_path = public
as $$
declare
  n int;
begin
  update messages set body_text = null
   where body_text is not null
     and coalesce(sent_at, claimed_at, created_at) < now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function purge_message_bodies() from public, anon, authenticated;
grant execute on function purge_message_bodies() to service_role;

--    Same guard as 0004/0010: only where pg_cron, pg_net and Supabase Vault exist (native Postgres
--    in tests skips it). Re-scheduling the same job name replaces it.
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    if exists (select 1 from cron.job where jobname = 'purge-message-bodies') then
      perform cron.unschedule('purge-message-bodies');
    end if;
    perform cron.schedule(
      'purge-message-bodies',
      '17 3 * * *',
      'select purge_message_bodies()'
    );
  end if;
end
$guard$;
