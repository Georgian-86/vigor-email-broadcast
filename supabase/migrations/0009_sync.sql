-- Phase 2: reply & bounce sync state, circuit-breaker window (docs/superpowers/plans/2026-12-07-phase2-sync-attachments.md).

-- Review Minor 7: tables created later in public are not auto-granted to the Data API roles.
-- Each migration grants what a new table needs explicitly. The same holds for functions: a
-- function added later and called through withUser needs `grant execute ... to authenticated`,
-- or it fails with 42501 (permission denied) at runtime.
alter default privileges in schema public revoke all on tables from public, anon, authenticated;
alter default privileges in schema public revoke all on sequences from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

alter table mailboxes
  add column last_synced_at timestamptz,
  -- Error code only, never a message (Gmail errors can echo addresses).
  add column sync_error text,
  add column sync_lease_until timestamptz,
  add column breaker_reset_at timestamptz;

alter table messages add column bounced_at timestamptz;
create index messages_bounced_idx on messages (mailbox_id, bounced_at) where bounced_at is not null;
-- Sync matches inbound threads to what this mailbox sent or drafted.
create index messages_thread_idx on messages (mailbox_id, gmail_thread_id) where gmail_thread_id is not null;

-- One row per inbound Gmail message the sync has acted on (S9). Ids and a kind only: no subjects,
-- no addresses. Pruned after 30 days by the sync itself.
create table sync_processed (
  mailbox_id uuid not null references mailboxes (id) on delete cascade,
  gmail_message_id text not null,
  kind text not null check (kind in ('reply', 'auto_reply', 'bounce_hard', 'bounce_soft', 'unsubscribe', 'ignored', 'unparsed')),
  processed_at timestamptz not null default now(),
  primary key (mailbox_id, gmail_message_id)
);
create index sync_processed_age_idx on sync_processed (processed_at);
alter table sync_processed enable row level security;
revoke all on sync_processed from public, anon, authenticated;
grant all on sync_processed to service_role;
