import { readFileSync } from "node:fs";
import path from "node:path";
import type { Pool, PoolClient } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Task 14: migration 0012 (attachment_blobs, template_attachments, limits trigger, lock, RLS).
let pool: Pool;
let owner: string;
let other: string;
let admin: string;
let mailbox: string;

const MB = 1024 * 1024;
const PDF = "application/pdf";
const sha = (n: number) => n.toString(16).padStart(64, "0");

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

async function asUser<T>(sub: string, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role authenticated");
    await c.query(
      "select set_config('request.jwt.claims', json_build_object('sub', $1::text, 'role', 'authenticated')::text, true)",
      [sub],
    );
    const out = await fn(c);
    await c.query("commit");
    return out;
  } catch (err) {
    await c.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    c.release();
  }
}

async function template(ownerId: string, name = "T"): Promise<string> {
  return (await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, $2, 'S', 'Body') returning id",
    [ownerId, name],
  ))[0].id;
}
async function blob(n: number, size: number, mime = PDF): Promise<string> {
  await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, $2, $3)", [sha(n), size, mime]);
  return sha(n);
}
const attach = (templateId: string, blobSha: string, filename = "deck.pdf") =>
  q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, $3)", [templateId, blobSha, filename]);

/** A live campaign whose step 0 uses the template (R28 lock). */
async function useInLiveCampaign(templateId: string, status = "running"): Promise<string> {
  const c = (await q<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode) values ($1, $2, 'C', 'send') returning id",
    [owner, mailbox],
  ))[0].id;
  // Step 0 is locked outside draft (0013): add it first, then set the status.
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c, templateId]);
  await q("update campaigns set status = $2 where id = $1", [c, status]);
  return c;
}

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  await closeDb();
});
beforeEach(async () => {
  await pool.query(
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns;
     delete from template_attachments; delete from attachment_blobs; delete from templates;
     delete from contacts; delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  owner = await createUser("rep@vigor.test");
  other = await createUser("other@vigor.test");
  admin = await createUser("boss@vigor.test", "admin");
  mailbox = await createMailbox(owner);
});

describe("0012 attachments schema", () => {
  it("is additive: the phase-1 attachments table is still there, untouched", async () => {
    const cols = await q<{ column_name: string }>(
      "select column_name from information_schema.columns where table_name = 'attachments' order by ordinal_position",
    );
    expect(cols.map((c) => c.column_name)).toEqual(["id", "created_at", "campaign_id", "storage_path", "filename", "mime", "size_bytes"]);
  });

  it("attachment_blobs checks the sha256 format, 1..15 MB and the allowed types", async () => {
    await blob(1, 15 * MB);
    await expect(q("insert into attachment_blobs (sha256, size_bytes, mime) values ('ABC', 1, $1)", [PDF])).rejects.toMatchObject({ code: "23514" });
    await expect(q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 1, $2)", [sha(2).toUpperCase().replace(/0/g, "A"), PDF])).rejects.toMatchObject({ code: "23514" });
    await expect(blob(3, 15 * MB + 1)).rejects.toMatchObject({ code: "23514" });
    await expect(blob(4, 0)).rejects.toMatchObject({ code: "23514" });
    await expect(blob(5, 10, "application/x-msdownload")).rejects.toMatchObject({ code: "23514" });
    const docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    for (const [i, m] of [PDF, "image/png", "image/jpeg", docx].entries()) await blob(10 + i, 10, m);
  });

  it("a file is attached to a template once (unique template_id, blob_sha256)", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await attach(t, b);
    await expect(attach(t, b, "again.pdf")).rejects.toMatchObject({ code: "23505" });
  });

  it("at most 3 files per template", async () => {
    const t = await template(owner);
    for (let i = 1; i <= 3; i++) await attach(t, await blob(i, 10), `f${i}.pdf`);
    await expect(attach(t, await blob(4, 10), "f4.pdf")).rejects.toThrow(/attachments_too_many/);
    // Another template is not affected.
    await attach(await template(owner, "T2"), sha(4), "f4.pdf");
  });

  it("at most 17 MB (17825792 bytes) per template", async () => {
    const t = await template(owner);
    await attach(t, await blob(1, 15 * MB), "a.pdf");
    await expect(attach(t, await blob(2, 2 * MB + 1), "b.pdf")).rejects.toThrow(/attachments_too_large/);
    await attach(t, await blob(3, 2 * MB), "c.pdf");
    const [s] = await q<{ total: number }>(
      "select sum(b.size_bytes)::int as total from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256 where ta.template_id = $1",
      [t],
    );
    expect(s.total).toBe(17_825_792);
  });

  it("filenames must be header-safe and at most 120 characters", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await expect(attach(t, b, "a\r\nb.pdf")).rejects.toMatchObject({ code: "23514" });
    await expect(attach(t, b, 'a".pdf')).rejects.toMatchObject({ code: "23514" });
    await expect(attach(t, b, "x".repeat(121))).rejects.toMatchObject({ code: "23514" });
    await expect(attach(t, b, "")).rejects.toMatchObject({ code: "23514" });
  });

  it("a locked template (used by a live campaign) refuses add and remove", async () => {
    const t = await template(owner);
    await attach(t, await blob(1, 10), "a.pdf");
    const camp = await useInLiveCampaign(t);
    await expect(attach(t, await blob(2, 10), "b.pdf")).rejects.toThrow(/template_locked/);
    await expect(q("delete from template_attachments where template_id = $1", [t])).rejects.toThrow(/template_locked/);
    for (const status of ["scheduled", "paused"]) {
      await q("update campaigns set status = $2 where id = $1", [camp, status]);
      await expect(attach(t, sha(2), "b.pdf")).rejects.toThrow(/template_locked/);
    }
    // Finished or cancelled campaigns release the lock.
    await q("update campaigns set status = 'completed' where id = $1", [camp]);
    await attach(t, sha(2), "b.pdf");
    await q("delete from template_attachments where template_id = $1", [t]);
  });

  it("deleting a template removes its attachment rows (blobs stay for GC)", async () => {
    const t = await template(owner);
    await attach(t, await blob(1, 10));
    await q("delete from templates where id = $1", [t]);
    expect(await q("select 1 from template_attachments")).toHaveLength(0);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(1);
  });
});

