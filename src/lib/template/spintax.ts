/** Deterministic PRNG: cyrb128 string hash seeding a mulberry32 generator. */
function cyrb128(str: string): number {
  let h1 = 1779033703,
    h2 = 3144134277,
    h3 = 1013904242,
    h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  return (h1 ^ h2 ^ h3 ^ h4) >>> 0;
}

/** Same seed (e.g. message id) always yields the same sequence in [0, 1). */
export function seededRng(seed: string): () => number {
  let a = cyrb128(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Unbalanced extends Error {}

/** Index just past the `}` matching the `{` at `start`; `{{...}}` pairs are skipped. */
function findGroupEnd(text: string, start: number): number {
  let depth = 0;
  let i = start;
  while (i < text.length) {
    if (text.startsWith("{{", i)) {
      const close = text.indexOf("}}", i + 2);
      if (close === -1) throw new Unbalanced();
      i = close + 2;
      continue;
    }
    const ch = text[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i + 1;
    }
    i++;
  }
  throw new Unbalanced();
}

/** Split on top-level `|` (ignoring nested groups and `{{...}}`). */
function splitOptions(inner: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < inner.length; ) {
    if (inner.startsWith("{{", i)) {
      const close = inner.indexOf("}}", i + 2);
      const end = close === -1 ? inner.length : close + 2;
      cur += inner.slice(i, end);
      i = end;
      continue;
    }
    const ch = inner[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    if (ch === "|" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
    i++;
  }
  parts.push(cur);
  return parts;
}

function expand(text: string, rng: () => number): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text.startsWith("{{", i)) {
      const close = text.indexOf("}}", i + 2);
      if (close === -1) throw new Unbalanced();
      out += text.slice(i, close + 2);
      i = close + 2;
    } else if (text[i] === "{") {
      const end = findGroupEnd(text, i);
      const inner = text.slice(i + 1, end - 1);
      const options = splitOptions(inner);
      if (options.length === 1) {
        out += "{" + expand(inner, rng) + "}";
      } else {
        out += expand(options[Math.floor(rng() * options.length)], rng);
      }
      i = end;
    } else if (text[i] === "}") {
      throw new Unbalanced();
    } else {
      out += text[i++];
    }
  }
  return out;
}

/** Expands `{a|b|{c|d}}` groups. Unbalanced braces: returns text unchanged. Never throws. */
export function expandSpintax(text: string, rng: () => number): string {
  try {
    return expand(text, rng);
  } catch (e) {
    if (e instanceof Unbalanced) return text;
    throw e;
  }
}
