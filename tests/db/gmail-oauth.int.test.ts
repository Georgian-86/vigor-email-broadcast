import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Pool, PoolClient } from "pg";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;

beforeEach(async () => {
  pool = await resetDb();
});

afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

/** Runs fn as `authenticated` with the given JWT subject, like withUser / PostgREST. */
async function asUser<T>(sub: string, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role authenticated");
    await c.query(
      "select set_config('request.jwt.claims', json_build_object('sub', $1::text, 'role', 'authenticated')::text, true)",
      [sub],
    );
    return await fn(c);
  } finally {
    await c.query("rollback").catch(() => undefined);
    c.release();
  }
}

async function seedToken(mailboxId: string, ownerId: string): Promise<void> {
  await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'connected' where id = $1", [mailboxId]);
  await pool.query(
    `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
     values ($1, 'sub-1', 'v1.x.y.z', array['openid'], $2)`,
    [mailboxId, ownerId],
  );
}

describe("0008 gmail oauth", () => {
  it("authenticated cannot select private.mailbox_oauth_tokens", async () => {
    const rep = await createUser("rep@vigor.test");
    const admin = await createUser("admin@vigor.test", "admin");
    const mb = await createMailbox(rep);
    await seedToken(mb, rep);
    for (const sub of [rep, admin]) {
      await expect(
        asUser(sub, (c) => c.query("select refresh_token_enc from private.mailbox_oauth_tokens")),
      ).rejects.toMatchObject({ code: "42501" });
    }
  });

  it("anon has no usage on schema private", async () => {
    const { rows } = await pool.query(
      `select has_schema_privilege('anon','private','usage') as anon,
              has_schema_privilege('authenticated','private','usage') as authed`,
    );
    expect(rows[0]).toEqual({ anon: false, authed: false });
  });

  it("rep cannot set oauth_status on own mailbox", async () => {
    const rep = await createUser("rep@vigor.test");
    const mb = await createMailbox(rep);
    await pool.query("update mailboxes set auth_mode = 'oauth' where id = $1", [mb]);
    const res = await asUser(rep, (c) =>
      c.query("update mailboxes set oauth_status = 'connected' where id = $1", [mb]),
    );
    expect(res.rowCount).toBe(0);
    const { rows } = await pool.query("select oauth_status from mailboxes where id = $1", [mb]);
    expect(rows[0].oauth_status).toBeNull();
  });

  it("oauth_status requires auth_mode oauth", async () => {
    const rep = await createUser("rep@vigor.test");
    await expect(
      pool.query(
        "insert into mailboxes (email, owner_id, auth_mode, oauth_status) values ('x@example.com', $1, 'dwd', 'connected')",
        [rep],
      ),
    ).rejects.toMatchObject({ code: "23514" });
  });

  it("rejects unknown auth_mode and oauth_status values", async () => {
    const rep = await createUser("rep@vigor.test");
    const mb = await createMailbox(rep);
    await expect(pool.query("update mailboxes set auth_mode = 'x' where id = $1", [mb])).rejects.toMatchObject({
      code: "23514",
    });
    await expect(
      pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'x' where id = $1", [mb]),
    ).rejects.toMatchObject({ code: "23514" });
  });

  it("new mailboxes default to dwd with no oauth state", async () => {
    const rep = await createUser("rep@vigor.test");
    const mb = await createMailbox(rep);
    const { rows } = await pool.query(
      "select auth_mode, oauth_status, oauth_error, oauth_connected_at from mailboxes where id = $1",
      [mb],
    );
    expect(rows[0]).toEqual({ auth_mode: "dwd", oauth_status: null, oauth_error: null, oauth_connected_at: null });
  });

  it("deleting mailbox cascades token row", async () => {
    const rep = await createUser("rep@vigor.test");
    const mb = await createMailbox(rep);
    await seedToken(mb, rep);
    await pool.query("delete from mailboxes where id = $1", [mb]);
    const { rowCount } = await pool.query("select 1 from private.mailbox_oauth_tokens");
    expect(rowCount).toBe(0);
  });
});
