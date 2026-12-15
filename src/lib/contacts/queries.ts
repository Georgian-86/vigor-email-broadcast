import { withService, withUser } from "@/lib/db/server";
import type { ContactStatus } from "@/lib/db/types";

export const CONTACTS_PAGE_SIZE = 50;

export interface ContactListRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  /** Team-wide state of the address (not emailed yet, emailed, replied, bounced, unsubscribed). */
  status: ContactStatus;
  created_at: Date;
  /** sent_at of the latest message with status 'sent' to this contact, from any rep's campaign. */
  last_contacted_at: Date | null;
  /** Full name of the rep whose campaign sent it, or their email when unnamed. */
  last_contacted_by_name: string | null;
}

/**
 * The /contacts list. Contacts are one team-wide pool (email is unique across the team), read as the
 * user so RLS applies. Search is a server-side, case-insensitive substring match on email, first
 * name, last name, "first last" and company; `%` and `_` are literal. 50 rows per page, newest first.
 */
export async function listContacts(
  userId: string,
  page: number,
  search: string,
): Promise<{ rows: ContactListRow[]; total: number }> {
  const like = `%${search.trim().replace(/[\\%_]/g, "\\$&")}%`;
  const offset = Math.max(0, Math.floor(page) - 1) * CONTACTS_PAGE_SIZE;
  const where = `($1 = '%%' or c.email ilike $1 or c.first_name ilike $1 or c.last_name ilike $1
                 or concat_ws(' ', c.first_name, c.last_name) ilike $1 or c.company ilike $1)`;
  const found = await withUser(userId, async (c) => {
    const total = (
      await c.query<{ n: number }>(`select count(*)::int as n from contacts c where ${where}`, [like])
    ).rows[0].n;
    const { rows } = await c.query<Omit<ContactListRow, "last_contacted_at" | "last_contacted_by_name">>(
      `select c.id, c.email, c.first_name, c.last_name, c.company, c.status, c.created_at
         from contacts c where ${where}
        order by c.created_at desc, c.email limit $2 offset $3`,
      [like, CONTACTS_PAGE_SIZE, offset],
    );
    return { total, rows };
  });
  if (!found.rows.length) return { total: found.total, rows: [] };

  // Review I3: the latest message actually sent (status 'sent', never drafts) to each contact on this
  // page, across the team. Other reps' campaigns, messages and profiles are hidden under RLS, so this
  // read uses the service role, limited to this page's contact ids, and returns a date and a name only.
  const last = await withService(async (c) => {
    const { rows } = await c.query<{ contact_id: string; sent_at: Date; by_name: string }>(
      `select distinct on (cc.contact_id) cc.contact_id, m.sent_at,
              coalesce(nullif(btrim(p.full_name), ''), p.email) as by_name
         from messages m
         join campaign_contacts cc on cc.id = m.campaign_contact_id
         join campaigns ca on ca.id = cc.campaign_id
         join profiles p on p.id = ca.owner_id
        where m.status = 'sent' and m.sent_at is not null and cc.contact_id = any($1::uuid[])
        order by cc.contact_id, m.sent_at desc`,
      [found.rows.map((r) => r.id)],
    );
    return new Map(rows.map((r) => [r.contact_id, r]));
  });

  return {
    total: found.total,
    rows: found.rows.map((r) => ({
      ...r,
      last_contacted_at: last.get(r.id)?.sent_at ?? null,
      last_contacted_by_name: last.get(r.id)?.by_name ?? null,
    })),
  };
}
