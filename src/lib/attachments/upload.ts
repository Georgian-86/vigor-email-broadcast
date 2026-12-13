import { createHash } from "node:crypto";
import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { withService, withUser } from "@/lib/db/server";
import { LOCKED_BY_LIVE_CAMPAIGN_COPY, liveCampaignCount, lockedCopy } from "@/lib/template/save";
import { sanitiseFilename } from "./filename";
import { ATTACHMENT_LIMITS, checkAttachmentLimits, mimeForFilename, type AttachmentMime, type LimitCode } from "./limits";
import { createSniffer } from "./sniff";
import { blobPath, isPendingPathFor, newPendingPath, type AttachmentStore } from "./store";

/**
 * Template attachments (Task 14). The browser uploads straight to Storage (signed URL to
 * pending/<templateId>/<uuid>); finalize then reads that object once, as a stream, through sha256 and the
 * magic-byte check, and either moves it to blobs/<sha256> or (same file already stored) deletes it.
 * Ownership and the R28 lock are checked under RLS; the 0012 trigger enforces the limits and the
 * lock again for every writer.
 */

export type AttachmentErrorCode = "not_found" | "locked" | "type" | "bad_upload" | LimitCode;

const COPY: Record<Exclude<AttachmentErrorCode, LimitCode | "locked">, string> = {
  not_found: "Template not found. It may have been removed, or it belongs to someone else.",
  type:
    "Only PDF, PNG, JPEG and Word (.docx) files can be attached. Macro-enabled documents are refused (embedded documents stored uncompressed are not supported).",
  bad_upload: "The upload did not arrive. Try attaching the file again.",
};

export class AttachmentError extends Error {
  constructor(
    readonly code: AttachmentErrorCode,
    message?: string,
  ) {
    super(message ?? (code in COPY ? COPY[code as keyof typeof COPY] : code));
    this.name = "AttachmentError";
  }
}

export type TemplateAttachment = {
  id: string;
  filename: string;
  size_bytes: number;
  mime: AttachmentMime;
  position: number;
};

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/** Template visible to the actor (RLS: owner or admin) and not locked; `for update` orders adds. */
async function lockTemplate(c: PoolClient, templateId: string): Promise<void> {
  if (!UUID.test(templateId)) throw new AttachmentError("not_found");
  const t = await c.query("select 1 from templates where id = $1 for update", [templateId]);
  if (!t.rowCount) throw new AttachmentError("not_found");
  const live = await liveCampaignCount(c, templateId);
  if (live > 0) throw new AttachmentError("locked", lockedCopy(live));
}

async function attachedSizes(c: PoolClient, templateId: string): Promise<{ sha256: string; size: number }[]> {
  const { rows } = await c.query<{ sha256: string; size: number }>(
    `select b.sha256, b.size_bytes as size from template_attachments ta
       join attachment_blobs b on b.sha256 = ta.blob_sha256 where ta.template_id = $1`,
    [templateId],
  );
  return rows;
}

function assertLimits(existing: number[], size: number): void {
  const r = checkAttachmentLimits(existing, size);
  if (!r.ok) throw new AttachmentError(r.code, r.message);
}

/** Maps the 0012 trigger's refusals to AttachmentError (exported for tests). */
export function fromDb(err: unknown): never {
  const msg = (err as { message?: unknown })?.message;
  if (msg === "template_locked") throw new AttachmentError("locked", LOCKED_BY_LIVE_CAMPAIGN_COPY);
  if (msg === "attachments_too_many") assertLimits(new Array(ATTACHMENT_LIMITS.maxFiles).fill(1), 1);
  if (msg === "attachments_too_large") assertLimits([ATTACHMENT_LIMITS.maxTotalBytes], 1);
  throw err;
}

/**
 * Step 1: checks ownership, the lock and the limits for a file of `size` bytes, then returns a
 * signed upload URL for a fresh pending/<templateId>/<uuid>. The type comes from the extension here; the
 * bytes are checked at finalize.
 */
export async function createAttachmentUpload(
  userId: string,
  templateId: string,
  filename: string,
  size: number,
  store: AttachmentStore,
): Promise<{ pendingPath: string; uploadUrl: string; mime: AttachmentMime }> {
  await withUser(userId, async (c) => {
    await lockTemplate(c, templateId);
    const mime = mimeForFilename(String(filename ?? ""));
    if (!mime) throw new AttachmentError("type");
    assertLimits((await attachedSizes(c, templateId)).map((r) => r.size), Number(size));
  });
  const mime = mimeForFilename(String(filename))!;
  const pendingPath = newPendingPath(templateId);
  const { url } = await store.createSignedUpload(pendingPath);
  return { pendingPath, uploadUrl: url, mime };
}

