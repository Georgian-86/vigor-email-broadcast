-- Template guards (rulings R25, R28). The app validates the same caps; these hold even for writes
-- that go around it. octet_length counts UTF-8 bytes, matching validateTemplate's 20 KB limit.
alter table templates
  add constraint templates_subject_len check (char_length(subject) <= 300),
  add constraint templates_body_text_len check (octet_length(body_text) <= 20480),
  add constraint templates_body_html_len check (body_html is null or octet_length(body_html) <= 20480);

-- A campaign step may only use a template owned by the campaign's owner, so an admin cannot attach
-- their own (or a third rep's) template to a rep's campaign. templates RLS also applies inside the
-- subquery, so the actor must be able to see the template too.
drop policy campaign_steps_all on campaign_steps;
create policy campaign_steps_all on campaign_steps for all to authenticated
  using (exists (select 1 from campaigns c where c.id = campaign_id))
  with check (
    exists (
      select 1
        from campaigns c
        join templates t on t.id = template_id
       where c.id = campaign_id and t.owner_id = c.owner_id
    )
  );
