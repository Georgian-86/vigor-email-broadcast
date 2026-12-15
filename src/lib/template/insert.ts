import { highlightSegments } from "./highlight";

/**
 * The template editor's "Insert" chips (simple UI Task 6). Each puts a placeholder at the cursor,
 * with a friendly fallback where a blank would read badly, so the existing lint stays quiet.
 */
export type InsertKey = "first_name" | "company" | "last_name";

export const INSERT_CHIPS: { key: InsertKey; label: string; token: string }[] = [
  { key: "first_name", label: "First name", token: "{{first_name|there}}" },
  { key: "company", label: "Company", token: "{{company|your team}}" },
  { key: "last_name", label: "Last name", token: "{{last_name}}" },
];

const TOKEN: Record<InsertKey, string> = Object.fromEntries(INSERT_CHIPS.map((c) => [c.key, c.token])) as Record<
  InsertKey,
  string
>;

/** A neighbour that would glue onto the token: a word character, or a brace that could change how it parses. */
const STICKY = /[\p{L}\p{N}_{}]/u;

/**
 * Inserts the chip's placeholder at `cursor` (or over a selection) and returns the new text and
 * the cursor just after the token. Pure. It never lands inside an existing `{{placeholder}}`,
 * malformed `{{...}}` or `{spin|tax}` group (it moves past it), and it adds a space where the token
 * would touch a word or a brace, so the result parses exactly as the source did plus one placeholder.
 */
export function insertPlaceholder(
  text: string,
  cursor: number | { start: number; end: number },
  key: InsertKey,
): { text: string; cursor: number } {
  const clamp = (n: number) => Math.min(Math.max(0, Math.trunc(Number.isFinite(n) ? n : text.length)), text.length);
  let start = clamp(typeof cursor === "number" ? cursor : cursor.start);
  let end = clamp(typeof cursor === "number" ? cursor : cursor.end);
  if (end < start) [start, end] = [end, start];

  // Move both ends out of any token they fall inside (strictly inside: its edges are safe).
  let at = 0;
  for (const s of highlightSegments(text)) {
    const from = at;
    const to = at + s.text.length;
    at = to;
    if (s.kind === "text") continue;
    if (start > from && start < to) start = to;
    if (end > from && end < to) end = to;
  }
  if (end < start) end = start;

  const before = text.slice(0, start);
  const after = text.slice(end);
  const lead = before && STICKY.test(before.slice(-1)) ? " " : "";
  const trail = after && STICKY.test(after[0]) ? " " : "";
  const inserted = `${lead}${TOKEN[key]}${trail}`;
  return { text: before + inserted + after, cursor: before.length + lead.length + TOKEN[key].length };
}
