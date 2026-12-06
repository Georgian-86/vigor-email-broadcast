-- Final-review hardening (C1).
-- The app never uses PostgREST, but Supabase exposes it by default: any account GoTrue
-- creates (email/phone/anonymous sign-up, or a Google account outside the Workspace)
-- would get the `authenticated` role. This migration closes that at the database:
--   1. sign-ups outside the configured Workspace domain are refused (fail closed when unset);
--   2. every authenticated policy additionally requires a profile row for auth.uid().
-- The runbook also removes `public` from the Data API and disables non-Google providers.

-- 1. One-row settings table. Service-role only: no grants to API roles.
create table app_settings (
  id boolean primary key default true check (id),
  allowed_domain text not null
    check (allowed_domain = lower(btrim(allowed_domain)) and allowed_domain <> '' and position('@' in allowed_domain) = 0)
);
alter table app_settings enable row level security;
revoke all on app_settings from public, anon, authenticated;
grant all on app_settings to service_role;

-- 2. Refuse sign-ups whose email is not exactly <local>@<allowed_domain>.
-- Raising aborts the auth.users insert, so GoTrue rejects the sign-up.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_domain text;
  v_email text := lower(btrim(new.email));
begin
  select allowed_domain into v_domain from app_settings where id;
  if v_domain is null then
    raise exception 'sign-up refused: no allowed domain configured' using errcode = '42501';
  end if;
  if v_email is null or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+$' or split_part(v_email, '@', 2) <> v_domain then
    raise exception 'sign-up refused: email is not in the allowed domain' using errcode = '42501';
  end if;
  insert into profiles (id, email, full_name, role)
  values (new.id, v_email, new.raw_user_meta_data ->> 'full_name', 'rep');
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 3. Membership = a profile row exists for the JWT subject. SECURITY DEFINER so policies on
-- profiles itself can use it without recursing through profiles RLS.
create function has_profile() returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid())
$$;
revoke execute on function has_profile() from public, anon;
grant execute on function has_profile() to authenticated, service_role;

-- 4. Recreate every authenticated policy with the membership requirement.
-- Semantics are otherwise unchanged from 0002 / 0006.
drop policy profiles_select on profiles;
drop policy profiles_update on profiles;
create policy profiles_select on profiles for select to authenticated
  using ((select has_profile()) and (id = auth.uid() or is_admin()));
create policy profiles_update on profiles for update to authenticated
  using ((select has_profile()) and id = auth.uid())
  with check ((select has_profile()) and id = auth.uid());

drop policy mailboxes_select on mailboxes;
drop policy mailboxes_admin_write on mailboxes;
create policy mailboxes_select on mailboxes for select to authenticated
  using ((select has_profile()) and (owner_id = auth.uid() or is_admin()));
create policy mailboxes_admin_write on mailboxes for all to authenticated
  using ((select has_profile()) and is_admin()) with check ((select has_profile()) and is_admin());

drop policy contacts_select on contacts;
drop policy contacts_admin_write on contacts;
create policy contacts_select on contacts for select to authenticated
  using ((select has_profile()));
create policy contacts_admin_write on contacts for all to authenticated
  using ((select has_profile()) and is_admin()) with check ((select has_profile()) and is_admin());

drop policy suppressions_select on suppressions;
drop policy suppressions_admin_write on suppressions;
create policy suppressions_select on suppressions for select to authenticated
  using ((select has_profile()));
create policy suppressions_admin_write on suppressions for all to authenticated
  using ((select has_profile()) and is_admin()) with check ((select has_profile()) and is_admin());

drop policy templates_all on templates;
create policy templates_all on templates for all to authenticated
  using ((select has_profile()) and (owner_id = auth.uid() or is_admin()))
  with check ((select has_profile()) and (owner_id = auth.uid() or is_admin()));

drop policy campaigns_all on campaigns;
create policy campaigns_all on campaigns for all to authenticated
  using ((select has_profile()) and (owner_id = auth.uid() or is_admin()))
  with check (
    (select has_profile())
    and (owner_id = auth.uid() or is_admin())
    and exists (
      select 1 from mailboxes m
      where m.id = mailbox_id and (m.owner_id = auth.uid() or is_admin())
    )
  );

drop policy campaign_steps_all on campaign_steps;
create policy campaign_steps_all on campaign_steps for all to authenticated
  using ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id))
  with check (
    (select has_profile())
    and exists (
      select 1
        from campaigns c
        join templates t on t.id = template_id
       where c.id = campaign_id and t.owner_id = c.owner_id
    )
  );

drop policy attachments_all on attachments;
create policy attachments_all on attachments for all to authenticated
  using ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id))
  with check ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id));

drop policy campaign_contacts_all on campaign_contacts;
create policy campaign_contacts_all on campaign_contacts for all to authenticated
  using ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id))
  with check ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id));

drop policy messages_select on messages;
drop policy messages_admin_write on messages;
create policy messages_select on messages for select to authenticated
  using ((select has_profile()) and exists (
    select 1 from campaign_contacts cc
    join campaigns c on c.id = cc.campaign_id
    where cc.id = campaign_contact_id
  ));
create policy messages_admin_write on messages for all to authenticated
  using ((select has_profile()) and is_admin()) with check ((select has_profile()) and is_admin());

drop policy events_select on events;
drop policy events_insert on events;
create policy events_select on events for select to authenticated
  using ((select has_profile()) and (actor_id = auth.uid() or is_admin()));
create policy events_insert on events for insert to authenticated
  with check ((select has_profile()) and actor_id = auth.uid());

-- 5. Minor 3: the random send gap never exceeds 300 s (invariant 90-300 s); the engine clamps too.
-- One statement so the existing max_gap_s >= min_gap_s check holds for every row.
update mailboxes set max_gap_s = 300, min_gap_s = least(min_gap_s, 300) where max_gap_s > 300;
alter table mailboxes add constraint mailboxes_max_gap_le_300 check (max_gap_s <= 300);
