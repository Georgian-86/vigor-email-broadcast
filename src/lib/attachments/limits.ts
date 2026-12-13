/**
 * Task 14 (owner-approved 2026-12-12): at most 3 files per template, 15 MB each, 17 MB in total.
 * 17 MB keeps the whole message under Gmail's 25 MB limit once the files are base64-encoded.
 * Migration 0012 enforces the same values in the database.
 */
export const ATTACHMENT_LIMITS = {
  maxFiles: 3,
  maxFileBytes: 15_728_640,
  maxTotalBytes: 17_825_792,
} as const;

export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type AttachmentMime = "application/pdf" | "image/png" | "image/jpeg" | typeof DOCX_MIME;

/** The only types accepted (bucket allowed_mime_types, 0012). Canonical extension first. */
export const ATTACHMENT_TYPES: Record<AttachmentMime, readonly string[]> = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  [DOCX_MIME]: [".docx"],
};

export const ATTACHMENT_ACCEPT = ".pdf,.png,.jpg,.jpeg,.docx";

/** Shown wherever a template with attachments is edited or scheduled. */
export const ATTACHMENT_WARNING =
  "Attachments on a first email lower inbox placement and are often blocked by recipient servers above 10 MB. Prefer a link when you can.";

export const isAttachmentMime = (m: string): m is AttachmentMime => Object.hasOwn(ATTACHMENT_TYPES, m);

/** MIME type for an allowed extension, else null. The bytes are checked again (sniff.ts). */
export function mimeForFilename(name: string): AttachmentMime | null {
  const ext = /\.[^.]+$/.exec(name.trim().toLowerCase())?.[0];
  if (!ext || ext === name.trim().toLowerCase()) return null;
  for (const [mime, exts] of Object.entries(ATTACHMENT_TYPES) as [AttachmentMime, readonly string[]][]) {
    if (exts.includes(ext)) return mime;
  }
  return null;
}

const MB = 1024 * 1024;

/** "12.4 MB", "17 MB"; a small non-empty total reads "< 0.1 MB", never "0 MB". */
export function formatMB(bytes: number): string {
  const v = Math.round((bytes / MB) * 10) / 10;
  if (bytes > 0 && v === 0) return "< 0.1 MB";
  return `${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1)} MB`;
}

/** A file's size: KB under 1 MB ("48 KB"), else MB ("12.4 MB"). */
export function formatSize(bytes: number): string {
  return bytes < MB ? `${Math.max(1, Math.ceil(bytes / 1024))} KB` : formatMB(bytes);
}

export type LimitCode = "too_many" | "too_large" | "total_too_large" | "empty";
export type LimitCheck = { ok: true } | { ok: false; code: LimitCode; message: string };

/** Whether one more file of `size` bytes fits next to `existing` (sizes of the files already attached). */
export function checkAttachmentLimits(existing: readonly number[], size: number): LimitCheck {
  const L = ATTACHMENT_LIMITS;
  if (!Number.isFinite(size) || size < 1) {
    return { ok: false, code: "empty", message: "That file is empty. Pick another file." };
  }
  if (existing.length >= L.maxFiles) {
    return { ok: false, code: "too_many", message: `A template can have at most ${L.maxFiles} attachments. Remove one first.` };
  }
  if (size > L.maxFileBytes) {
    return {
      ok: false,
      code: "too_large",
      message: `Each attachment can be at most ${formatMB(L.maxFileBytes)}. Compress it or share a link instead.`,
    };
  }
  const used = existing.reduce((a, b) => a + b, 0);
  if (used + size > L.maxTotalBytes) {
    return {
      ok: false,
      code: "total_too_large",
      message: `Attachments can total at most ${formatMB(L.maxTotalBytes)} per email; ${(Math.max(0, L.maxTotalBytes - used) / MB).toFixed(1)} MB left. Remove a file or share a link instead.`,
    };
  }
  return { ok: true };
}
