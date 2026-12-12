/**
 * Minimal CSS colour parsing for the signature cleaner's hidden-text checks (signature-policy.ts).
 * Anything it cannot parse is treated as unknown, and the caller drops the declaration.
 */

/** r, g, b in 0..255; a in 0..1. */
export type Rgba = [number, number, number, number];

/** CSS basic colours plus a few common extended names. Unknown names do not parse. */
const NAMED: Record<string, string> = {
  black: "000000", silver: "c0c0c0", gray: "808080", grey: "808080", white: "ffffff", maroon: "800000",
  red: "ff0000", purple: "800080", fuchsia: "ff00ff", magenta: "ff00ff", green: "008000", lime: "00ff00",
  olive: "808000", yellow: "ffff00", navy: "000080", blue: "0000ff", teal: "008080", aqua: "00ffff",
  cyan: "00ffff", orange: "ffa500", darkgray: "a9a9a9", darkgrey: "a9a9a9", dimgray: "696969",
  dimgrey: "696969", lightgray: "d3d3d3", lightgrey: "d3d3d3", darkblue: "00008b", darkgreen: "006400",
  darkred: "8b0000", gold: "ffd700", crimson: "dc143c", royalblue: "4169e1", steelblue: "4682b4",
  dodgerblue: "1e90ff", slategray: "708090", slategrey: "708090", darkslategray: "2f4f4f",
  darkslategrey: "2f4f4f", firebrick: "b22222", darkorange: "ff8c00", whitesmoke: "f5f5f5",
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;

/** A number or percentage; percentages scale to `full`. */
function channel(s: string, full: number): number | undefined {
  const m = new RegExp(`^(${NUM})(%?)$`, "i").exec(s);
  if (!m) return undefined;
  const n = Number(m[1]);
  return m[2] ? (n / 100) * full : n;
}

function alpha(s: string | undefined): number | undefined {
  if (s === undefined) return 1;
  const a = channel(s, 1);
  return a === undefined ? undefined : clamp(a, 0, 1);
}

/** Splits "a, b, c, d" or "a b c / d" into [a, b, c, d?]; undefined on mixed or wrong arity. */
function args(inner: string): string[] | undefined {
  const s = inner.trim();
  let parts: string[];
  if (s.includes(",")) {
    if (s.includes("/")) return undefined;
    parts = s.split(",").map((p) => p.trim());
  } else {
    const [main, a, ...rest] = s.split("/");
    if (rest.length) return undefined;
    parts = main.trim().split(/\s+/);
    if (a !== undefined) parts.push(a.trim());
  }
  return parts.length === 3 || parts.length === 4 ? parts : undefined;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

export function parseColor(value: string): Rgba | undefined {
  const v = value.toLowerCase().replace(/\s*!important\s*$/, "").trim();
  if (v === "transparent") return [0, 0, 0, 0];
  const named = NAMED[v];
  const hex = named ?? /^#([0-9a-f]{3,8})$/.exec(v)?.[1];
  if (hex) {
    if (![3, 4, 6, 8].includes(hex.length)) return undefined;
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    const n = (i: number) => parseInt(full.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), full.length === 8 ? n(6) / 255 : 1];
  }
  const fn = /^(rgba?|hsla?)\(([^()]*)\)$/.exec(v);
  if (!fn) return undefined;
  const parts = args(fn[2]);
  if (!parts) return undefined;
  const a = alpha(parts[3]);
  if (a === undefined) return undefined;
  if (fn[1].startsWith("rgb")) {
    const rgb = parts.slice(0, 3).map((p) => channel(p, 255));
    if (rgb.some((c) => c === undefined)) return undefined;
    const [r, g, b] = rgb.map((c) => clamp(c as number, 0, 255));
    return [r, g, b, a];
  }
  const hm = new RegExp(`^(${NUM})(deg)?$`, "i").exec(parts[0]);
  const s = /%$/.test(parts[1]) ? channel(parts[1], 1) : undefined;
  const l = /%$/.test(parts[2]) ? channel(parts[2], 1) : undefined;
  if (!hm || s === undefined || l === undefined) return undefined;
  const hue = ((Number(hm[1]) % 360) + 360) % 360;
  const [r, g, b] = hslToRgb(hue, clamp(s, 0, 1), clamp(l, 0, 1));
  return [r, g, b, a];
}

function luminance([r, g, b]: Rgba): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast of `fg` (composited over the opaque `bg`) against `bg`. */
export function contrast(fg: Rgba, bg: Rgba): number {
  const a = fg[3];
  const shown: Rgba = [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  const l1 = luminance(shown);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export const WHITE: Rgba = [255, 255, 255, 1];
