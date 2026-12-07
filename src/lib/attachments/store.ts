import { createClient } from "@supabase/supabase-js";

/**
 * Attachment bytes live in the private Storage bucket `attachments` (Phase 2 plan A1/A2), reached
 * only with the service role, server-side. Tests use memoryStore(); nothing in tests touches Storage.
 */
export const ATTACHMENT_BUCKET = "attachments";
export const DOWNLOAD_TIMEOUT_MS = 15_000;

export interface AttachmentStore {
  /** A one-time signed upload URL (and its token) for exactly `path`. */
  createUploadUrl(path: string): Promise<{ signedUrl: string; token: string }>;
  /** The object's bytes. Throws AttachmentStoreError (code only) on any failure or timeout. */
  download(path: string, timeoutMs?: number): Promise<Buffer>;
  /** Best effort: never throws. */
  remove(paths: string[]): Promise<void>;
}

export class AttachmentStoreError extends Error {
  constructor(readonly code: string) {
    super(`Attachment storage failed: ${code}`);
    this.name = "AttachmentStoreError";
  }
}

type Env = Record<string, string | undefined>;

export function supabaseStore(env: Env = process.env): AttachmentStore {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  const client = () => {
    if (!url || !key) throw new AttachmentStoreError("not_configured");
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).storage.from(
      ATTACHMENT_BUCKET,
    );
  };
  return {
    async createUploadUrl(path) {
      const { data, error } = await client().createSignedUploadUrl(path);
      if (error || !data) throw new AttachmentStoreError("sign_failed");
      return { signedUrl: data.signedUrl, token: data.token };
    },
    async download(path, timeoutMs = DOWNLOAD_TIMEOUT_MS) {
      // Aborts the request itself on timeout, so a hung download does not keep running.
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), timeoutMs);
      try {
        const { data, error } = await client().download(path, {}, { signal: ac.signal });
        if (ac.signal.aborted) throw new AttachmentStoreError("timeout");
        if (error || !data) throw new AttachmentStoreError("download_failed");
        return Buffer.from(await data.arrayBuffer());
      } catch (err) {
        if (err instanceof AttachmentStoreError) throw err;
        throw new AttachmentStoreError(ac.signal.aborted ? "timeout" : "download_failed");
      } finally {
        clearTimeout(timer);
      }
    },
    async remove(paths) {
      if (!paths.length) return;
      try {
        await client().remove(paths);
      } catch {
        /* best effort */
      }
    },
  };
}

/** In-memory store for tests and local runs without Storage. */
export function memoryStore(initial: Record<string, Buffer> = {}): AttachmentStore & {
  objects: Map<string, Buffer>;
  failDownloads: boolean;
} {
  const objects = new Map(Object.entries(initial));
  const store = {
    objects,
    failDownloads: false,
    async createUploadUrl(path: string) {
      return { signedUrl: `memory://${path}`, token: `tok-${path}` };
    },
    async download(path: string) {
      const b = objects.get(path);
      if (store.failDownloads || !b) throw new AttachmentStoreError("download_failed");
      return Buffer.from(b);
    },
    async remove(paths: string[]) {
      for (const p of paths) objects.delete(p);
    },
  };
  return store;
}
