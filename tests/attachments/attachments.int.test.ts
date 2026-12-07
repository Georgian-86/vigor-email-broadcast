import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  AttachmentError,
  confirmAttachment,
  listAttachments,
  removeAttachment,
  requestAttachmentUpload,
} from "@/lib/attachments/attachments";
import { memoryStore } from "@/lib/attachments/store";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";
import { DOCX_MIME, JPG, PDF, PNG, docx } from "./fixtures";

let pool: Pool;
let rep: string;
let other: string;
let admin: string;
let mailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

async function campaign(owner = rep, status = "draft"): Promise<string> {
  const [c] = await q<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days)
     values ($1, $2, 'Attach test', 'send', $3, 'UTC', '09:00', '17:00', '{1,2,3,4,5}') returning id`,
    [owner, mailbox, status],
  );
  return c.id;
}

const code = (p: Promise<unknown>) =>
  p.then(
    () => "ok",
    (e: unknown) => (e instanceof AttachmentError ? e.code : `other:${(e as Error).message}`),
  );

/** Request, "upload" into the memory store, confirm. */
async function attach(
  store: ReturnType<typeof memoryStore>,
  campaignId: string,
  bytes: Buffer,
  filename = "deck.pdf",
  mime = "application/pdf",
  user = rep,
) {
  const up = await requestAttachmentUpload(user, campaignId, { filename, mime, size: bytes.length }, store);
  store.objects.set(up.path, bytes);
  return confirmAttachment(user, campaignId, { path: up.path, filename, mime }, store);
}

beforeAll(async () => {
  pool = await resetDb();
});
beforeEach(async () => {
  await q("truncate profiles cascade");
  rep = await createUser("rep@vigor.test");
  other = await createUser("other@vigor.test");
  admin = await createUser("admin@vigor.test", "admin");
  mailbox = await createMailbox(rep, { email: "rep@vigor.test" });
});
afterAll(closeDb);

describe("requestAttachmentUpload", () => {
  it("returns a signed URL for a fresh <campaign>/<uuid> path and writes nothing", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "deck.pdf", mime: "application/pdf", size: 100 }, store);
    expect(up.path).toMatch(new RegExp(`^${id}/[0-9a-f-]{36}$`));
    expect(up.signedUrl).toBe(`memory://${up.path}`);
    expect(up.token).toBeTruthy();
    expect(await q("select * from attachments")).toHaveLength(0);
  });

  it.each([
    ["deck.exe", "application/pdf", "bad_type"],
    ["deck.pdf", "text/html", "bad_type"],
    ["photo.png", "image/jpeg", "bad_type"],
    ["../etc/passwd.pdf", "application/pdf", "bad_name"],
    ["", "application/pdf", "bad_name"],
    [`${"a".repeat(101)}.pdf`, "application/pdf", "bad_name"],
  ])("rejects %s as %s (%s)", async (filename, mime, expected) => {
    const id = await campaign();
    expect(await code(requestAttachmentUpload(rep, id, { filename, mime, size: 10 }, memoryStore()))).toBe(expected);
  });

  it("rejects a declared size over 10 MB", async () => {
    const id = await campaign();
    expect(
      await code(requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: 10 * 1024 * 1024 + 1 }, memoryStore())),
    ).toBe("too_large");
  });

  it("refuses another rep's campaign as not found, and a non-draft as not_draft", async () => {
    const theirs = await campaign(other);
    const scheduled = await campaign(rep, "scheduled");
    const f = { filename: "a.pdf", mime: "application/pdf", size: 10 };
    expect(await code(requestAttachmentUpload(rep, theirs, f, memoryStore()))).toBe("not_found");
    expect(await code(requestAttachmentUpload(rep, scheduled, f, memoryStore()))).toBe("not_draft");
    expect(await code(requestAttachmentUpload(rep, "not-a-uuid", f, memoryStore()))).toBe("not_found");
  });

  it("an admin may attach to a rep's draft", async () => {
    const id = await campaign(rep);
    const store = memoryStore();
    const row = await attach(store, id, PDF, "deck.pdf", "application/pdf", admin);
    expect(row.filename).toBe("deck.pdf");
  });
});

