-- Row level security + explicit table privileges.
-- Engine routes use service_role (BYPASSRLS) and never run in the browser.

create function is_admin() returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;
revoke execute on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated, service_role;

alter table profiles enable row level security;
alter table mailboxes enable row level security;
alter table contacts enable row level security;
alter table suppressions enable row level security;
alter table templates enable row level security;
alter table campaigns enable row level security;
alter table campaign_steps enable row level security;
alter table attachments enable row level security;
alter table campaign_contacts enable row level security;
alter table messages enable row level security;
alter table events enable row level security;

-- Start from nothing for API roles, then grant only what policies need.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

grant select on profiles, mailboxes, contacts, suppressions, messages to authenticated;
grant update (full_name) on profiles to authenticated;
grant insert, update, delete on mailboxes, contacts, suppressions to authenticated;
grant select, insert, update, delete on
  templates, campaigns, campaign_steps, attachments, campaign_contacts to authenticated;
grant insert, update, delete on messages to authenticated;
grant select, insert on events to authenticated; -- insert-only: no update/delete grant

-- profiles: own row or admin. Role changes happen via service role only.
create policy profiles_select on profiles for select to authenticated
  using (id = auth.uid() or is_admin());
create policy profiles_update on profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- mailboxes: reps read own; admin manages.
create policy mailboxes_select on mailboxes for select to authenticated
  using (owner_id = auth.uid() or is_admin());
create policy mailboxes_admin_write on mailboxes for all to authenticated
  using (is_admin()) with check (is_admin());

-- contacts / suppressions: team-wide read, admin write.
create policy contacts_select on contacts for select to authenticated using (true);
create policy contacts_admin_write on contacts for all to authenticated
  using (is_admin()) with check (is_admin());
create policy suppressions_select on suppressions for select to authenticated using (true);
create policy suppressions_admin_write on suppressions for all to authenticated
  using (is_admin()) with check (is_admin());

-- templates / campaigns: owner or admin.
create policy templates_all on templates for all to authenticated
  using (owner_id = auth.uid() or is_admin())
  with check (owner_id = auth.uid() or is_admin());

create policy campaigns_all on campaigns for all to authenticated
  using (owner_id = auth.uid() or is_admin())
  with check (
    (owner_id = auth.uid() or is_admin())
    and exists (
      select 1 from mailboxes m
      where m.id = mailbox_id and (m.owner_id = auth.uid() or is_admin())
    )
  );

-- Children inherit access from their campaign (campaigns RLS applies inside the subquery).
create policy campaign_steps_all on campaign_steps for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id))
  with check (exists (select 1 from campaigns c where c.id = campaign_id));
create policy attachments_all on attachments for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id))
  with check (exists (select 1 from campaigns c where c.id = campaign_id));
create policy campaign_contacts_all on campaign_contacts for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id))
  with check (exists (select 1 from campaigns c where c.id = campaign_id));

-- messages: reps read their own campaigns' messages; only admin writes (engine uses service role).
create policy messages_select on messages for select to authenticated
  using (exists (
    select 1 from campaign_contacts cc
    join campaigns c on c.id = cc.campaign_id
    where cc.id = campaign_contact_id
  ));
create policy messages_admin_write on messages for all to authenticated
  using (is_admin()) with check (is_admin());

-- events: insert-only for non-service roles; read own (or all as admin).
create policy events_select on events for select to authenticated
  using (actor_id = auth.uid() or is_admin());
create policy events_insert on events for insert to authenticated
  with check (actor_id = auth.uid());
