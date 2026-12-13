import { createHash } from "node:crypto";
import JSZip from "jszip";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  AttachmentError,
  createAttachmentUpload,
  finalizeAttachment,
  fromDb,
  listTemplateAttachments,
  removeAttachment,
} from "@/lib/attachments/upload";
import { DOCX_MIME } from "@/lib/attachments/limits";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";
import { memoryStore } from "../helpers/memory-store";

let pool: Pool;
let owner: string;
let other: string;
let mailbox: string;
let tpl: string;
const MB = 1024 * 1024;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const pdf = (n = 1000, fill = "x") => Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(n, fill)]);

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
  mailbox = await createMailbox(owner);
  tpl = (await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, 'T', 'S', 'Body') returning id",
    [owner],
  ))[0].id;
});

/** Upload as the browser would: create, then PUT the bytes to the pending path. */
async function upload(m: ReturnType<typeof memoryStore>, bytes: Buffer, filename = "deck.pdf", userId = owner) {
  const u = await createAttachmentUpload(userId, tpl, filename, bytes.length, m.store);
  m.put(u.pendingPath, bytes);
  return u;
}

async function lock() {
  const c = (await q<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode) values ($1, $2, 'C', 'send') returning id",
    [owner, mailbox],
  ))[0].id;
  // Step 0 is locked outside draft (0013): add it first, then go live.
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c, tpl]);
  await q("update campaigns set status = 'running' where id = $1", [c]);
}

describe("createAttachmentUpload", () => {
  it("returns a signed upload URL for pending/<templateId>/<uuid> with the type from the extension", async () => {
    const m = memoryStore();
    const u = await createAttachmentUpload(owner, tpl, "Deck.PDF", 1234, m.store);
    expect(u.pendingPath).toMatch(new RegExp(`^pending/${tpl}/[0-9a-f-]{36}$`));
    expect(u.uploadUrl).toBe(`https://storage.test/upload/sign/attachments/${u.pendingPath}?token=t`);
    expect(u.mime).toBe("application/pdf");
  });

  it("checks ownership, the lock, the type and the limits before signing anything", async () => {
    const m = memoryStore();
    await expect(createAttachmentUpload(other, tpl, "a.pdf", 10, m.store)).rejects.toMatchObject({ code: "not_found" });
    await expect(createAttachmentUpload(owner, "nope", "a.pdf", 10, m.store)).rejects.toMatchObject({ code: "not_found" });
    await expect(createAttachmentUpload(owner, tpl, "a.exe", 10, m.store)).rejects.toMatchObject({ code: "type" });
    await expect(createAttachmentUpload(owner, tpl, "a.pdf", 15 * MB + 1, m.store)).rejects.toMatchObject({ code: "too_large" });
    await expect(createAttachmentUpload(owner, tpl, "a.pdf", 0, m.store)).rejects.toMatchObject({ code: "empty" });
    await lock();
    await expect(createAttachmentUpload(owner, tpl, "a.pdf", 10, m.store)).rejects.toMatchObject({ code: "locked" });
    expect(m.calls).toEqual([]);
  });

  it("counts files already attached (3 max, 17 MB total)", async () => {
    const m = memoryStore();
    const big = pdf(15 * MB - 9);
    const u = await upload(m, big);
    await finalizeAttachment(owner, tpl, u.pendingPath, "big.pdf", m.store);
    await expect(createAttachmentUpload(owner, tpl, "b.pdf", 2 * MB + 1, m.store)).rejects.toMatchObject({ code: "total_too_large" });
    await createAttachmentUpload(owner, tpl, "b.pdf", 2 * MB, m.store);
  });
});

