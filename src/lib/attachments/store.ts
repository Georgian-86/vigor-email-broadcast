import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { access, mkdir, readdir, readFile, rename, rm, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Object storage for attachments (Task 14): the PRIVATE Supabase Storage bucket `attachments`,
 * reached server-side with the service role only. Layout:
 *   pending/<templateId>/<uuid>   a browser upload through a signed upload URL, not yet verified;
 *                                 finalize only accepts it for that template (review M5)
 *   blobs/<sha256>   a verified file, stored once however many templates use it
 * Files never pass through a Vercel function on the way in (4.5 MB body limit).
 */
export const BUCKET = "attachments";
const UUID_RE = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const PENDING = new RegExp(`^pending/${UUID_RE}/${UUID_RE}$`);
const TEMPLATE_ID = new RegExp(`^${UUID_RE}$`);
const BLOB = /^blobs\/[0-9a-f]{64}$/;

export const isPendingPath = (p: string) => typeof p === "string" && PENDING.test(p);
/** True only for a pending upload issued for this template (review M5). */
export const isPendingPathFor = (p: string, templateId: string) =>
  isPendingPath(p) && p.startsWith(`pending/${String(templateId).toLowerCase()}/`);
export const newPendingPath = (templateId: string) => {
  const id = String(templateId).toLowerCase();
  if (!TEMPLATE_ID.test(id)) throw new StoreError("path");
  return `pending/${id}/${randomUUID()}`;
};
export const blobPath = (sha256: string) => `blobs/${sha256}`;

export interface StoredObject {
  path: string;
  createdAt: Date;
}

export interface AttachmentStore {
  /** A URL the browser PUTs the file to (signed, single path, short-lived). */
  createSignedUpload(path: string): Promise<{ url: string }>;
  /** Streams the object; aborts with the signal. */
  download(path: string, signal?: AbortSignal): Promise<AsyncIterable<Uint8Array>>;
  /** Moves from -> to; "exists" (and nothing moved) when `to` is already there. */
  move(from: string, to: string): Promise<"moved" | "exists">;
  remove(paths: string[]): Promise<void>;
  /** Objects under "blobs", or under every pending/<templateId>/ folder for "pending". */
  list(folder: "pending" | "blobs"): Promise<StoredObject[]>;
}

export class StoreConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StoreConfigError";
  }
}

export class StoreError extends Error {
  constructor(op: string) {
    // Operation only: storage errors can echo paths, which are fine, but never file contents.
    super(`attachment storage ${op} failed`);
    this.name = "StoreError";
  }
}

/** Storage said the object does not exist (a definite answer, unlike a timeout or a 5xx). */
export class StoreNotFoundError extends StoreError {
  constructor(op: string) {
    super(op);
    this.name = "StoreNotFoundError";
  }
}

/**
 * Storage's OBJECT-level "no such object" (review R1): the NoSuchKey code, or the "Object not found"
 * message older storage-api versions send with HTTP 400. Anything else that looks like a 404 ("Bucket
 * not found", a bare 404 from a wrong project URL or a proxy) is a misconfiguration: transient, so
 * the engine parks the mailbox instead of failing messages.
 */
function isNotFound(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  if (!e || typeof e !== "object") return false;
  return e.code === "NoSuchKey" || (typeof e.message === "string" && /^object not found$/i.test(e.message.trim()));
}

const assertPath = (p: string) => {
  if (!PENDING.test(p) && !BLOB.test(p)) throw new StoreError("path");
};

type Env = Record<string, string | undefined>;