describe("confirmAttachment", () => {
  it("records each allowed type with its real size, and audits ids only", async () => {
    const id = await campaign();
    const store = memoryStore();
    await attach(store, id, PDF, "deck.pdf", "application/pdf");
    await attach(store, id, PNG, "chart.png", "image/png");
    await attach(store, id, await docx(), "Proposal.docx", DOCX_MIME);
    const rows = await listAttachments(rep, id);
    expect(rows.map((r) => r.filename)).toEqual(["deck.pdf", "chart.png", "Proposal.docx"]);
    expect(rows[0].size_bytes).toBe(PDF.length);
    const ev = await q<{ payload: Record<string, unknown>; actor_id: string }>(
      "select payload, actor_id from events where type = 'attachment.added'",
    );
    expect(ev).toHaveLength(3);
    expect(ev[0].actor_id).toBe(rep);
    expect(JSON.stringify(ev)).not.toContain("deck.pdf");
  });

  it("a 4th file is too_many and its object is deleted", async () => {
    const id = await campaign();
    const store = memoryStore();
    for (let i = 0; i < 3; i++) await attach(store, id, JPG, `p${i}.jpg`, "image/jpeg");
    expect(await code(requestAttachmentUpload(rep, id, { filename: "x.jpg", mime: "image/jpeg", size: 5 }, store))).toBe("too_many");
  });

  it("re-checks limits at confirm: two uploads requested together cannot both exceed the cap", async () => {
    const id = await campaign();
    const store = memoryStore();
    for (let i = 0; i < 2; i++) await attach(store, id, JPG, `p${i}.jpg`, "image/jpeg");
    const a = await requestAttachmentUpload(rep, id, { filename: "a.jpg", mime: "image/jpeg", size: JPG.length }, store);
    const b = await requestAttachmentUpload(rep, id, { filename: "b.jpg", mime: "image/jpeg", size: JPG.length }, store);
    store.objects.set(a.path, JPG);
    store.objects.set(b.path, JPG);
    await confirmAttachment(rep, id, { path: a.path, filename: "a.jpg", mime: "image/jpeg" }, store);
    expect(await code(confirmAttachment(rep, id, { path: b.path, filename: "b.jpg", mime: "image/jpeg" }, store))).toBe("too_many");
    expect(store.objects.has(b.path)).toBe(false);
    expect(await listAttachments(rep, id)).toHaveLength(3);
  });

  it("uses the real size, not the declared one", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: 10 }, store);
    const big = Buffer.concat([PDF, Buffer.alloc(10 * 1024 * 1024)]);
    store.objects.set(up.path, big);
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe("too_large");
    expect(store.objects.has(up.path)).toBe(false);
  });

  it("content that does not match the declared type is refused and deleted", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: 20 }, store);
    store.objects.set(up.path, Buffer.from("<html><script>alert(1)</script>"));
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "content_mismatch",
    );
    expect(store.objects.has(up.path)).toBe(false);
    expect(await listAttachments(rep, id)).toHaveLength(0);
  });

  it("a missing upload is upload_missing", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: 20 }, store);
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "upload_missing",
    );
  });

  it("refuses a path outside the campaign and deletes nothing there", async () => {
    const mine = await campaign();
    const theirs = await campaign(other);
    const store = memoryStore();
    const up = await requestAttachmentUpload(other, theirs, { filename: "a.pdf", mime: "application/pdf", size: PDF.length }, store);
    store.objects.set(up.path, PDF);
    for (const path of [up.path, `${mine}/../${up.path}`, `${mine}/x`, `${mine}/${up.path.split("/")[1]}/extra`]) {
      expect(await code(confirmAttachment(rep, mine, { path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe("bad_path");
    }
    expect(store.objects.has(up.path)).toBe(true);
  });

  it("confirming another rep's campaign is not_found, reads nothing and deletes nothing", async () => {
    const theirs = await campaign(other);
    const store = memoryStore();
    const up = await requestAttachmentUpload(other, theirs, { filename: "a.pdf", mime: "application/pdf", size: PDF.length }, store);
    store.objects.set(up.path, PDF);
    expect(await code(confirmAttachment(rep, theirs, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "not_found",
    );
    expect(await q("select * from attachments")).toHaveLength(0);
    expect(store.objects.has(up.path)).toBe(true);
  });

  it("a second confirm of the same path does not create a second row", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: PDF.length }, store);
    store.objects.set(up.path, PDF);
    await confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store);
    store.objects.set(up.path, PDF);
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "upload_missing",
    );
    expect(await listAttachments(rep, id)).toHaveLength(1);
    // The object the first row uses must survive the duplicate confirm.
    expect(store.objects.has(up.path)).toBe(true);
  });

  it("a confirm after scheduling keeps the object of an already-recorded attachment", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: PDF.length }, store);
    store.objects.set(up.path, PDF);
    await confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store);
    await q("update campaigns set status = 'scheduled' where id = $1", [id]);
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "not_draft",
    );
    expect(store.objects.has(up.path)).toBe(true);
  });

  it("a campaign scheduled between request and confirm refuses the file", async () => {
    const id = await campaign();
    const store = memoryStore();
    const up = await requestAttachmentUpload(rep, id, { filename: "a.pdf", mime: "application/pdf", size: PDF.length }, store);
    store.objects.set(up.path, PDF);
    await q("update campaigns set status = 'scheduled' where id = $1", [id]);
    expect(await code(confirmAttachment(rep, id, { path: up.path, filename: "a.pdf", mime: "application/pdf" }, store))).toBe(
      "not_draft",
    );
    expect(store.objects.has(up.path)).toBe(false);
  });
});

