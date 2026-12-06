// Client-safe import limits (no parser imports). Phase 1 sends the file as base64 inside a
// server action, so the request must fit Vercel's 4.5 MB function body limit (final review I2).
// Larger files need a direct-to-Storage upload (Phase 2).
export const MAX_IMPORT_BYTES = 3 * 1024 * 1024;

/** base64 inflates by 4/3; anything longer cannot decode to a file under MAX_IMPORT_BYTES. */
export const MAX_IMPORT_BASE64_CHARS = Math.ceil((MAX_IMPORT_BYTES * 4) / 3) + 16;
