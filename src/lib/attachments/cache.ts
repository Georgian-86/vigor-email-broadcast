import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readdir, readFile, rename, stat, unlink, utimes } from "node:fs/promises";
import path from "node:path";
import type { Readable } from "node:stream";
import { ATTACHMENT_LIMITS } from "./limits";

/**
 * Per-instance cache of attachment blobs for the send path (Task 14). Most emails of a campaign
 * carry the same files, so a warm function instance downloads each blob from Storage once instead
 * of once per email (Supabase egress). Correctness never depends on the cache: every read, hit or
 * miss, is checked against its sha256 before use, and a bad file is deleted.
 */

/** The blob could not be used (hash mismatch, too large): nothing was sent. Never a send outcome. */
export class AttachmentIntegrityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AttachmentIntegrityError";
  }
}

/**
 * The download ended with a different byte count than attachment_blobs.size_bytes (review R3): a
 * truncated transfer, not proof the stored file is bad. Transient: never remembered, never fails a
 * message.
 */
export class AttachmentSizeMismatchError extends Error {
  constructor() {
    super("attachment download size does not match the recorded size");
    this.name = "AttachmentSizeMismatchError";
  }
}

export type BlobSource = (sha256: string, signal?: AbortSignal) => Promise<Readable | AsyncIterable<Uint8Array>>;

export interface AttachmentCache {
  readonly dir: string;
  readonly maxBytes: number;
  /** The verified bytes of blobs/<sha256>; `size` (attachment_blobs.size_bytes) is checked when given. */
  get(sha256: string, signal?: AbortSignal, size?: number): Promise<Buffer>;
  stats(): { hits: number; misses: number };
}

export const CACHE_DIR = "/tmp/vigor-att";
export const CACHE_MAX_BYTES = 200 * 1024 * 1024;
const SHA = /^[0-9a-f]{64}$/;
const TMP_PREFIX = ".tmp-";
/** A temp file this old belongs to a download that was killed (review M2). */
const STALE_TMP_MS = 10 * 60_000;
/** Hits evict too, but at most this often (a stat of every file per send would be wasteful). */
const EVICT_EVERY_MS = 60_000;
/** A blob that failed verification is refused without downloading for this long. */
export const BAD_BLOB_MEMO_MS = 5 * 60_000;
/** A missing object is remembered only briefly (review R2): an operator may restore it. */
export const MISSING_BLOB_MEMO_MS = 60_000;

/** How long to remember a failure without downloading again; 0 for transient failures. */
const memoFor = (err: unknown) =>
  err instanceof AttachmentIntegrityError
    ? BAD_BLOB_MEMO_MS
    : err instanceof Error && err.name === "StoreNotFoundError"
      ? MISSING_BLOB_MEMO_MS
      : 0;

const digest = (b: Buffer) => createHash("sha256").update(b).digest("hex");

export function createAttachmentCache(opts: {
  source: BlobSource;
  dir?: string;
  maxBytes?: number;
  log?: (event: string, data: object) => void;
  /** Milliseconds now, for the eviction throttle and the bad-blob memo (tests). */
  clock?: () => number;
}): AttachmentCache {
  const dir = opts.dir ?? CACHE_DIR;
  const maxBytes = opts.maxBytes ?? CACHE_MAX_BYTES;
  const log = opts.log ?? ((e, d) => console.info(e, d));
  const counts = { hits: 0, misses: 0 };
  const clock = opts.clock ?? Date.now;
  let lastEvict = 0;
  const bad = new Map<string, { until: number; err: unknown }>();

  async function readVerified(file: string, sha: string): Promise<Buffer | null> {
    let buf: Buffer;
    try {
      buf = await readFile(file);
    } catch {
      return null;
    }
    if (digest(buf) === sha) return buf;
    await unlink(file).catch(() => undefined);
    return null;
  }

  async function evict(keep: string): Promise<void> {
    lastEvict = clock();
    const entries = await readdir(dir).catch(() => [] as string[]);
    const files: { name: string; size: number; used: number }[] = [];
    for (const name of entries) {
      if (name.startsWith(TMP_PREFIX)) {
        // Left behind by a download whose function was killed: never renamed, never counted.
        const s = await stat(path.join(dir, name)).catch(() => null);
        if (s && Date.now() - s.mtimeMs > STALE_TMP_MS) await unlink(path.join(dir, name)).catch(() => undefined);
        continue;
      }
      if (!SHA.test(name)) continue;
      const s = await stat(path.join(dir, name)).catch(() => null);
      if (s) files.push({ name, size: s.size, used: Math.max(s.atimeMs, s.mtimeMs) });
    }
    let total = files.reduce((a, f) => a + f.size, 0);
    files.sort((a, b) => a.used - b.used);
    for (const f of files) {
      if (total <= maxBytes) break;
      if (f.name === keep) continue;
      await unlink(path.join(dir, f.name)).catch(() => undefined);
      total -= f.size;
    }
  }

  async function download(sha: string, file: string, signal?: AbortSignal, expected?: number): Promise<Buffer> {
    await mkdir(dir, { recursive: true });
    const tmp = path.join(dir, `${TMP_PREFIX}${randomUUID()}`);
    const fh = await open(tmp, "wx");
    let ok = false;
    try {
      const hash = createHash("sha256");
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of await opts.source(sha, signal)) {
        const c = Buffer.from(chunk as Uint8Array);
        size += c.length;
        if (size > ATTACHMENT_LIMITS.maxFileBytes) throw new AttachmentIntegrityError("attachment blob exceeds 15 MB");
        hash.update(c);
        chunks.push(c);
        await fh.write(c);
      }
      if (expected !== undefined && size !== expected) throw new AttachmentSizeMismatchError();
      if (hash.digest("hex") !== sha) throw new AttachmentIntegrityError("attachment blob sha256 mismatch");
      await fh.close();
      await rename(tmp, file); // atomic: readers see the whole file or none
      ok = true;
      return Buffer.concat(chunks, size);
    } finally {
      if (!ok) {
        await fh.close().catch(() => undefined);
        await unlink(tmp).catch(() => undefined);
      }
    }
  }

  return {
    dir,
    maxBytes,
    async get(sha, signal, size) {
      if (!SHA.test(sha)) throw new AttachmentIntegrityError("attachment id must be a sha256 hex digest");
      const file = path.join(dir, sha);
      const cached = await readVerified(file, sha);
      if (cached) {
        counts.hits++;
        const now = new Date();
        await utimes(file, now, now).catch(() => undefined);
        if (clock() - lastEvict >= EVICT_EVERY_MS) await evict(sha);
        log("attachments.cache", { ...counts });
        return cached;
      }
      const known = bad.get(sha);
      if (known && known.until > clock()) throw known.err;
      bad.delete(sha);
      counts.misses++;
      let buf: Buffer;
      try {
        buf = await download(sha, file, signal, size);
      } catch (err) {
        const ms = memoFor(err);
        if (ms) bad.set(sha, { until: clock() + ms, err });
        throw err;
      }
      await evict(sha);
      log("attachments.cache", { ...counts });
      return buf;
    },
    stats: () => ({ ...counts }),
  };
}