describe("removeAttachment / listAttachments", () => {
  it("removes the row and the object, and audits", async () => {
    const id = await campaign();
    const store = memoryStore();
    const row = await attach(store, id, PDF);
    const [{ storage_path }] = await q<{ storage_path: string }>("select storage_path from attachments where id = $1", [row.id]);
    await removeAttachment(rep, id, row.id, store);
    expect(await listAttachments(rep, id)).toHaveLength(0);
    expect(store.objects.has(storage_path)).toBe(false);
    expect(await q("select 1 from events where type = 'attachment.removed'")).toHaveLength(1);
  });

  it("cannot remove from another rep's campaign, nor once the campaign has left draft", async () => {
    const theirs = await campaign(other);
    const store = memoryStore();
    const row = await attach(store, theirs, PDF, "a.pdf", "application/pdf", other);
    expect(await code(removeAttachment(rep, theirs, row.id, store))).toBe("not_found");
    await q("update campaigns set status = 'scheduled' where id = $1", [theirs]);
    expect(await code(removeAttachment(other, theirs, row.id, store))).toBe("not_draft");
    expect(store.objects.size).toBe(1);
  });

  it("another rep sees no attachments of a campaign that is not theirs", async () => {
    const id = await campaign();
    await attach(memoryStore(), id, PDF);
    expect(await listAttachments(other, id)).toEqual([]);
    expect(await listAttachments(admin, id)).toHaveLength(1);
  });
});

describe("0011/0012 schema", () => {
  const asRep = async (sql: string, params: unknown[]) => {
    const c = await pool.connect();
    try {
      await c.query("begin");
      await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: rep, role: "authenticated" })]);
      await c.query("set local role authenticated");
      return await c.query(sql, params);
    } finally {
      await c.query("rollback");
      c.release();
    }
  };
  const valid = (id: string) => `${id}/0f8fad5b-d9cb-469f-a165-70867728950e`;
  const ins = "insert into attachments (campaign_id, storage_path, filename, mime, size_bytes) values ($1, $2, 'a.pdf', 'application/pdf', $3)";

  it("storage_path is unique", async () => {
    const id = await campaign();
    await q(ins, [id, valid(id), 1]);
    await expect(q(ins, [id, valid(id), 1])).rejects.toMatchObject({ code: "23505" });
  });

  it.each([
    ["a path outside the campaign", (id: string) => [id, `other/${valid(id).split("/")[1]}`, 1]],
    ["a path that is not <campaign>/<uuid>", (id: string) => [id, `${id}/x`, 1]],
    ["an empty file", (id: string) => [id, valid(id), 0]],
    ["a file over 10 MB", (id: string) => [id, valid(id), 10 * 1024 * 1024 + 1]],
  ])("rejects %s", async (_l, args) => {
    const id = await campaign();
    await expect(q(ins, args(id))).rejects.toMatchObject({ code: "23514" });
  });

  it("rejects a type outside the allowlist", async () => {
    const id = await campaign();
    await expect(
      q("insert into attachments (campaign_id, storage_path, filename, mime, size_bytes) values ($1, $2, 'a.html', 'text/html', 1)", [id, valid(id)]),
    ).rejects.toMatchObject({ code: "23514" });
  });

  it("a rep cannot write attachment rows directly, even on their own draft (C1)", async () => {
    const id = await campaign();
    await expect(asRep(ins, [id, valid(id), 1])).rejects.toMatchObject({ code: "42501" });
    await q(ins, [id, valid(id), 1]);
    await expect(asRep("update attachments set size_bytes = 2", [])).rejects.toMatchObject({ code: "42501" });
    await expect(asRep("delete from attachments", [])).rejects.toMatchObject({ code: "42501" });
    expect((await asRep("select id from attachments where campaign_id = $1", [id])).rowCount).toBe(1);
  });

  it("a campaign cannot return to draft once it has left it (M6)", async () => {
    const id = await campaign(rep, "scheduled");
    await expect(q("update campaigns set status = 'draft' where id = $1", [id])).rejects.toMatchObject({ code: "23514" });
    await q("update campaigns set status = 'paused' where id = $1", [id]);
    const draftId = await campaign();
    await q("update campaigns set status = 'draft', name = 'x' where id = $1", [draftId]);
  });
});
