import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CONTACTS_PAGE_SIZE, listContacts } from "@/lib/contacts/queries";
import { closeDb, createUser, resetDb } from "../helpers/db";

// Task 11 B: /contacts list. Contacts are one team-wide pool (0001 email unique, 0007 RLS: any
// signed-in profile reads them); reads run under withUser so RLS applies.
let pool: Pool;
let rita: string;
let sam: string;

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});
beforeEach(async () => {
  await pool.query("truncate events, suppressions, mailboxes, contacts restart identity cascade");
  await pool.query("delete from profiles");
  await pool.query("delete from auth.users");
  rita = await createUser("rita@vigor.test");
  sam = await createUser("sam@vigor.test");
  await pool.query("update profiles set full_name = 'Rita Rep' where id = $1", [rita]);
});

const addContact = async (email: string, over: { first?: string; last?: string; company?: string; created?: string } = {}) =>
  (
    await pool.query<{ id: string }>(
      `insert into contacts (email, first_name, last_name, company, created_at)
       values ($1, $2, $3, $4, coalesce($5::timestamptz, now())) returning id`,
      [email, over.first ?? null, over.last ?? null, over.company ?? null, over.created ?? null],
    )
  ).rows[0].id;

describe("listContacts", () => {
  it("lists contacts newest first with name, company and added date", async () => {
    await addContact("old@acme.com", { first: "Olga", last: "Old", company: "Acme", created: "2026-12-01T00:00:00Z" });
    await addContact("new@beta.io", { first: "Ned", company: "Beta", created: "2026-12-10T00:00:00Z" });
    const { rows, total } = await listContacts(rita, 1, "");
    expect(total).toBe(2);
    expect(rows.map((r) => r.email)).toEqual(["new@beta.io", "old@acme.com"]);
    expect(rows[1]).toMatchObject({ first_name: "Olga", last_name: "Old", company: "Acme", last_contacted_at: null, last_contacted_by_name: null });
    expect(rows[1].created_at).toBeInstanceOf(Date);
  });

  it("RLS: runs as the user, so an account without a profile sees nothing", async () => {
    await addContact("a@acme.com");
    expect((await listContacts(rita, 1, "")).total).toBe(1);
    expect((await listContacts(sam, 1, "")).total).toBe(1);
    const stranger = "00000000-0000-4000-8000-000000000003";
    expect(await listContacts(stranger, 1, "")).toEqual({ rows: [], total: 0 });
  });

  it("searches email, first and last name (also together) and company, case-insensitively", async () => {
    await addContact("maya@acme.com", { first: "Maya", last: "Chen", company: "Acme Corp" });
    await addContact("bob@zeta.io", { first: "Bob", last: "Stone", company: "Zeta" });
    await addContact("x_y@other.org");
    const emails = async (q: string) => (await listContacts(rita, 1, q)).rows.map((r) => r.email);
    expect(await emails("ACME")).toEqual(["maya@acme.com"]);
    expect(await emails("stone")).toEqual(["bob@zeta.io"]);
    expect(await emails("maya chen")).toEqual(["maya@acme.com"]);
    expect(await emails("zeta.io")).toEqual(["bob@zeta.io"]);
    // % and _ are literal, not wildcards.
    expect(await emails("_")).toEqual(["x_y@other.org"]);
    expect(await emails("%")).toEqual([]);
  });

  it("paginates 50 per page", async () => {
    expect(CONTACTS_PAGE_SIZE).toBe(50);
    await pool.query(
      `insert into contacts (email, created_at)
       select 'p' || g || '@acme.com', now() - (g || ' minutes')::interval from generate_series(1, 55) g`,
    );
    const p1 = await listContacts(rita, 1, "");
    const p2 = await listContacts(rita, 2, "");
    expect(p1.total).toBe(55);
    expect(p1.rows).toHaveLength(50);
    expect(p2.rows).toHaveLength(5);
    expect(p1.rows[0].email).toBe("p1@acme.com");
    expect(p2.rows.at(-1)?.email).toBe("p55@acme.com");
  });

  it("shows when the address was last contacted across the team, and by whom", async () => {
    const id = await addContact("lead@acme.com");
    // Set by the engine on a real (non-dry-run) send from any rep's campaign.
    await pool.query("update contacts set status = 'contacted', last_contacted_at = '2026-12-11T15:00:00Z', last_contacted_by = $2 where id = $1", [
      id,
      rita,
    ]);
    // Sam cannot read Rita's profile under RLS, yet sees who contacted the address.
    const [row] = (await listContacts(sam, 1, "lead")).rows;
    expect(row.last_contacted_at?.toISOString()).toBe("2026-12-11T15:00:00.000Z");
    expect(row.last_contacted_by_name).toBe("Rita Rep");
    // Falls back to the email when the rep has no name.
    await pool.query("update contacts set last_contacted_by = $2 where id = $1", [id, sam]);
    expect((await listContacts(rita, 1, "lead")).rows[0].last_contacted_by_name).toBe("sam@vigor.test");
  });
});