describe("finalizeAttachment", () => {
  it("hashes and sniffs the upload, moves it to blobs/<sha256> and records blob + attachment", async () => {
    const m = memoryStore();
    const bytes = pdf();
    const u = await upload(m, bytes, "Q1 deck.pdf");
    const a = await finalizeAttachment(owner, tpl, u.pendingPath, "Q1 deck.pdf", m.store);
    expect(a).toMatchObject({ filename: "Q1 deck.pdf", size_bytes: bytes.length, mime: "application/pdf" });
    expect([...m.objects.keys()]).toEqual([`blobs/${sha(bytes)}`]);
    expect(await q("select sha256, size_bytes, mime from attachment_blobs")).toEqual([
      { sha256: sha(bytes), size_bytes: bytes.length, mime: "application/pdf" },
    ]);
    expect(await listTemplateAttachments(owner, tpl)).toEqual([
      expect.objectContaining({ id: a.id, filename: "Q1 deck.pdf", size_bytes: bytes.length, position: 1 }),
    ]);
  });

  it("dedupes: the same file twice (two templates) is one blob, and the second pending object is deleted", async () => {
    const m = memoryStore();
    const bytes = pdf();
    const u1 = await upload(m, bytes);
    await finalizeAttachment(owner, tpl, u1.pendingPath, "deck.pdf", m.store);
    const tpl2 = (await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'T2', 'S', 'Body') returning id",
      [owner],
    ))[0].id;
    const u2 = await createAttachmentUpload(owner, tpl2, "copy.pdf", bytes.length, m.store);
    m.put(u2.pendingPath, bytes);
    await finalizeAttachment(owner, tpl2, u2.pendingPath, "copy.pdf", m.store);
    expect([...m.objects.keys()]).toEqual([`blobs/${sha(bytes)}`]);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(1);
    expect(await q("select 1 from template_attachments")).toHaveLength(2);
  });

  it("the same file twice on one template is attached once (idempotent)", async () => {
    const m = memoryStore();
    const bytes = pdf();
    const a1 = await finalizeAttachment(owner, tpl, (await upload(m, bytes)).pendingPath, "deck.pdf", m.store);
    const a2 = await finalizeAttachment(owner, tpl, (await upload(m, bytes)).pendingPath, "deck.pdf", m.store);
    expect(a2.id).toBe(a1.id);
    expect(await q("select 1 from template_attachments")).toHaveLength(1);
    expect([...m.objects.keys()]).toEqual([`blobs/${sha(bytes)}`]);
  });

  it("refuses bytes that are not pdf/png/jpeg/docx (an exe renamed .pdf, a .docm) and deletes the upload", async () => {
    const m = memoryStore();
    const exe = Buffer.concat([Buffer.from("MZ"), Buffer.alloc(100)]);
    const u = await upload(m, exe, "invoice.pdf");
    await expect(finalizeAttachment(owner, tpl, u.pendingPath, "invoice.pdf", m.store)).rejects.toMatchObject({ code: "type" });
    const z = new JSZip();
    z.file("[Content_Types].xml", "<Types/>");
    z.file("word/document.xml", "<w/>");
    z.file("word/vbaProject.bin", "x");
    const docm = await z.generateAsync({ type: "nodebuffer" });
    const u2 = await upload(m, docm, "letter.docx");
    await expect(finalizeAttachment(owner, tpl, u2.pendingPath, "letter.docx", m.store)).rejects.toMatchObject({
      code: "type",
      message: expect.stringContaining("(embedded documents stored uncompressed are not supported)"),
    });
    expect(m.objects.size).toBe(0);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(0);
  });

  it("keeps the extension consistent with the sniffed type and sanitises the name", async () => {
    const m = memoryStore();
    const z = new JSZip();
    z.file("[Content_Types].xml", "<Types/>");
    z.file("word/document.xml", "<w/>");
    const docx = await z.generateAsync({ type: "nodebuffer" });
    const u = await upload(m, docx, "proposal.docx");
    const a = await finalizeAttachment(owner, tpl, u.pendingPath, 'C:\\tmp\\pro"posal\r\n.docx', m.store);
    expect(a).toMatchObject({ filename: "proposal.docx", mime: DOCX_MIME });
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1]);
    const u2 = await upload(m, png, "chart.pdf");
    expect((await finalizeAttachment(owner, tpl, u2.pendingPath, "chart.pdf", m.store)).filename).toBe("chart.png");
  });

  it("re-checks the limits against what was actually uploaded", async () => {
    const m = memoryStore();
    const u = await createAttachmentUpload(owner, tpl, "a.pdf", 10, m.store);
    m.put(u.pendingPath, pdf(15 * MB)); // declared 10 bytes, uploaded more than 15 MB
    await expect(finalizeAttachment(owner, tpl, u.pendingPath, "a.pdf", m.store)).rejects.toMatchObject({ code: "too_large" });
    expect(m.objects.size).toBe(0);
    for (let i = 0; i < 3; i++) {
      await finalizeAttachment(owner, tpl, (await upload(m, pdf(10, String(i)))).pendingPath, `f${i}.pdf`, m.store);
    }
    const u4 = await createAttachmentUpload(owner, tpl, "a.pdf", 10, m.store).catch((e) => e);
    expect(u4).toMatchObject({ code: "too_many" });
  });

  it("refuses a path that is not pending/<uuid>, another user's template and a locked template", async () => {
    const m = memoryStore();
    await expect(finalizeAttachment(owner, tpl, "blobs/" + "a".repeat(64), "a.pdf", m.store)).rejects.toMatchObject({ code: "bad_upload" });
    await expect(finalizeAttachment(owner, tpl, "pending/../x", "a.pdf", m.store)).rejects.toMatchObject({ code: "bad_upload" });
    const u = await upload(m, pdf());
    await expect(finalizeAttachment(other, tpl, u.pendingPath, "a.pdf", m.store)).rejects.toMatchObject({ code: "not_found" });
    await lock();
    await expect(finalizeAttachment(owner, tpl, u.pendingPath, "a.pdf", m.store)).rejects.toMatchObject({ code: "locked" });
  });

  it("refuses a pending path issued for another template and leaves that upload alone (review M5)", async () => {
    const m = memoryStore();
    const tpl2 = (await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'T2', 'S', 'Body') returning id",
      [owner],
    ))[0].id;
    const u = await createAttachmentUpload(owner, tpl2, "a.pdf", 1010, m.store);
    m.put(u.pendingPath, pdf());
    await expect(finalizeAttachment(owner, tpl, u.pendingPath, "a.pdf", m.store)).rejects.toMatchObject({ code: "bad_upload" });
    expect(m.objects.has(u.pendingPath)).toBe(true);
    expect(m.calls.filter((c) => c.startsWith("download:"))).toEqual([]);
    // The old flat layout is refused too.
    await expect(
      finalizeAttachment(owner, tpl, "pending/00000000-0000-4000-8000-000000000000", "a.pdf", m.store),
    ).rejects.toMatchObject({ code: "bad_upload" });
  });

  it("a missing upload is bad_upload", async () => {
    const m = memoryStore();
    const u = await createAttachmentUpload(owner, tpl, "a.pdf", 10, m.store);
    await expect(finalizeAttachment(owner, tpl, u.pendingPath, "a.pdf", m.store)).rejects.toBeInstanceOf(AttachmentError);
  });
});

describe("fromDb (0012 trigger refusals)", () => {
  it("maps template_locked to its own copy constant, not a rewritten count (review M7)", () => {
    expect(() => fromDb(new Error("template_locked"))).toThrow(
      expect.objectContaining({ code: "locked", message: "Used by a live campaign. Duplicate it to make changes." }),
    );
    expect(() => fromDb(new Error("other"))).toThrow("other");
  });
});

describe("removeAttachment", () => {
  it("removes the row (the blob stays for GC) and is refused on a locked template", async () => {
    const m = memoryStore();
    const a = await finalizeAttachment(owner, tpl, (await upload(m, pdf())).pendingPath, "a.pdf", m.store);
    await expect(removeAttachment(other, tpl, a.id)).rejects.toMatchObject({ code: "not_found" });
    await lock();
    await expect(removeAttachment(owner, tpl, a.id)).rejects.toMatchObject({ code: "locked" });
    await q("update campaigns set status = 'cancelled'");
    await removeAttachment(owner, tpl, a.id);
    expect(await listTemplateAttachments(owner, tpl)).toEqual([]);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(1);
  });
});
