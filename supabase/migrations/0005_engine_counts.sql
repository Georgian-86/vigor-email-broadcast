-- Caps count every message that may have reached Gmail (Task 10 design C4).
-- `sending` and `unknown` rows may have been delivered, so they count by claimed_at;
-- `sent` and `drafted` count by sent_at. The engine passes 'UTC' (caps use UTC days).
-- create or replace keeps the existing grants (service_role only).

create or replace function sent_today(p_mailbox uuid, p_tz text) returns int
language sql stable security definer set search_path = public
as $$
  select count(*)::int from messages
   where mailbox_id = p_mailbox
     and (
       (status in ('sent', 'drafted')
         and sent_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz)
       or (status in ('sending', 'unknown')
         and claimed_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz)
     )
$$;

create or replace function domain_sent_today(p_tz text) returns int
language sql stable security definer set search_path = public
as $$
  select count(*)::int from messages
   where (status in ('sent', 'drafted')
           and sent_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz)
      or (status in ('sending', 'unknown')
           and claimed_at >= date_trunc('day', now() at time zone p_tz) at time zone p_tz)
$$;

create index if not exists messages_inflight_idx on messages (mailbox_id, claimed_at) where status in ('sending', 'unknown');
