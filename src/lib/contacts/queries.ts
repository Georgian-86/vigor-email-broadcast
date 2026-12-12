import { withService, withUser } from "@/lib/db/server";

export const CONTACTS_PAGE_SIZE = 50;

export interface ContactListRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  created_at: Date;
  /** Latest real send to this address from any rep's campaign (set by the engine; dry runs never set it). */
  last_contacted_at: Date | null;
  /** Full name of the rep who owned that campaign, or their email when unnamed. */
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
    const { rows } = await c.query<Omit<ContactListRow, "last_contacted_by_name"> & { last_contacted_by: string | null }>(
      `select c.id, c.email, c.first_name, c.last_name, c.company, c.created_at,
              c.last_contacted_at, c.last_contacted_by
         from contacts c where ${where}
        order by c.created_at desc, c.email limit $2 offset $3`,
      [like, CONTACTS_PAGE_SIZE, offset],
    );
    return { total, rows };
  });

  // Profiles are readable only by their owner under RLS, so rep names come from the service role,
  // limited to the reps named on this page (same approach as the import preview).
  const repIds = [...new Set(found.rows.map((r) => r.last_contacted_by).filter((id): id is string => !!id))];
  const names = repIds.length
    ? await withService(async (c) => {
        const { rows } = await c.query<{ id: string; name: string }>(
          "select id, coalesce(nullif(btrim(full_name), ''), email) as name from profiles where id = any($1::uuid[])",
          [repIds],
        );
        return new Map(rows.map((r) => [r.id, r.name]));
      })
    : new Map<string, string>();

  return {
    total: found.total,
    rows: found.rows.map(({ last_contacted_by, ...r }) => ({
      ...r,
      last_contacted_by_name: last_contacted_by ? (names.get(last_contacted_by) ?? null) : null,
    })),
  };
}
