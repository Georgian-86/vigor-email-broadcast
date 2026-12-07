/** PRD R7 attachment limits, shared by upload validation, the MIME builder and the tick. */
export const MAX_ATTACHMENTS = 3;
export const MAX_ATTACHMENT_TOTAL_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENT_FILENAME = 100;

/** Allowed content types, keyed by the file extensions accepted for each. */
export const ATTACHMENT_TYPES = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
} as const satisfies Record<string, readonly string[]>;

export type AttachmentMime = keyof typeof ATTACHMENT_TYPES;

export function isAttachmentMime(s: string): s is AttachmentMime {
  return Object.prototype.hasOwnProperty.call(ATTACHMENT_TYPES, s);
}

/**
 * The filename problem, if any: empty, too long, a control character (CR/LF would inject MIME
 * headers) or a path separator. Null when the name is fine.
 */
export function filenameProblem(name: string): string | null {
  if (!name.trim()) return "filename_empty";
  if (name.length > MAX_ATTACHMENT_FILENAME) return "filename_too_long";
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(name)) return "filename_control_char";
  if (/[\\/]/.test(name)) return "filename_path";
  return null;
}

/** The file's extension matches one allowed for its declared content type. */
export function extensionMatches(name: string, mime: AttachmentMime): boolean {
  const lower = name.toLowerCase();
  return ATTACHMENT_TYPES[mime].some((ext) => lower.endsWith(ext));
}