/** Supabase Storage with the service role key (server-side only; never sent to a browser). */
export function supabaseStore(env: Env = process.env): AttachmentStore {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new StoreConfigError("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  const bucket = () =>
    createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).storage.from(BUCKET);

  return {
    async createSignedUpload(p) {
      assertPath(p);
      const { data, error } = await bucket().createSignedUploadUrl(p);
      if (error || !data) throw new StoreError("sign");
      return { url: data.signedUrl };
    },
    async download(p, signal) {
      assertPath(p);
      const { data, error } = await bucket().download(p, {}, { signal }).asStream();
      if (error && isNotFound(error)) throw new StoreNotFoundError("download");
      if (error || !data) throw new StoreError("download");
      return data as unknown as AsyncIterable<Uint8Array>;
    },
    async move(from, to) {
      assertPath(from);
      assertPath(to);
      const b = bucket();
      const there = await b.exists(to);
      if (there.data) return "exists";
      const { error } = await b.move(from, to);
      if (!error) return "moved";
      // A concurrent finalize of the same file may have won: that is a dedupe, not a failure.
      if ((await b.exists(to)).data) return "exists";
      throw new StoreError("move");
    },
    async remove(paths) {
      if (!paths.length) return;
      paths.forEach(assertPath);
      const { error } = await bucket().remove(paths);
      if (error) throw new StoreError("remove");
    },
    async list(folder) {
      const b = bucket();
      // One folder, paged. Storage returns sub-folders as entries with id null.
      const page = async (prefix: string) => {
        const files: StoredObject[] = [];
        const folders: string[] = [];
        for (let offset = 0; ; offset += 1000) {
          const { data, error } = await b.list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
          if (error || !data) throw new StoreError("list");
          for (const o of data) {
            if (o.id && o.created_at) files.push({ path: `${prefix}/${o.name}`, createdAt: new Date(o.created_at) });
            else if (!o.id) folders.push(`${prefix}/${o.name}`);
          }
          if (data.length < 1000) return { files, folders };
        }
      };
      const top = await page(folder);
      if (folder === "blobs") return top.files;
      const out: StoredObject[] = [];
      for (const f of top.folders) if (TEMPLATE_ID.test(f.slice("pending/".length))) out.push(...(await page(f)).files);
      return out;
    },
  };
}

/**
 * Local-disk store for development and e2e only (ATTACHMENT_STORE_DIR; refused in production).
 * Its "signed URL" is a one-time token file, consumed by /api/dev/attachment-upload.
 */
export function localStore(dir: string): AttachmentStore {
  const file = (p: string) => path.join(dir, p);
  const tokens = path.join(dir, ".tokens");
  return {
    async createSignedUpload(p) {
      assertPath(p);
      await mkdir(tokens, { recursive: true });
      const token = randomUUID();
      await writeFile(path.join(tokens, token), p, { flag: "wx" });
      return { url: `/api/dev/attachment-upload?token=${token}` };
    },
    async download(p) {
      assertPath(p);
      try {
        await access(file(p));
      } catch {
        throw new StoreNotFoundError("download");
      }
      return createReadStream(file(p));
    },
    async move(from, to) {
      assertPath(from);
      assertPath(to);
      await mkdir(path.dirname(file(to)), { recursive: true });
      try {
        await access(file(to));
        return "exists";
      } catch {
        await rename(file(from), file(to));
        return "moved";
      }
    },
    async remove(paths) {
      for (const p of paths) {
        assertPath(p);
        await unlink(file(p)).catch(() => undefined);
      }
    },
    async list(folder) {
      const files = async (rel: string) => {
        const out: StoredObject[] = [];
        for (const name of await readdir(file(rel)).catch(() => [] as string[])) {
          const s = await stat(path.join(file(rel), name)).catch(() => null);
          if (s?.isFile()) out.push({ path: `${rel}/${name}`, createdAt: s.mtime });
        }
        return out;
      };
      if (folder === "blobs") return files("blobs");
      const out: StoredObject[] = [];
      for (const id of await readdir(file("pending")).catch(() => [] as string[])) {
        if (TEMPLATE_ID.test(id)) out.push(...(await files(`pending/${id}`)));
      }
      return out;
    },
  };
}

/** Writes a dev upload for a token issued by localStore.createSignedUpload; one use only. */
export async function localStoreAccept(dir: string, token: string, body: Buffer): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/.test(token)) return false;
  const t = path.join(dir, ".tokens", token);
  let p: string;
  try {
    p = await readFile(t, "utf8");
  } catch {
    return false;
  }
  await rm(t, { force: true });
  if (!PENDING.test(p)) return false;
  await mkdir(path.dirname(path.join(dir, p)), { recursive: true });
  await writeFile(path.join(dir, p), body, { flag: "wx" });
  return true;
}

/** Local store only outside production and only when ATTACHMENT_STORE_DIR is set; else Supabase. */
export function localStoreDir(env: Env = process.env): string | null {
  const dir = env.ATTACHMENT_STORE_DIR?.trim();
  if (!dir) return null;
  if (env.VERCEL_ENV === "production") throw new StoreConfigError("ATTACHMENT_STORE_DIR must not be set in production");
  return dir;
}

export function storeFromEnv(env: Env = process.env): AttachmentStore {
  const dir = localStoreDir(env);
  return dir ? localStore(dir) : supabaseStore(env);
}
