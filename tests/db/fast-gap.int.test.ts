import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Migration 0010 (owner decision 2026-12-12): gap drawn 25-30 s + <=5 s tick latency ~ 25-35 s; the cron reschedule is guarded.
const MIGRATION = readFileSync(path.join(__dirname, "../../supabase/migrations/0010_fast_gap.sql"), "utf8");

let pool: Pool;

beforeAll(async () => {
  pool = await resetDb();
});

afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

describe("migration 0010_fast_gap", () => {
  it("new mailboxes default to a 25-30 s drawn gap and to auth_mode oauth (M4)", async () => {
    const owner = await createUser("gap-default@vigor.test");
    // Raw insert so every column takes its DB default.
    const id = (
      await pool.query<{ id: string }>("insert into mailboxes (email, owner_id) values ('gap-default@vigor.test', $1) returning id", [owner])
    ).rows[0].id;
    const { rows } = await pool.query("select min_gap_s, max_gap_s, auth_mode from mailboxes where id = $1", [id]);
    expect(rows[0]).toEqual({ min_gap_s: 25, max_gap_s: 30, auth_mode: "oauth" });
  });

  it("moves existing mailboxes (custom gaps included) to 25-30 s and can be re-applied", async () => {
    const owner = await createUser("gap-old@vigor.test");
    const id = await createMailbox(owner, { email: "gap-old@vigor.test" });
    await pool.query("update mailboxes set min_gap_s = 90, max_gap_s = 300 where id = $1", [id]);
    await pool.query(MIGRATION);
    const { rows } = await pool.query("select min_gap_s, max_gap_s from mailboxes where id = $1", [id]);
    expect(rows[0]).toEqual({ min_gap_s: 25, max_gap_s: 30 });
  });

  it("keeps the 300 s ceiling check (0007)", async () => {
    const owner = await createUser("gap-ceil@vigor.test");
    const id = await createMailbox(owner, { email: "gap-ceil@vigor.test" });
    await expect(pool.query("update mailboxes set max_gap_s = 301 where id = $1", [id])).rejects.toThrow(/check constraint/);
  });

  it("skips the cron reschedule on native Postgres (no pg_cron / pg_net / vault)", async () => {
    const { rows } = await pool.query(
      "select exists (select 1 from pg_namespace where nspname = 'cron') as cron, exists (select 1 from pg_extension where extname = 'pg_cron') as ext",
    );
    expect(rows[0]).toEqual({ cron: false, ext: false });
    // The tick reschedule sits inside the guarded block only, with the pg_cron >= 1.5 check.
    const guarded = MIGRATION.slice(MIGRATION.indexOf("do $guard$"));
    expect(MIGRATION.indexOf("cron.schedule")).toBeGreaterThan(MIGRATION.indexOf("do $guard$"));
    expect(guarded).toContain("'5 seconds'");
    expect(MIGRATION).not.toContain("'30 seconds'");
    expect(guarded).toMatch(/extversion[\s\S]*array\[1, 5\]/);
  });

  it("schedules an hourly purge of cron.job_run_details older than a day, inside the guard only", () => {
    const guardAt = MIGRATION.indexOf("do $guard$");
    const guarded = MIGRATION.slice(guardAt);
    expect(MIGRATION.indexOf("purge-cron-run-details")).toBeGreaterThan(guardAt);
    // Unschedule-if-exists, then schedule (re-runnable).
    expect(guarded).toMatch(
      /if exists \(select 1 from cron\.job where jobname = 'purge-cron-run-details'\)[\s\S]*cron\.unschedule\('purge-cron-run-details'\)[\s\S]*cron\.schedule\(\s*'purge-cron-run-details',\s*'0 \* \* \* \*'/,
    );
    expect(guarded).toContain("delete from cron.job_run_details where end_time < now() - interval '1 day'");
    // Logging stays on (needs superuser to change, and the logs help debugging).
    expect(MIGRATION).not.toMatch(/cron\.log_run/);
  });
});
