-- Attachments hardening (Phase 2 review C1, M6).
--
-- Reps must not write attachment rows directly through the Data API: that would skip the
-- server-side size and content checks, the draft-only rule and the scheduling acknowledgement.
-- Rows are now written only by the app (service role) after confirmAttachment/removeAttachment
-- have checked the campaign under the rep's own RLS. Reps keep read access to their campaigns'
-- rows.
revoke insert, update, delete on attachments from authenticated;
drop policy if exists attachments_all on attachments;
create policy attachments_select on attachments for select to authenticated
  using ((select has_profile()) and exists (select 1 from campaigns c where c.id = campaign_id));

-- Only rows the upload flow can produce: `<campaign_id>/<uuid>`, 1 byte to 10 MB, the four types.
alter table attachments
  add constraint attachments_path_shape check (
    storage_path ~ ('^' || campaign_id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
  ),
  add constraint attachments_size_range check (size_bytes between 1 and 10485760),
  add constraint attachments_mime_allowed check (
    mime in ('application/pdf', 'image/png', 'image/jpeg',
             'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  );

-- A campaign never returns to draft once it has left it. Attachments (and setup) may change only
-- while a campaign is a draft, so without this a rep could reopen a scheduled campaign through the
-- Data API, add files and schedule it again past the acknowledgement. No app path does this.
create or replace function campaigns_no_return_to_draft() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.status <> 'draft' and new.status = 'draft' then
    raise exception 'a campaign cannot return to draft' using errcode = 'check_violation';
  end if;
  return new;
end
$$;
revoke execute on function campaigns_no_return_to_draft() from public, anon, authenticated;

drop trigger if exists campaigns_no_return_to_draft on campaigns;
create trigger campaigns_no_return_to_draft before update of status on campaigns
  for each row execute function campaigns_no_return_to_draft();
