-- Core schema (docs/02-architecture.md section 3). Enums are text + check constraints.
-- gen_random_uuid() is built in since Postgres 13.

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  email text not null,
  full_name text,
  role text not null default 'rep' check (role in ('rep', 'admin'))
);

create table mailboxes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (email = lower(btrim(email))),
  owner_id uuid not null references profiles (id),
  status text not null default 'warming' check (status in ('warming', 'active', 'paused')),
  warmup_started_on date,
  max_daily int not null default 100 check (max_daily > 0 and max_daily <= 100),
  min_gap_s int not null default 90 check (min_gap_s >= 0),
  max_gap_s int not null default 300,
  next_send_at timestamptz,
  paused_reason text,
  check (max_gap_s >= min_gap_s)
);
create index mailboxes_owner_idx on mailboxes (owner_id);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (email = lower(btrim(email))),
  first_name text,
  last_name text,
  company text,
  domain text,
  custom jsonb not null default '{}',
  status text not null default 'new'
    check (status in ('new', 'contacted', 'replied', 'bounced', 'unsubscribed')),
  last_contacted_at timestamptz,
  last_contacted_by uuid references profiles (id)
);
create index contacts_domain_idx on contacts (domain);

create table suppressions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('email', 'domain')),
  value text not null check (value = lower(btrim(value))),
  reason text not null
    check (reason in ('unsubscribe', 'bounce', 'complaint', 'manual', 'client', 'competitor')),
  created_by uuid references profiles (id),
  unique (kind, value)
);

create table templates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references profiles (id),
  name text not null,
  subject text not null,
  body_text text not null,
  body_html text
);
create index templates_owner_idx on templates (owner_id);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_id uuid not null references profiles (id),
  mailbox_id uuid not null references mailboxes (id),
  name text not null,
  mode text not null default 'draft' check (mode in ('draft', 'send')),
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'running', 'paused', 'completed', 'cancelled')),
  timezone text not null default 'UTC',
  window_start time not null default '09:00',
  window_end time not null default '17:00',
  send_days int[] not null default '{1,2,3,4,5}'
    check (send_days <@ array[1, 2, 3, 4, 5, 6, 7]),
  start_at timestamptz
);
create index campaigns_owner_idx on campaigns (owner_id);
create index campaigns_mailbox_idx on campaigns (mailbox_id);

create table campaign_steps (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  step_no int not null check (step_no between 0 and 3),
  template_id uuid not null references templates (id),
  delay_days int not null default 0 check (delay_days >= 0),
  unique (campaign_id, step_no)
);

create table attachments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  storage_path text not null,
  filename text not null,
  mime text not null,
  size_bytes bigint not null check (size_bytes >= 0)
);
create index attachments_campaign_idx on attachments (campaign_id);

create table campaign_contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  contact_id uuid not null references contacts (id),
  vars jsonb not null default '{}',
  status text not null default 'active'
    check (status in ('active', 'replied', 'bounced', 'unsubscribed', 'completed', 'skipped')),
  gmail_thread_id text,
  unique (campaign_id, contact_id)
);
create index campaign_contacts_contact_idx on campaign_contacts (contact_id);

create table messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  campaign_contact_id uuid not null references campaign_contacts (id) on delete cascade,
  step_no int not null check (step_no between 0 and 3),
  mailbox_id uuid not null references mailboxes (id),
  due_at timestamptz not null,
  status text not null default 'queued'
    check (status in ('queued', 'sending', 'sent', 'drafted', 'failed', 'cancelled', 'unknown')),
  gmail_message_id text,
  gmail_thread_id text,
  rfc822_message_id text,
  subject text,
  sent_at timestamptz,
  error text,
  claimed_at timestamptz,
  attempt int not null default 0,
  unique (campaign_contact_id, step_no)
);
create index messages_queue_idx on messages (mailbox_id, due_at) where status = 'queued';
create index messages_sent_idx on messages (mailbox_id, sent_at) where status in ('sent', 'drafted');
create index messages_sending_idx on messages (claimed_at) where status = 'sending';

create table events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null,
  actor_id uuid references profiles (id),
  entity text not null,
  entity_id uuid,
  payload jsonb not null default '{}'
);
create index events_entity_idx on events (entity, entity_id);
create index events_type_idx on events (type, created_at);

-- First sign-in creates a rep profile.
create function handle_new_user() returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into profiles (id, email, full_name, role)
  values (
    new.id,
    lower(btrim(new.email)),
    new.raw_user_meta_data ->> 'full_name',
    'rep'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
