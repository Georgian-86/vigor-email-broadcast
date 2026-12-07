import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

describe("0009 sync schema", () => {
  it("sync_processed is invisible to anon and authenticated", async () => {
    const { rows } = await pool.query(
      `select has_table_privilege('anon','sync_processed','select') as anon,
              has_table_privilege('authenticated','sync_processed','select') as authed`,
    );
    expect(rows[0]).toEqual({ anon: false, authed: false });
  });

  it("public default privileges grant nothing to anon/authenticated (review Minor 7)", async () => {
    // Plain Postgres has no such grants to begin with; on Supabase this revokes the platform's
    // default grants for tables created by the migration role. Check the stored default ACL.
    const { rows } = await pool.query<{ acl: string | null }>(
      `select d.defaclacl::text as acl from pg_default_acl d
         join pg_namespace n on n.oid = d.defaclnamespace
        where n.nspname = 'public' and d.defaclrole = current_user::regrole`,
    );
    for (const r of rows) expect(r.acl ?? "").not.toMatch(/(^|[{,])(anon|authenticated)=/);
  });

  it("(mailbox, gmail message) is unique and kind is constrained", async () => {
    const mb = await createMailbox(await createUser("rep@vigor.test"));
    await pool.query("insert into sync_processed (mailbox_id, gmail_message_id, kind) values ($1, 'g1', 'reply')", [mb]);
    const again = await pool.query(
      "insert into sync_processed (mailbox_id, gmail_message_id, kind) values ($1, 'g1', 'reply') on conflict do nothing returning 1",
      [mb],
    );
    expect(again.rowCount).toBe(0);
    await expect(
      pool.query("insert into sync_processed (mailbox_id, gmail_message_id, kind) values ($1, 'g2', 'nope')", [mb]),
    ).rejects.toMatchObject({ code: "23514" });
  });
});
