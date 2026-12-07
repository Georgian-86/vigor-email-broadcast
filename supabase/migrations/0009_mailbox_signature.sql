-- "Use my Gmail signature": the rep's Gmail signature, imported (gmail.readonly, sendAs.get) and
-- cleaned server-side (src/lib/gmail/signature-policy.ts: no images, limited inline styles).
-- Additive only. mailboxes stays admin-writable under RLS; reps change these four columns only
-- through server actions that check ownership and write nothing else.

alter table mailboxes
  add column signature_html text,
  add column signature_text text,
  add column signature_synced_at timestamptz,
  add column signature_enabled boolean not null default false,
  -- Same 10 KB cap the cleaner enforces, as a backstop for writes from outside the app.
  add constraint mailboxes_signature_html_size check (octet_length(signature_html) <= 10240);
