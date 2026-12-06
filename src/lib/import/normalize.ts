// Zero-width chars, BOM, word joiner and non-breaking space.
export const INVISIBLE = /[​-‍⁠﻿ ]/g;
const MAILTO = /^mailto:/i;
const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

/** Returns a clean lower-case address, or null if `raw` is not a valid single address. */
export function normalizeEmail(raw: string): string | null {
  let s = (raw ?? "").replace(INVISIBLE, "").trim();
  const angle = s.match(/<([^<>]*)>/);
  if (angle) s = angle[1].trim();
  s = s.replace(MAILTO, "").trim().toLowerCase();
  if (!s || /\s/.test(s)) return null;
  if (s.split("@").length !== 2) return null;
  return EMAIL_RE.test(s) ? s : null;
}
