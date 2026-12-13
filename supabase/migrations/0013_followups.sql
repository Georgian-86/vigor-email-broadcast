-- Follow-ups (owner request 2026-12-13; followups-advice.md, Task A): up to 4 automatic follow-ups
-- per campaign, sent in the first touch's Gmail thread. Additive and prod-safe; safe to re-run.
--
-- Step 0 is the first touch. Follow-up n (1..4) is due at
--   max(step 0's sent_at + delay_days * 24 h, follow-up n-1's sent_at + 24 h)
-- and is materialised lazily, one row at a time, by enqueue_due_followups() (pg_cron, every
-- minute): the tick's idle check only sees queued rows. Claim, caps, gap, window and the send-time
-- re-checks then apply to it unchanged. The reply check before each follow-up is the engine's.

-- 1. campaign_steps: step 0 plus at most 4 follow-ups; step 0 has no delay, follow-ups 1..30 days.
--    (Contiguous 1..n with strictly increasing delays: the deferred trigger in 3c.)
alter table campaign_steps drop constraint if exists campaign_steps_step_no_check;
alter table campaign_steps add constraint campaign_steps_step_no_check check (step_no between 0 and 4);
alter table campaign_steps drop constraint if exists campaign_steps_delay_range;
alter table campaign_steps add constraint campaign_steps_delay_range check (
  (step_no = 0 and delay_days = 0) or (step_no > 0 and delay_days between 1 and 30)
);

-- 2. messages: the same step range; reply_checked_at is when the engine last found the thread free
--    of replies (follow-ups only; the engine re-checks when it is null or older than 60 s).
alter table messages drop constraint if exists messages_step_no_check;
alter table messages add constraint messages_step_no_check check (step_no between 0 and 4);
alter table messages add column if not exists reply_checked_at timestamptz;

-- 3. Guard for every writer of campaign_steps (the app checks the same first). Locks the campaign
--    row, so it is ordered against setFollowupSteps, scheduling and status changes.
--    - Step 0 (the first touch) changes only while the campaign is a draft.
--    - A follow-up needs send mode (drafts have no send time, PRD P1-6), a campaign that is not
--      cancelled (completed is not final: adding contacts reopens it), and a template without
--      attachments (advice ruling 1). Removing a follow-up is always allowed.
--    - A deleted campaign cascades to its steps: nothing to guard then.
--    Security definer: sees every template's attachments whatever the actor's RLS reach.
create or replace function campaign_steps_guard() returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  camp record;
begin
  if tg_op = 'UPDATE' and new.campaign_id <> old.campaign_id then
    raise exception using errcode = 'P0001', message = 'step_campaign_immutable';
  end if;
  select status, mode into camp
    from campaigns where id = case when tg_op = 'DELETE' then old.campaign_id else new.campaign_id end
     for update;
  if not found then
    if tg_op = 'DELETE' then return old; end if;
    raise exception using errcode = '23503', message = 'campaign_not_found';
  end if;

  if ((tg_op <> 'INSERT' and old.step_no = 0) or (tg_op <> 'DELETE' and new.step_no = 0))
     and camp.status <> 'draft' then
    raise exception using errcode = 'P0001', message = 'step0_locked',
      detail = 'The first email of a campaign cannot change once it is scheduled.';
  end if;
  if tg_op = 'DELETE' then return old; end if;

  if new.step_no > 0 then
    if camp.mode <> 'send' then
      raise exception using errcode = 'P0001', message = 'followup_draft_mode';
    end if;
    if camp.status = 'cancelled' then
      raise exception using errcode = 'P0001', message = 'followup_campaign_closed';
    end if;
    perform 1 from templates where id = new.template_id for share;
    if exists (select 1 from template_attachments where template_id = new.template_id) then
      raise exception using errcode = 'P0001', message = 'followup_attachments';
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function campaign_steps_guard() from public, anon, authenticated;

drop trigger if exists campaign_steps_guard on campaign_steps;
create trigger campaign_steps_guard
  before insert or update or delete on campaign_steps
  for each row execute function campaign_steps_guard();

-- 3b. The other direction of ruling 1: a template used as a follow-up (in a campaign that is not
--     cancelled) takes no attachments. Same function as 0012, plus that check; the
--     template row lock it already takes orders it against the guard above (`for share`).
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

  if exists (select 1 from campaign_steps s join campaigns ca on ca.id = s.campaign_id
              where s.template_id = tpl and s.step_no > 0 and ca.status <> 'cancelled') then
    raise exception using errcode = 'P0001', message = 'followup_attachments',
      detail = 'This template is used as a follow-up, and follow-ups cannot carry attachments.';
  end if;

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

