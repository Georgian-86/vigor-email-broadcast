import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CONTACTS_PAGE_SIZE, listContacts } from "@/lib/contacts/queries";
import { closeDb, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let rep: string;

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});
beforeEach(async () => {
  await pool.query("delete from contacts; delete from profiles; delete from auth.users");
  rep = await createUser("rep@vigor.test");
  await pool.query("update profiles set full_name = 'Rita Rep' where id = $1", [rep]);
  await pool.query(
    `insert into contacts (email, first_name, company, status, last_contacted_at, last_contacted_by) values
       ('asha@acme.com', 'Asha', 'Acme', 'replied', now() - interval '1 day', $1),
       ('bo@globex.com', 'Bo', 'Globex', 'bounced', now() - interval '2 days', $1),
       ('cy@50pct.com', 'Cy', '50% Off Ltd', 'new', null, null)`,
    [rep],
  );
});

describe("listContacts", () => {
  it("a rep sees the whole team registry, most recently contacted first, with who contacted them", async () => {
    const r = await listContacts(rep);
    expect(r.total).toBe(3);
    expect(r.rows.map((x) => x.email)).toEqual(["asha@acme.com", "bo@globex.com", "cy@50pct.com"]);
    expect(r.rows[0].last_contacted_by).toBe("Rita Rep");
    expect(r.counts).toEqual({ new: 1, contacted: 0, replied: 1, bounced: 1, unsubscribed: 0 });
  });

  it("filters by status and searches email, company and name case-insensitively", async () => {
    expect((await listContacts(rep, { status: "bounced" })).rows.map((x) => x.email)).toEqual(["bo@globex.com"]);
    expect((await listContacts(rep, { q: "ACME" })).total).toBe(1);
    expect((await listContacts(rep, { q: "bo" })).rows[0].email).toBe("bo@globex.com");
  });

  it("LIKE wildcards in the search are literal", async () => {
    expect((await listContacts(rep, { q: "50%" })).rows.map((x) => x.email)).toEqual(["cy@50pct.com"]);
    expect((await listContacts(rep, { q: "_" })).total).toBe(0); // no underscore anywhere
  });

  it("an unknown status filter is ignored; pages hold CONTACTS_PAGE_SIZE rows", async () => {
    expect((await listContacts(rep, { status: "nope" as never })).total).toBe(3);
    await pool.query(
      `insert into contacts (email) select 'p' || g || '@bulk.test' from generate_series(1, ${CONTACTS_PAGE_SIZE + 5}) g`,
    );
    expect((await listContacts(rep, { page: 1 })).rows).toHaveLength(CONTACTS_PAGE_SIZE);
    expect((await listContacts(rep, { page: 2 })).rows).toHaveLength(8);
  });
});
