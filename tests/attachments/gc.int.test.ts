import { mkdtempSync, mkdirSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { collectAttachmentGarbage, GC_AGE_MS } from "@/lib/attachments/gc";
import { POST } from "@/app/api/engine/gc/route";
import { isPublicPath } from "@/lib/auth/paths";
import { closeDb, createUser, resetDb } from "../helpers/db";
import { memoryStore } from "../helpers/memory-store";

let pool: Pool;
let owner: string;
let tpl: string;
const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];
const sha = (n: number) => n.toString(16).padStart(64, "0");
const HOUR = 3_600_000;
const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});
beforeEach(async () => {
  await pool.query(
    `delete from events; delete from template_attachments; delete from attachment_blobs; delete from templates;
     delete from profiles; delete from auth.users`,
  );
  owner = await createUser("rep@vigor.test");
  tpl = (await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, 'T', 'S', 'B') returning id",
    [owner],
  ))[0].id;
});

async function blob(n: number, ageMs: number, referenced: boolean) {
  await q("insert into attachment_blobs (sha256, size_bytes, mime, created_at) values ($1, 5, 'application/pdf', now() - $2 * interval '1 millisecond')", [sha(n), ageMs]);
  if (referenced) await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, $3)", [tpl, sha(n), `f${n}.pdf`]);
}

describe("collectAttachmentGarbage", () => {
  it("deletes only pending uploads and unreferenced blobs older than 24 h", async () => {
    const m = memoryStore();
    const now = new Date();
    m.put(`pending/${tpl}/${uuid(1)}`, Buffer.from("old"), new Date(now.getTime() - GC_AGE_MS - HOUR));
    m.put(`pending/${tpl}/${uuid(2)}`, Buffer.from("new"), new Date(now.getTime() - HOUR));
    await blob(1, GC_AGE_MS + HOUR, false); // old, unreferenced -> deleted
    await blob(2, GC_AGE_MS + HOUR, true); // old, referenced -> kept
    await blob(3, HOUR, false); // new, unreferenced -> kept (24 h grace)
    for (const n of [1, 2, 3]) m.put(`blobs/${sha(n)}`, Buffer.from("x"));

    const r = await collectAttachmentGarbage(m.store, now);
    expect(r).toEqual({ pendingDeleted: 1, blobsDeleted: 1 });
    expect([...m.objects.keys()].sort()).toEqual([`blobs/${sha(2)}`, `blobs/${sha(3)}`, `pending/${tpl}/${uuid(2)}`].sort());
    expect((await q<{ sha256: string }>("select sha256 from attachment_blobs order by sha256")).map((r) => r.sha256)).toEqual([sha(2), sha(3)]);
  });

  it("keeps the rows when Storage refuses the delete (retried next run)", async () => {
    const m = memoryStore();
    await blob(1, GC_AGE_MS + HOUR, false);
    m.store.remove = async () => {
      throw new Error("storage down");
    };
    await expect(collectAttachmentGarbage(m.store)).rejects.toThrow(/storage down/);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(1);
  });

  it("a blob detached from its last template becomes collectable after 24 h", async () => {
    const m = memoryStore();
    await blob(1, GC_AGE_MS + HOUR, true);
    expect((await collectAttachmentGarbage(m.store)).blobsDeleted).toBe(0);
    await q("delete from template_attachments");
    expect((await collectAttachmentGarbage(m.store)).blobsDeleted).toBe(1);
  });
});

describe("POST /api/engine/gc", () => {
  let dir: string;
  const saved: Record<string, string | undefined> = {};
  const KEYS = ["CRON_SECRET", "ATTACHMENT_STORE_DIR", "VERCEL_ENV"];
  beforeEach(() => {
    for (const k of KEYS) saved[k] = process.env[k];
    dir = mkdtempSync(path.join(tmpdir(), "vigor-gc-"));
    Object.assign(process.env, { CRON_SECRET: "c".repeat(40), ATTACHMENT_STORE_DIR: dir });
    delete process.env.VERCEL_ENV;
  });
  afterEach(() => {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
    rmSync(dir, { recursive: true, force: true });
  });
  const call = (auth?: string) =>
    POST(new Request("https://app.test/api/engine/gc", { method: "POST", headers: auth ? { authorization: auth } : {} }));

  it("is public in middleware and needs the cron bearer secret", async () => {
    expect(isPublicPath("/api/engine/gc")).toBe(true);
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong")).status).toBe(401);
  });

  it("runs the GC and returns counts only", async () => {
    const folder = path.join(dir, "pending", uuid(8));
    mkdirSync(folder, { recursive: true });
    const old = path.join(folder, uuid(7));
    writeFileSync(old, "x");
    const t = new Date(Date.now() - GC_AGE_MS - HOUR);
    utimesSync(old, t, t);
    const res = await call(`Bearer ${"c".repeat(40)}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ pendingDeleted: 1, blobsDeleted: 0 });
    expect(readdirSync(folder)).toEqual([]);
  });
});
