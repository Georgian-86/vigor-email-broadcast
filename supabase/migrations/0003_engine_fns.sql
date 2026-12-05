-- Sending-engine functions. security definer, service role only.

create function claim_next_message(p_mailbox uuid) returns messages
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
      order by m.due_at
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

create function sent_today(p_mailbox uuid, p_tz text) returns int
language sql stable security definer set search_path = public
as $$
  select count(*)::int from messages
   where mailbox_id = p_mailbox
     and status in ('sent', 'drafted')
     and sent_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz
$$;

create function domain_sent_today(p_tz text) returns int
language sql stable security definer set search_path = public
as $$
  select count(*)::int from messages
   where status in ('sent', 'drafted')
     and sent_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz
$$;

create function mark_stale_sending_unknown(p_minutes int default 10) returns int
language plpgsql security definer set search_path = public
as $$
declare
  n int;
begin
  with moved as (
    update messages
       set status = 'unknown'
     where status = 'sending'
       and claimed_at < now() - make_interval(mins => p_minutes)
    returning id, claimed_at
  ), logged as (
    insert into events (type, entity, entity_id, payload)
    select 'message.unknown', 'message', id, jsonb_build_object('claimed_at', claimed_at)
      from moved
    returning 1
  )
  select count(*)::int into n from moved;
  return n;
end;
$$;

revoke execute on function claim_next_message(uuid) from public, anon, authenticated;
revoke execute on function sent_today(uuid, text) from public, anon, authenticated;
revoke execute on function domain_sent_today(text) from public, anon, authenticated;
revoke execute on function mark_stale_sending_unknown(int) from public, anon, authenticated;
grant execute on function claim_next_message(uuid) to service_role;
grant execute on function sent_today(uuid, text) to service_role;
grant execute on function domain_sent_today(text) to service_role;
grant execute on function mark_stale_sending_unknown(int) to service_role;
