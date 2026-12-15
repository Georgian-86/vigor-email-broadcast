import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { CONTACTS_PAGE_SIZE, listContacts } from "@/lib/contacts/queries";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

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
  await pool.query("truncate events, suppressions, messages, campaign_contacts, campaigns, mailboxes, contacts restart identity cascade");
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

  it("carries each contact's status for the list's Status column (simple UI Task 6)", async () => {
    const id = await addContact("replied@acme.com");
    await addContact("fresh@acme.com");
    await pool.query("update contacts set status = 'replied' where id = $1", [id]);
    const { rows } = await listContacts(rita, 1, "");
    expect(Object.fromEntries(rows.map((r) => [r.email, r.status]))).toEqual({
      "replied@acme.com": "replied",
      "fresh@acme.com": "new",
    });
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

  /** One campaign of `owner` on a mailbox, one message to `contactId` with the given status. */
  const message = async (owner: string, contactId: string, status: string, sentAt: string | null) => {
    const mb =
      (await pool.query<{ id: string }>("select id from mailboxes where owner_id = $1", [owner])).rows[0]?.id ??
      (await createMailbox(owner));
    const camp = (
      await pool.query<{ id: string }>(
        "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', 'running') returning id",
        [owner, mb, `c-${Math.random()}`],
      )
    ).rows[0].id;
    const cc = (
      await pool.query<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
        [camp, contactId],
      )
    ).rows[0].id;
    await pool.query(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at) values ($1, 0, $2, now(), $3, $4)",
      [cc, mb, status, sentAt],
    );
  };

  it("review I3: last contacted is the latest 'sent' message to the address across the team, with its sender", async () => {
    const id = await addContact("lead@acme.com");
    await message(sam, id, "sent", "2026-12-01T09:00:00Z");
    await message(rita, id, "sent", "2026-12-11T15:00:00Z");
    // Sam cannot read Rita's campaigns, messages or profile under RLS, yet sees the team-wide answer.
    const [row] = (await listContacts(sam, 1, "lead")).rows;
    expect(row.last_contacted_at?.toISOString()).toBe("2026-12-11T15:00:00.000Z");
    expect(row.last_contacted_by_name).toBe("Rita Rep");
    // Falls back to the email when the rep has no name.
    await message(sam, id, "sent", "2026-12-12T08:00:00Z");
    expect((await listContacts(rita, 1, "lead")).rows[0].last_contacted_by_name).toBe("sam@vigor.test");
  });

  it("review I3: drafts, queued, failed, unknown and cancelled messages do not count; contacts.last_contacted_* is ignored", async () => {
    const id = await addContact("draft@acme.com");
    for (const status of ["drafted", "queued", "failed", "unknown", "cancelled"]) {
      await message(rita, id, status, status === "drafted" ? "2026-12-11T15:00:00Z" : null);
    }
    // The engine sets these on drafts too; the list must not use them.
    await pool.query("update contacts set last_contacted_at = now(), last_contacted_by = $2 where id = $1", [id, rita]);
    const [row] = (await listContacts(sam, 1, "draft")).rows;
    expect(row.last_contacted_at).toBeNull();
    expect(row.last_contacted_by_name).toBeNull();
  });
});
