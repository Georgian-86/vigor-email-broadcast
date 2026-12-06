/**
 * Splits template source into runs for the editor's highlight overlay. Mirrors the renderer's
 * token rules (render.ts): a valid `{{field}}` / `{{field|fallback}}`, any other `{{...}}` or stray
 * `{{` / `}}` (invalid), and single-brace spintax groups with at least one `|`.
 */
export type Segment = { kind: "text" | "placeholder" | "spintax" | "invalid"; text: string };

const SCAN = new RegExp(
  [
    String.raw`(\{\{\s*[A-Za-z0-9_]+\s*(?:\|[^{}]*)?\}\})`, // 1: placeholder
    String.raw`(\{\{(?:(?!\{\{)[^])*?\}\}|\{\{|\}\})`, // 2: invalid
    String.raw`(\{[^{}|]*\|[^{}]*\})`, // 3: spintax group
  ].join("|"),
  "g",
);

export function highlightSegments(src: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  const push = (kind: Segment["kind"], text: string) => {
    if (!text) return;
    const prev = out[out.length - 1];
    if (prev && prev.kind === "text" && kind === "text") prev.text += text;
    else out.push({ kind, text });
  };
  for (const m of src.matchAll(SCAN)) {
    push("text", src.slice(last, m.index));
    push(m[1] ? "placeholder" : m[2] ? "invalid" : "spintax", m[0]);
    last = m.index + m[0].length;
  }
  push("text", src.slice(last));
  return out;
}