/** Streams the object once: sha256, magic bytes and size, holding one chunk at a time. */
async function inspect(store: AttachmentStore, p: string): Promise<{ sha256: string; size: number; mime: AttachmentMime | null }> {
  let stream: AsyncIterable<Uint8Array>;
  try {
    stream = await store.download(p);
  } catch {
    throw new AttachmentError("bad_upload");
  }
  const hash = createHash("sha256");
  const sniff = createSniffer();
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > ATTACHMENT_LIMITS.maxFileBytes) assertLimits([], size);
    hash.update(chunk);
    sniff.update(chunk);
  }
  return { sha256: hash.digest("hex"), size, mime: sniff.result() };
}

/**
 * Step 3 (after the browser's PUT). On any refusal the pending object is deleted. A blob whose
 * attachment row could not be written stays unreferenced and is removed by the daily GC.
 */
export async function finalizeAttachment(
  userId: string,
  templateId: string,
  pendingPath: string,
  filename: string,
  store: AttachmentStore,
): Promise<TemplateAttachment> {
  // Only an upload issued for this template (review M5); another template's upload is left alone.
  if (!isPendingPathFor(pendingPath, templateId)) throw new AttachmentError("bad_upload");
  // Fast refusal before reading anything.
  await withUser(userId, (c) => lockTemplate(c, templateId));

  let moved = false;
  try {
    const f = await inspect(store, pendingPath);
    if (!f.mime) throw new AttachmentError("type");
    const mime = f.mime;
    const name = sanitiseFilename(String(filename ?? ""), mime);

    // Already on this template: nothing to add (idempotent).
    const existing = await withUser(userId, async (c) => {
      await lockTemplate(c, templateId);
      const rows = await attachedSizes(c, templateId);
      if (rows.some((r) => r.sha256 === f.sha256)) return byBlob(c, templateId, f.sha256);
      assertLimits(rows.map((r) => r.size), f.size);
      return null;
    });
    if (existing) {
      await store.remove([pendingPath]);
      moved = true;
      return existing;
    }

    // The blob row first, touching created_at: a blob in use is never older than 24 h for the GC,
    // and the GC holds this row's lock while it deletes the object (no race with this move).
    await withService((c) =>
      c.query(
        `insert into attachment_blobs (sha256, size_bytes, mime) values ($1, $2, $3)
         on conflict (sha256) do update set created_at = now()`,
        [f.sha256, f.size, mime],
      ),
    );
    const res = await store.move(pendingPath, blobPath(f.sha256));
    if (res === "exists") await store.remove([pendingPath]);
    moved = true;

    return await withUser(userId, async (c) => {
      await lockTemplate(c, templateId);
      let added: { id: string } | undefined;
      try {
        ({ rows: [added] } = await c.query<{ id: string }>(
          `insert into template_attachments (template_id, blob_sha256, filename, position)
           values ($1, $2, $3, (select coalesce(max(position), 0) + 1 from template_attachments where template_id = $1))
           on conflict (template_id, blob_sha256) do nothing returning id`,
          [templateId, f.sha256, name],
        ));
      } catch (err) {
        fromDb(err);
      }
      if (added) {
        await auditWith(c, "template.attachment_added", "template", templateId, { attachment_id: added.id, size_bytes: f.size }, userId);
      }
      return byBlob(c, templateId, f.sha256);
    });
  } finally {
    if (!moved) await store.remove([pendingPath]).catch(() => undefined);
  }
}

async function byBlob(c: PoolClient, templateId: string, sha256: string): Promise<TemplateAttachment> {
  const { rows } = await c.query<TemplateAttachment>(
    `select ta.id, ta.filename, b.size_bytes, b.mime, ta.position
       from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
      where ta.template_id = $1 and ta.blob_sha256 = $2`,
    [templateId, sha256],
  );
  if (!rows[0]) throw new AttachmentError("not_found");
  return rows[0];
}

async function listIn(c: PoolClient, templateId: string): Promise<TemplateAttachment[]> {
  const { rows } = await c.query<TemplateAttachment>(
    `select ta.id, ta.filename, b.size_bytes, b.mime, ta.position
       from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
      where ta.template_id = $1 order by ta.position, ta.created_at`,
    [templateId],
  );
  return rows;
}

/** The template's attachments as the actor can see them (RLS), in send order. */
export function listTemplateAttachments(userId: string, templateId: string): Promise<TemplateAttachment[]> {
  if (!UUID.test(templateId)) return Promise.resolve([]);
  return withUser(userId, (c) => listIn(c, templateId));
}

/** Removes one attachment (refused while the template is locked). The blob is left for the GC. */
export async function removeAttachment(userId: string, templateId: string, attachmentId: string): Promise<void> {
  if (!UUID.test(String(attachmentId))) throw new AttachmentError("not_found");
  await withUser(userId, async (c) => {
    await lockTemplate(c, templateId);
    let removed = 0;
    try {
      removed = (await c.query("delete from template_attachments where id = $1 and template_id = $2", [attachmentId, templateId])).rowCount ?? 0;
    } catch (err) {
      fromDb(err);
    }
    if (!removed) throw new AttachmentError("not_found");
    await auditWith(c, "template.attachment_removed", "template", templateId, { attachment_id: attachmentId }, userId);
  });
}