describe("0012 RLS", () => {
  it("the owner reads, adds and removes their template's attachments", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await asUser(owner, async (c) => {
      await c.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'a.pdf')", [t, b]);
      expect((await c.query("select filename from template_attachments where template_id = $1", [t])).rows).toEqual([{ filename: "a.pdf" }]);
      expect((await c.query("select sha256, size_bytes from attachment_blobs")).rows).toEqual([{ sha256: b, size_bytes: 10 }]);
      expect((await c.query("delete from template_attachments where template_id = $1", [t])).rowCount).toBe(1);
    });
  });

  it("a non-owner can neither attach to nor see another rep's template attachments", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await expect(
      asUser(other, (c) => c.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'a.pdf')", [t, b])),
    ).rejects.toMatchObject({ code: "42501" });
    await attach(t, b);
    await asUser(other, async (c) => {
      expect((await c.query("select 1 from template_attachments")).rows).toHaveLength(0);
      // Blobs are readable only through a visible template_attachments row.
      expect((await c.query("select 1 from attachment_blobs")).rows).toHaveLength(0);
      expect((await c.query("delete from template_attachments")).rowCount).toBe(0);
    });
    expect(await q("select 1 from template_attachments")).toHaveLength(1);
  });

  it("admins can read, add and remove on any template", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await asUser(admin, async (c) => {
      await c.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'a.pdf')", [t, b]);
      expect((await c.query("select 1 from attachment_blobs")).rows).toHaveLength(1);
      expect((await c.query("delete from template_attachments")).rowCount).toBe(1);
    });
  });

  it("authenticated users cannot write attachment_blobs or update rows directly", async () => {
    const t = await template(owner);
    await attach(t, await blob(1, 10));
    await expect(
      asUser(owner, (c) => c.query("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 1, $2)", [sha(9), PDF])),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(asUser(owner, (c) => c.query("update template_attachments set filename = 'x.pdf'"))).rejects.toMatchObject({ code: "42501" });
    await expect(asUser(owner, (c) => c.query("delete from attachment_blobs"))).rejects.toMatchObject({ code: "42501" });
    await expect(asUser(owner, (c) => c.query("select 1 from template_attachments")).then(() => "ok")).resolves.toBe("ok");
    expect((await q<{ n: number }>("select count(*)::int as n from pg_policies where tablename = 'attachments'"))[0].n).toBe(1);
  });

  it("the locked-template trigger applies under RLS too", async () => {
    const t = await template(owner);
    const b = await blob(1, 10);
    await useInLiveCampaign(t);
    await expect(
      asUser(owner, (c) => c.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'a.pdf')", [t, b])),
    ).rejects.toThrow(/template_locked/);
  });
});

describe("0012 is guarded and re-runnable", () => {
  it("applies twice without error on native Postgres (storage and pg_cron parts skipped)", async () => {
    const sql = readFileSync(path.resolve(__dirname, "../../supabase/migrations/0012_attachments.sql"), "utf8");
    await pool.query(sql);
    await pool.query(sql);
    expect(await q("select 1 from pg_namespace where nspname = 'storage'")).toHaveLength(0);
  });
});