-- 3c. Shape, for every writer, checked at commit (deferred constraint trigger, so a transaction may
--     pass through an intermediate state, as setFollowupSteps' delete-then-insert does): follow-ups
--     are contiguous 1..n with strictly increasing delays. Also, whatever path removed a step,
--     messages still queued for a step that no longer exists are cancelled ('step_removed'; never
--     failed, nothing reached Gmail). setFollowupSteps cancels them itself first (so it can report
--     the count); this catches every other writer. The engine cancels the same at send time.
create or replace function campaign_steps_shape() returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  camp uuid := case when tg_op = 'DELETE' then old.campaign_id else new.campaign_id end;
  ok boolean;
begin
  if not exists (select 1 from campaigns where id = camp) then
    return null; -- the campaign was deleted (cascade)
  end if;
  select coalesce(bool_and(step_no = rn and (prev is null or delay_days > prev)), true) into ok
    from (select step_no, delay_days,
                 row_number() over (order by step_no) as rn,
                 lag(delay_days) over (order by step_no) as prev
            from campaign_steps where campaign_id = camp and step_no > 0) s;
  if not ok then
    raise exception using errcode = '23514', message = 'followup_steps_shape',
      detail = 'Follow-ups must be steps 1..n with strictly increasing delays.';
  end if;
  if tg_op <> 'INSERT' then
    with gone as (
      update messages m set status = 'cancelled', error = 'step_removed'
        from campaign_contacts cc
       where cc.id = m.campaign_contact_id and cc.campaign_id = camp
         and m.status = 'queued' and m.step_no > 0
         and not exists (select 1 from campaign_steps st where st.campaign_id = camp and st.step_no = m.step_no)
      returning m.id
    )
    insert into events (type, entity, entity_id, payload)
    select 'message.cancelled', 'message', id, jsonb_build_object('error', 'step_removed') from gone;
  end if;
  return null;
end;
$$;
revoke execute on function campaign_steps_shape() from public, anon, authenticated;

drop trigger if exists campaign_steps_shape on campaign_steps;
create constraint trigger campaign_steps_shape
  after insert or update or delete on campaign_steps
  deferrable initially deferred
  for each row execute function campaign_steps_shape();

-- 6 (before 4, which uses it). The materialiser's scan starts from live campaigns' active rows.
--    messages_sent_by_cc_idx (0011) and the unique (campaign_contact_id, step_no) serve the
--    per-row lookups.
create index if not exists campaign_contacts_active_idx on campaign_contacts (campaign_id) where status = 'active';

-- 4. The materialiser. For every active campaign_contacts row of a scheduled or running send-mode
--    campaign, with no newer round of the same contact in that campaign, on a mailbox that can run
--    the reply check (DWD, or an OAuth grant that includes gmail.readonly), whose latest message
--    (highest step) is 'sent', whose step 0 is 'sent', and which has a later step: queue that next
--    step once it is due. Any other latest status (queued, sending, unknown, failed, cancelled,
--    drafted) ends or holds the chain (advice ruling 4). At most one live row per chain: the
--    unique (campaign_contact_id, step_no) plus `on conflict do nothing` make concurrent calls
--    safe. Event 'message.enqueued' carries ids, the step and the due time only.
--    Against a concurrent step edit (setFollowupSteps holds the campaign `for update`): the first
--    statement share-locks the live campaigns that have follow-ups, skipping any being edited; the
--    second runs on a fresh snapshot (read committed: one per statement), restricted to those, so
--    it never reads steps an edit has removed or re-timed. An edit that starts later waits for
--    this transaction, then sees (and cancels or re-times) the rows it inserted.
create or replace function enqueue_due_followups(p_limit int default 500) returns int
language plpgsql security definer set search_path = public
as $$
declare
  n int;
  ids uuid[];
begin
  select coalesce(array_agg(id), '{}') into ids
    from (select ca.id from campaigns ca
           where ca.status in ('scheduled', 'running') and ca.mode = 'send'
             and exists (select 1 from campaign_steps st where st.campaign_id = ca.id and st.step_no > 0)
             for share skip locked) live;
  if cardinality(ids) = 0 then
    return 0;
  end if;

  with cand as (
    select cc.id as cc_id, ca.mailbox_id, nxt.step_no,
           greatest(s0.sent_at + make_interval(hours => 24 * nxt.delay_days),
                    last.sent_at + interval '24 hours') as due
      from campaigns ca
      join mailboxes mb on mb.id = ca.mailbox_id
      join campaign_contacts cc on cc.campaign_id = ca.id and cc.status = 'active'
      cross join lateral (
        select m.step_no, m.status, m.sent_at
          from messages m where m.campaign_contact_id = cc.id
         order by m.step_no desc limit 1
      ) last
      join messages s0 on s0.campaign_contact_id = cc.id and s0.step_no = 0 and s0.status = 'sent'
      cross join lateral (
        select st.step_no, st.delay_days
          from campaign_steps st
         where st.campaign_id = ca.id and st.step_no > last.step_no
         order by st.step_no limit 1
      ) nxt
     where ca.id = any (ids)
       and ca.status in ('scheduled', 'running')
       and ca.mode = 'send'
       and last.status = 'sent'
       and not exists (
         select 1 from campaign_contacts newer
          where newer.campaign_id = cc.campaign_id and newer.contact_id = cc.contact_id
            and newer.round > cc.round)
       and (mb.auth_mode = 'dwd'
            or exists (select 1 from private.mailbox_oauth_tokens t
                        where t.mailbox_id = mb.id
                          and 'https://www.googleapis.com/auth/gmail.readonly' = any (t.scopes)))
  ), due as (
    select * from cand where due <= now() order by due limit greatest(p_limit, 0)
  ), ins as (
    insert into messages (campaign_contact_id, step_no, mailbox_id, due_at)
    select cc_id, step_no, mailbox_id, due from due
    on conflict (campaign_contact_id, step_no) do nothing
    returning id, campaign_contact_id, step_no, due_at
  ), logged as (
    insert into events (type, entity, entity_id, payload)
    select 'message.enqueued', 'message', id,
           jsonb_build_object('campaign_contact_id', campaign_contact_id, 'step_no', step_no, 'due_at', due_at)
      from ins
    returning 1
  )
  select count(*)::int into n from ins;
  return n;
end;
$$;
revoke execute on function enqueue_due_followups(int) from public, anon, authenticated;
grant execute on function enqueue_due_followups(int) to service_role;

-- 5. Claim follow-ups first (they are time-sensitive and few; advice ruling 10), then by due_at.
--    Otherwise unchanged from 0003.
create or replace function claim_next_message(p_mailbox uuid) returns messages
language plpgsql security definer set search_path = public
as $$
declare
  r messages;
begin
  update messages
     set status = 'sending', claimed_at = now()
   where id = (
     select m.id
       from messages m
       join campaign_contacts cc on cc.id = m.campaign_contact_id
       join campaigns c on c.id = cc.campaign_id
      where m.mailbox_id = p_mailbox
        and m.status = 'queued'
        and m.due_at <= now()
        and c.status in ('scheduled', 'running')
      order by (m.step_no > 0) desc, m.due_at
      limit 1
      for update of m skip locked
   )
  returning * into r;
  if r.id is not null then
    insert into events (type, entity, entity_id, payload)
    values ('message.claimed', 'message', r.id, jsonb_build_object('claimed_at', r.claimed_at, 'mailbox_id', r.mailbox_id));
  end if;
  return r; -- all-null row when nothing is claimable
end;
$$;
revoke execute on function claim_next_message(uuid) from public, anon, authenticated;
grant execute on function claim_next_message(uuid) to service_role;

-- 7. Cron (same guard as 0004/0010/0011/0012: only where pg_cron, pg_net and Supabase Vault exist;
--    native Postgres in tests skips it). Re-scheduling the same job name replaces it.
do $guard$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron')
     and exists (select 1 from pg_available_extensions where name = 'pg_net')
     and exists (select 1 from pg_namespace where nspname = 'vault') then
    execute 'create extension if not exists pg_cron';
    if exists (select 1 from cron.job where jobname = 'enqueue-followups') then
      perform cron.unschedule('enqueue-followups');
    end if;
    perform cron.schedule(
      'enqueue-followups',
      '* * * * *',
      'select enqueue_due_followups()'
    );
  end if;
end
$guard$;
