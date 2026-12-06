import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Pool, PoolClient } from "pg";
import { closeDb, resetDb } from "../helpers/db";

let pool: Pool;

beforeEach(async () => {
  pool = await resetDb();
  await pool.query("delete from app_settings");
});

afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

const signUp = (email: string) =>
  pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email]);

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

describe("sign-up domain guard (handle_new_user)", () => {
  it("rejects every sign-up when app_settings has no row (fail closed)", async () => {
    await expect(signUp("maya@vigor.test")).rejects.toThrow(/allowed domain/i);
    expect((await pool.query("select 1 from auth.users")).rowCount).toBe(0);
  });

  it("rejects a sign-up outside the allowed domain", async () => {
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    await expect(signUp("eve@gmail.com")).rejects.toThrow(/allowed domain/i);
    // Look-alike suffixes are not the domain.
    await expect(signUp("eve@evilvigor.test")).rejects.toThrow(/allowed domain/i);
    await expect(signUp("eve@vigor.test.evil.com")).rejects.toThrow(/allowed domain/i);
    await expect(signUp("eve@sub.vigor.test")).rejects.toThrow(/allowed domain/i);
    expect((await pool.query("select 1 from profiles")).rowCount).toBe(0);
  });

  it("creates a profile for an in-domain sign-up (case/space-insensitive)", async () => {
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    const { rows } = await signUp("  Maya@Vigor.TEST ");
    const p = await pool.query("select email, role from profiles where id = $1", [rows[0].id]);
    expect(p.rows).toEqual([{ email: "maya@vigor.test", role: "rep" }]);
  });

  it("app_settings is a single normalised row", async () => {
    await expect(pool.query("insert into app_settings (allowed_domain) values ('Vigor.test')")).rejects.toThrow();
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    await expect(pool.query("insert into app_settings (allowed_domain) values ('other.test')")).rejects.toThrow();
  });

  it("API roles cannot read app_settings or execute handle_new_user", async () => {
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    for (const role of ["anon", "authenticated"]) {
      const c = await pool.connect();
      try {
        await c.query("begin");
        await c.query(`set local role ${role}`);
        await expect(c.query("select * from app_settings")).rejects.toThrow(/permission denied/);
      } finally {
        await c.query("rollback");
        c.release();
      }
      const { rows } = await pool.query<{ ok: boolean }>(
        "select has_function_privilege($1, 'public.handle_new_user()', 'execute') as ok",
        [role],
      );
      expect(rows[0].ok).toBe(false);
    }
  });
});

describe("RLS requires a profile row", () => {
  it("an auth user without a profile sees no contacts, suppressions or profiles", async () => {
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    const { rows } = await signUp("maya@vigor.test");
    const member = rows[0].id;
    await pool.query("insert into contacts (email) values ('lead@acme.example')");
    await pool.query("insert into suppressions (kind, value, reason) values ('domain', 'rival.example', 'competitor')");

    // Profile holder still sees team-wide data.
    await asUser(member, async (c) => {
      expect((await c.query("select 1 from contacts")).rowCount).toBe(1);
      expect((await c.query("select 1 from suppressions")).rowCount).toBe(1);
    });

    // A JWT subject with no profile row (e.g. a stray GoTrue user) sees nothing.
    const stranger = "00000000-0000-4000-8000-000000000001";
    await asUser(stranger, async (c) => {
      for (const t of ["contacts", "suppressions", "profiles", "mailboxes", "templates", "campaigns", "events",
        "campaign_steps", "campaign_contacts", "attachments", "messages"]) {
        expect((await c.query(`select 1 from ${t}`)).rowCount, t).toBe(0);
      }
    });
  });

  it("an auth user without a profile cannot write templates or events", async () => {
    const stranger = "00000000-0000-4000-8000-000000000002";
    await asUser(stranger, async (c) => {
      await expect(
        c.query("insert into events (type, actor_id, entity) values ('x', $1, 'test')", [stranger]),
      ).rejects.toThrow(/row-level security/);
    });
  });
});

describe("mailbox gap bounds (Minor 3)", () => {
  it("rejects max_gap_s above 300", async () => {
    await pool.query("insert into app_settings (allowed_domain) values ('vigor.test')");
    const { rows } = await signUp("maya@vigor.test");
    await expect(
      pool.query("insert into mailboxes (email, owner_id, max_gap_s) values ('maya@vigor.test', $1, 301)", [rows[0].id]),
    ).rejects.toThrow(/check constraint/);
    await pool.query("insert into mailboxes (email, owner_id, max_gap_s) values ('maya@vigor.test', $1, 300)", [
      rows[0].id,
    ]);
  });
});
