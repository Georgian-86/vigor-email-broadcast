import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST } from "@/app/api/engine/sync/route";
import { closeDb, resetDb } from "../helpers/db";

const SECRET = "s".repeat(40);
const call = (auth?: string) =>
  POST(new Request("https://app.test/api/engine/sync", { method: "POST", headers: auth ? { authorization: auth } : {} }));

function withEnv(vars: Record<string, string | undefined>, fn: () => Promise<void>) {
  return async () => {
    const saved = Object.fromEntries(Object.keys(vars).map((k) => [k, process.env[k]]));
    for (const [k, v] of Object.entries(vars)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    try {
      await fn();
    } finally {
      for (const [k, v] of Object.entries(saved)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  };
}

beforeAll(async () => {
  await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

describe("POST /api/engine/sync", () => {
  it("500 when CRON_SECRET is unset", withEnv({ CRON_SECRET: undefined }, async () => {
    expect((await call(`Bearer ${SECRET}`)).status).toBe(500);
  }));

  it("401 without or with a wrong bearer", withEnv({ CRON_SECRET: SECRET }, async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer nope")).status).toBe(401);
  }));

  it("outside production: authorised but does nothing", withEnv({ CRON_SECRET: SECRET, VERCEL_ENV: "preview" }, async () => {
    const res = await call(`Bearer ${SECRET}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ skipped: "not_production" });
  }));

  it("production with no mailboxes: runs and returns a PII-free result", withEnv(
    { CRON_SECRET: SECRET, VERCEL_ENV: "production", ALLOWED_DOMAIN: "vigor.test" },
    async () => {
      const res = await call(`Bearer ${SECRET}`);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ mailboxes: 0, synced: 0 });
    },
  ));
});
