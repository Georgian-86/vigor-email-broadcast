import { ATTACHMENT_TYPES, type AttachmentMime } from "./limits";

const MAX_LEN = 120;

/**
 * A filename safe to put in MIME headers (Content-Type name=, Content-Disposition filename=):
 * only the last path segment, no CR/LF/quotes/control characters, at most 120 characters, and an
 * extension that matches the sniffed type (a PNG renamed .pdf is sent as .png, never as .pdf).
 */
export function sanitiseFilename(input: string, mime: AttachmentMime): string {
  const base = String(input ?? "").split(/[/\\]/).pop() ?? "";
  let name = base.replace(/[\u0000-\u001f\u007f"'`]/g, "").replace(/\s+/g, " ").trim();
  const exts = ATTACHMENT_TYPES[mime];
  const lower = name.toLowerCase();
  let ext = exts.find((e) => lower.endsWith(e));
  if (ext) {
    name = name.slice(0, name.length - ext.length);
    ext = name.length ? lower.slice(lower.length - ext.length) : exts[0];
  } else {
    // A wrong known extension is replaced; anything else stays part of the name.
    const other = /\.(pdf|png|jpe?g|docx?|docm)$/i.exec(name);
    if (other) name = name.slice(0, other.index);
    ext = exts[0];
  }
  name = name.replace(/[. ]+$/, "").trim();
  if (!name) name = "attachment";
  return name.slice(0, MAX_LEN - ext.length) + ext;
}
