import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { leaveUserRole, withService, withUser } from "@/lib/db/server";
import {
  MAX_ATTACHMENTS,
  MAX_ATTACHMENT_TOTAL_BYTES,
  extensionMatches,
  filenameProblem,
  isAttachmentMime,
  type AttachmentMime,
} from "./limits";
import { contentMatches } from "./sniff";
import type { AttachmentStore } from "./store";

/**
 * Campaign attachments (PRD R7, Phase 2 plan A1). Bytes never pass through a Vercel function:
 * the browser uploads to a one-time signed Storage URL, then confirmAttachment re-reads the
 * object server-side and checks its real size and content before the row is written. Only the
 * owner (or an admin) of a campaign still in `draft` may change its attachments.
 */

export type AttachmentErrorCode =
  | "not_found"
  | "not_draft"
  | "too_many"
  | "too_large"
  | "bad_type"
  | "bad_name"
  | "content_mismatch"
  | "upload_missing"
  | "bad_path";

const COPY: Record<AttachmentErrorCode, string> = {
  not_found: "Campaign not found. It may have been removed, or it belongs to someone else.",
  not_draft: "This campaign is no longer a draft, so its attachments cannot change.",
  too_many: `A campaign can have at most ${MAX_ATTACHMENTS} attachments.`,
  too_large: "Attachments can total at most 10 MB per campaign.",
  bad_type: "Attach a PDF, PNG, JPG or DOCX file.",
  bad_name: "Rename the file: use at most 100 characters and no slashes.",
  content_mismatch: "The file's content does not match its type. Export it again as a PDF, PNG, JPG or DOCX.",
  upload_missing: "The upload did not finish. Try attaching the file again.",
  bad_path: "That upload does not belong to this campaign.",
};

export class AttachmentError extends Error {
  constructor(readonly code: AttachmentErrorCode) {
    super(COPY[code]);
    this.name = "AttachmentError";
  }
}

export interface AttachmentRow {
  id: string;
  filename: string;
  mime: AttachmentMime;
  size_bytes: number;
}

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

/** Locks the campaign row for this user (RLS) and requires it to be a draft. */
async function lockDraft(c: PoolClient, campaignId: string): Promise<void> {
  if (!UUID.test(String(campaignId))) throw new AttachmentError("not_found");
  const { rows } = await c.query<{ status: string }>("select status from campaigns where id = $1 for update", [
    campaignId,
  ]);
  if (!rows[0]) throw new AttachmentError("not_found");
  if (rows[0].status !== "draft") throw new AttachmentError("not_draft");
}

async function existing(c: PoolClient, campaignId: string): Promise<{ count: number; total: number }> {
  const { rows } = await c.query<{ count: number; total: number }>(
    "select count(*)::int as count, coalesce(sum(size_bytes), 0)::bigint::float8 as total from attachments where campaign_id = $1",
    [campaignId],
  );
  return rows[0];
}

function checkDeclared(filename: string, mime: string): asserts mime is AttachmentMime {
  if (filenameProblem(filename)) throw new AttachmentError("bad_name");
  if (!isAttachmentMime(mime) || !extensionMatches(filename, mime)) throw new AttachmentError("bad_type");
}

export function listAttachments(userId: string, campaignId: string): Promise<AttachmentRow[]> {
  if (!UUID.test(String(campaignId))) return Promise.resolve([]);
  return withUser(userId, async (c) => {
    const { rows } = await c.query<AttachmentRow>(
      "select id, filename, mime, size_bytes::float8 as size_bytes from attachments where campaign_id = $1 order by created_at, id",
      [campaignId],
    );
    return rows;
  });
}

/** Step 1: limits on the declared file, then a signed upload URL for a fresh path. */
export async function requestAttachmentUpload(
  userId: string,
  campaignId: string,
  file: { filename: string; mime: string; size: number },
  store: AttachmentStore,
): Promise<{ path: string; token: string; signedUrl: string }> {
  campaignId = String(campaignId ?? "").toLowerCase(); // the row's path check compares lower-case text
  const filename = String(file?.filename ?? "").trim();
  checkDeclared(filename, String(file?.mime ?? ""));
  const size = Number(file?.size);
  if (!Number.isFinite(size) || size <= 0) throw new AttachmentError("upload_missing");
  const path = `${campaignId}/${randomUUID()}`;
  await withUser(userId, async (c) => {
    await lockDraft(c, campaignId);
    const cur = await existing(c, campaignId);
    if (cur.count >= MAX_ATTACHMENTS) throw new AttachmentError("too_many");
    if (cur.total + size > MAX_ATTACHMENT_TOTAL_BYTES) throw new AttachmentError("too_large");
  });
  const signed = await store.createUploadUrl(path);
  return { path, ...signed };
}

