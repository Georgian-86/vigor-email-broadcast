import { withService } from "@/lib/db/server";
import { blobPath, type AttachmentStore } from "./store";

/** Pending uploads and unreferenced blobs are kept this long (an upload in progress, an undo). */
export const GC_AGE_MS = 24 * 60 * 60 * 1000;
const BATCH = 1000;

/**
 * Daily attachment GC (Task 14), run by /api/engine/gc from pg_cron. Deletes:
 *  - pending/* objects older than 24 h (uploads never finalized), and
 *  - blobs that no template references, older than 24 h: the storage object, then the row.
 * Blob rows are locked (`for update skip locked`) while their objects are deleted, so a finalize of
 * the same file waits and then re-creates the row and object (finalize touches created_at).
 * Counts only in the result: no filenames.
 */
export async function collectAttachmentGarbage(
  store: AttachmentStore,
  now: Date = new Date(),
): Promise<{ pendingDeleted: number; blobsDeleted: number }> {
  const cutoff = new Date(now.getTime() - GC_AGE_MS);

  const stale = (await store.list("pending")).filter((o) => o.createdAt < cutoff).map((o) => o.path);
  for (let i = 0; i < stale.length; i += BATCH) await store.remove(stale.slice(i, i + BATCH));

  let blobsDeleted = 0;
  for (;;) {
    const n = await withService(async (c) => {
      const { rows } = await c.query<{ sha256: string }>(
        `select b.sha256 from attachment_blobs b
          where b.created_at < $1
            and not exists (select 1 from template_attachments ta where ta.blob_sha256 = b.sha256)
          order by b.created_at
          limit $2
            for update skip locked`,
        [cutoff, BATCH],
      );
      if (!rows.length) return 0;
      const shas = rows.map((r) => r.sha256);
      // Object first: if Storage fails, the transaction rolls back and the rows stay for next time.
      await store.remove(shas.map(blobPath));
      await c.query("delete from attachment_blobs where sha256 = any($1::text[])", [shas]);
      return shas.length;
    });
    blobsDeleted += n;
    if (n < BATCH) break;
  }
  return { pendingDeleted: stale.length, blobsDeleted };
}
