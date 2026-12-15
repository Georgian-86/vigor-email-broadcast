-- CC and BCC for campaign emails (owner request 2026-12-15). Additive and prod-safe; safe to re-run.
--
-- The rep types the addresses by hand (mostly internal teammates). They belong to a round, i.e. a
-- batch of contacts: the wizard sets them for the first batch, and adding contacts later offers
-- them again (prefilled with the last ones) to keep, edit or clear for the new batch only.
--   campaigns.cc / bcc          the campaign's latest CC and BCC (what the next batch starts from).
--   campaign_contacts.cc / bcc  the CC and BCC of that contact's round, stamped when the round is
--                               queued (scheduleCampaign, addContactsToCampaign). Null = not stamped
--                               yet (a draft) or a row from before this migration: sent with none.
-- Every email of a round carries its CC and BCC: the first email and every follow-up, sent or saved
-- as a Gmail draft. Before each send the engine leaves out the contact's own address and any
-- address that is suppressed then.
--
-- Shape (the app checks the same first, src/lib/campaign/copy-recipients.ts): at most 5 per field,
-- lower-cased and trimmed, one bare address each, no duplicates, no address in both fields.
-- Refusing the sending mailbox itself is app-level only (it needs the mailbox row).

create or replace function campaign_copy_ok(list text[]) returns boolean
language sql immutable
as $$
  select cardinality(list) <= 5
     and coalesce((select bool_and(
                     a = lower(btrim(a))
                     and a ~ '^[^[:space:]@<>,;"]+@[^[:space:]@<>,;"]+\.[^[:space:]@<>,;"]+$'
                     and length(a) <= 254)
                    from unnest(list) as a), true)
     and (select count(distinct a) from unnest(list) as a) = cardinality(list)
$$;

alter table campaigns add column if not exists cc text[] not null default '{}';
alter table campaigns add column if not exists bcc text[] not null default '{}';

alter table campaigns drop constraint if exists campaigns_cc_ok;
alter table campaigns add constraint campaigns_cc_ok check (campaign_copy_ok(cc));
alter table campaigns drop constraint if exists campaigns_bcc_ok;
alter table campaigns add constraint campaigns_bcc_ok check (campaign_copy_ok(bcc));
alter table campaigns drop constraint if exists campaigns_copy_disjoint;
alter table campaigns add constraint campaigns_copy_disjoint check (not (cc && bcc));

alter table campaign_contacts add column if not exists cc text[];
alter table campaign_contacts add column if not exists bcc text[];

alter table campaign_contacts drop constraint if exists campaign_contacts_cc_ok;
alter table campaign_contacts add constraint campaign_contacts_cc_ok check (cc is null or campaign_copy_ok(cc));
alter table campaign_contacts drop constraint if exists campaign_contacts_bcc_ok;
alter table campaign_contacts add constraint campaign_contacts_bcc_ok check (bcc is null or campaign_copy_ok(bcc));
alter table campaign_contacts drop constraint if exists campaign_contacts_copy_disjoint;
alter table campaign_contacts add constraint campaign_contacts_copy_disjoint check (not coalesce(cc && bcc, false));
