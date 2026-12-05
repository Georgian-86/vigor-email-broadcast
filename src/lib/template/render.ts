import { expandSpintax, seededRng } from "./spintax";

const PLACEHOLDER = /\{\{\s*([A-Za-z0-9_]+)\s*(?:\|([^{}]*))?\}\}/g;
const NAME_FIELDS = new Set(["first_name", "last_name"]);

/** "  JOHN " -> "John", "o'neil" -> "O'Neil", "mary-jane" -> "Mary-Jane". */
export function titleCaseName(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** Unique lowercase field names used by `{{field}}` / `{{field|fallback}}`, in order of appearance. */
export function extractPlaceholders(tpl: string): string[] {
  const seen = new Set<string>();
  for (const m of tpl.matchAll(PLACEHOLDER)) seen.add(m[1].toLowerCase());
  return [...seen];
}

/**
 * Spintax is expanded first (seeded, so preview == sent for the same seed),
 * then placeholders are filled. Missing values without a fallback render as ''
 * and are reported in `missing`.
 */
export function renderTemplate(
  tpl: string,
  vars: Record<string, string | undefined>,
  opts: { seed: string },
): { output: string; missing: string[] } {
  const lookup = new Map<string, string | undefined>();
  for (const [k, v] of Object.entries(vars)) lookup.set(k.toLowerCase(), v);

  const spun = expandSpintax(tpl, seededRng(opts.seed));
  const missing = new Set<string>();
  const output = spun.replace(PLACEHOLDER, (_m, field: string, fallback: string | undefined) => {
    const key = field.toLowerCase();
    const raw = lookup.get(key)?.trim();
    if (raw) return NAME_FIELDS.has(key) ? titleCaseName(raw) : raw;
    if (fallback !== undefined) return fallback.trim();
    missing.add(key);
    return "";
  });
  return { output, missing: [...missing] };
}
