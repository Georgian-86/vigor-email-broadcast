import { expandSpintaxReport, seededRng } from "./spintax";

const VALID_SRC = String.raw`\{\{\s*([A-Za-z0-9_]+)\s*(?:\|([^{}]*))?\}\}`;
const PLACEHOLDER = new RegExp(VALID_SRC, "g");
// Valid placeholder | any other {{...}} (not spanning another {{) | stray {{ or }}
const TOKEN = new RegExp(
  `${VALID_SRC}|\\{\\{(?:(?!\\{\\{)[^])*?\\}\\}|\\{\\{|\\}\\}`,
  "g",
);
const NAME_FIELDS = new Set(["first_name", "last_name"]);

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** "  JOHN " -> "John", "o'neil" -> "O'Neil", "mary-jane" -> "Mary-Jane". */
export function titleCaseName(s: string): string {
  const t = s.trim();
  // Mixed case (McDonald, DeVries) is deliberate: leave as typed.
  if (t !== t.toLowerCase() && t !== t.toUpperCase()) return t;
  return t
    .toLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** Unique lowercase field names used by `{{field}}` / `{{field|fallback}}`, in order of appearance. */
export function extractPlaceholders(tpl: string): string[] {
  const seen = new Set<string>();
  for (const m of tpl.matchAll(PLACEHOLDER)) seen.add(m[1].toLowerCase());
  return [...seen];
}

/** Malformed `{{...}}` tokens and stray `{{` / `}}` in a template (raw text, pre-spintax). */
export function findInvalidTokens(tpl: string): string[] {
  const bad: string[] = [];
  for (const m of tpl.matchAll(TOKEN)) if (m[1] === undefined) bad.push(m[0]);
  return bad;
}

/**
 * Spintax is expanded first (seeded, so preview == sent for the same seed),
 * then placeholders are filled in a single pass, so substituted values are never
 * re-scanned. Missing values without a fallback render as '' and go in `missing`;
 * malformed placeholders / unbalanced spintax stay literal and go in `invalid`.
 * The send gate must block when missing.length || invalid.length.
 * `escape: 'html'` HTML-escapes substituted values (and fallbacks) for an html body, so a
 * contact value can never inject markup (e.g. a remote <img>); the template's own markup is kept.
 */
export function renderTemplate(
  tpl: string,
  vars: Record<string, string | undefined>,
  opts: { seed: string; escape?: "html" },
): { output: string; missing: string[]; invalid: string[] } {
  const out = opts.escape === "html" ? escapeHtml : (v: string) => v;
  const lookup = new Map<string, string | undefined>();
  for (const [k, v] of Object.entries(vars)) lookup.set(k.toLowerCase(), v);

  const spun = expandSpintaxReport(tpl, seededRng(opts.seed));
  const missing = new Set<string>();
  const invalid: string[] = [...spun.unbalanced];
  const output = spun.text.replace(TOKEN, (m, field: string | undefined, fallback: string | undefined) => {
    if (field === undefined) {
      invalid.push(m);
      return m;
    }
    const key = field.toLowerCase();
    const raw = lookup.get(key)?.trim();
    if (raw) return out(NAME_FIELDS.has(key) ? titleCaseName(raw) : raw);
    if (fallback !== undefined) return out(fallback.trim());
    missing.add(key);
    return "";
  });
  return { output, missing: [...missing], invalid };
}
