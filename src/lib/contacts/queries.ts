import { withUser } from "@/lib/db/server";
import type { ContactStatus } from "@/lib/db/types";

/** The team-wide contact registry (the dedupe source), read as the signed-in user under RLS. */

export const CONTACTS_PAGE_SIZE = 50;
export const CONTACT_STATUSES: ContactStatus[] = ["new", "contacted", "replied", "bounced", "unsubscribed"];

export interface ContactListRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  status: ContactStatus;
  last_contacted_at: Date | null;
  last_contacted_by: string | null;
}

export interface ContactList {
  rows: ContactListRow[];
  /** Rows matching the search and status filter. */
  total: number;
  /** Every contact by status, ignoring the filters (for the filter tabs). */
  counts: Record<ContactStatus, number>;
}

export interface ContactFilter {
  q?: string;
  status?: ContactStatus;
  page?: number;
}

/** Escapes LIKE wildcards so a search for "50%" matches literally. */
const likeEscape = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

export function listContacts(userId: string, f: ContactFilter = {}): Promise<ContactList> {
  const q = (f.q ?? "").trim().slice(0, 200);
  const status = f.status && CONTACT_STATUSES.includes(f.status) ? f.status : null;
  const page = Number.isInteger(f.page) && (f.page as number) > 0 ? (f.page as number) : 1;
  const pattern = q ? `%${likeEscape(q.toLowerCase())}%` : null;
  return withUser(userId, async (c) => {
    const where = `($1::text is null or c.email like $1 or lower(coalesce(c.company, '')) like $1
                     or lower(coalesce(c.first_name, '') || ' ' || coalesce(c.last_name, '')) like $1)
                   and ($2::text is null or c.status = $2)`;
    const { rows } = await c.query<ContactListRow>(
      `select c.id, c.email, c.first_name, c.last_name, c.company, c.status, c.last_contacted_at,
              coalesce(p.full_name, p.email) as last_contacted_by
         from contacts c left join profiles p on p.id = c.last_contacted_by
        where ${where}
        order by c.last_contacted_at desc nulls last, c.created_at desc, c.id
        limit ${CONTACTS_PAGE_SIZE} offset $3`,
      [pattern, status, (page - 1) * CONTACTS_PAGE_SIZE],
    );
    const total = (await c.query<{ n: number }>(`select count(*)::int as n from contacts c where ${where}`, [pattern, status]))
      .rows[0].n;
    const counts = Object.fromEntries(CONTACT_STATUSES.map((s) => [s, 0])) as Record<ContactStatus, number>;
    for (const r of (await c.query<{ status: ContactStatus; n: number }>(
      "select status, count(*)::int as n from contacts group by status",
    )).rows) {
      counts[r.status] = r.n;
    }
    return { rows, total, counts };
  });
}
