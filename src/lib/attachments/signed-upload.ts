/**
 * The browser's PUT of a file to a Supabase Storage signed upload URL (Task 14). It mirrors what
 * storage-js `uploadToSignedUrl` sends for a raw (non-FormData) body: PUT, the file's type as
 * content-type (Storage checks it against the bucket's allowed_mime_types), `x-upsert: false` (a
 * pending path is never overwritten) and `cache-control: max-age=3600` (storage-js's default).
 * No Authorization header: the token in the URL is the credential. Pinned against storage-js by
 * tests/attachments/supabase-store.test.ts.
 */
export function signedUploadRequest(mime: string): { method: "PUT"; headers: Record<string, string> } {
  return {
    method: "PUT",
    headers: { "content-type": mime, "x-upsert": "false", "cache-control": "max-age=3600" },
  };
}
