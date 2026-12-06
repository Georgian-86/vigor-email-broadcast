-- "Connect my Gmail": per-user OAuth as an alternative to domain-wide delegation.
-- Non-secret state lives on mailboxes (admin-writable only, so reps cannot flip it);
-- the encrypted refresh token lives in schema `private`, reachable only by service_role.

alter table mailboxes
  add column auth_mode text not null default 'dwd' check (auth_mode in ('dwd', 'oauth')),
  add column oauth_status text check (oauth_status in ('connected', 'needs_reconnect')),
  add column oauth_error text,
  add column oauth_connected_at timestamptz,
  add constraint mailboxes_oauth_status_requires_oauth check (auth_mode = 'oauth' or oauth_status is null);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table private.mailbox_oauth_tokens (
  mailbox_id uuid primary key references public.mailboxes (id) on delete cascade,
  google_sub text not null,
  refresh_token_enc text not null,
  scopes text[] not null,
  connected_by uuid not null references public.profiles (id),
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- RLS on with zero policies: even a role that gains a table grant sees nothing.
alter table private.mailbox_oauth_tokens enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;
grant all on private.mailbox_oauth_tokens to service_role;
-- Future tables in this schema are not auto-granted to the API roles either.
alter default privileges in schema private revoke all on tables from public, anon, authenticated;