/** True when an attachments row already uses this object (it must then never be deleted). */
async function referenced(path: string): Promise<boolean> {
  return withService(async (c) => {
    const { rowCount } = await c.query("select 1 from attachments where storage_path = $1", [path]);
    return (rowCount ?? 0) > 0;
  });
}

/**
 * Step 2: after the browser upload. Checks the campaign is the user's draft first (nothing is
 * read or deleted for anyone else), reads the object back, checks its real size and content,
 * then records it under the campaign lock (limits re-checked). Rows are written by the app, not
 * the rep's role (0012). On failure the object is deleted, unless a row already uses it.
 */
export async function confirmAttachment(
  userId: string,
  campaignId: string,
  file: { path: string; filename: string; mime: string },
  store: AttachmentStore,
): Promise<AttachmentRow> {
  campaignId = String(campaignId ?? "").toLowerCase(); // the row's path check compares lower-case text
  const path = String(file?.path ?? "");
  const [dir, name, ...rest] = path.split("/");
  if (!UUID.test(String(campaignId)) || dir !== campaignId || !UUID.test(name ?? "") || rest.length) {
    throw new AttachmentError("bad_path");
  }
  // Ownership before any Storage access: another user learns nothing and deletes nothing.
  const visible = await withUser(userId, async (c) => (await c.query("select 1 from campaigns where id = $1", [campaignId])).rowCount);
  if (!visible) throw new AttachmentError("not_found");

  const filename = String(file?.filename ?? "").trim();
  try {
    checkDeclared(filename, String(file?.mime ?? ""));
    const mime = file.mime as AttachmentMime;
    let bytes: Buffer;
    try {
      bytes = await store.download(path);
    } catch {
      throw new AttachmentError("upload_missing");
    }
    if (bytes.length === 0) throw new AttachmentError("upload_missing");
    if (bytes.length > MAX_ATTACHMENT_TOTAL_BYTES) throw new AttachmentError("too_large");
    if (!(await contentMatches(bytes, mime))) throw new AttachmentError("content_mismatch");

    return await withUser(userId, async (c) => {
      await lockDraft(c, campaignId);
      const cur = await existing(c, campaignId);
      if (cur.count >= MAX_ATTACHMENTS) throw new AttachmentError("too_many");
      if (cur.total + bytes.length > MAX_ATTACHMENT_TOTAL_BYTES) throw new AttachmentError("too_large");
      // Checked as the user above (same transaction, campaign row locked); written as the app.
      await leaveUserRole(c);
      const { rows } = await c.query<AttachmentRow>(
        `insert into attachments (campaign_id, storage_path, filename, mime, size_bytes)
         values ($1, $2, $3, $4, $5)
         returning id, filename, mime, size_bytes::float8 as size_bytes`,
        [campaignId, path, filename, mime, bytes.length],
      );
      await auditWith(c, "attachment.added", "campaign", campaignId, { attachment_id: rows[0].id, mime, size_bytes: bytes.length }, userId);
      return rows[0];
    });
  } catch (err) {
    // A duplicate or late confirm must not delete the object an existing row points to.
    const inUse = await referenced(path).catch(() => true);
    if (!inUse) await store.remove([path]);
    if (err instanceof AttachmentError) throw err;
    if ((err as { code?: string })?.code === "23505") throw new AttachmentError("upload_missing");
    throw err;
  }
}

export async function removeAttachment(
  userId: string,
  campaignId: string,
  attachmentId: string,
  store: AttachmentStore,
): Promise<void> {
  campaignId = String(campaignId ?? "").toLowerCase(); // the row's path check compares lower-case text
  if (!UUID.test(String(attachmentId))) throw new AttachmentError("not_found");
  const path = await withUser(userId, async (c) => {
    await lockDraft(c, campaignId);
    const { rows } = await c.query<{ storage_path: string }>(
      "select storage_path from attachments where id = $1 and campaign_id = $2",
      [attachmentId, campaignId],
    );
    if (!rows[0]) throw new AttachmentError("not_found");
    await leaveUserRole(c);
    await c.query("delete from attachments where id = $1", [attachmentId]);
    await auditWith(c, "attachment.removed", "campaign", campaignId, { attachment_id: attachmentId }, userId);
    return rows[0].storage_path;
  });
  await store.remove([path]);
}
