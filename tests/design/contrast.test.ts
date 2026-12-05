import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "../../src/app/globals.css"), "utf8");

/** Hex custom properties declared directly inside the first block opened by `selector {`. */
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`no ${selector} block in globals.css`);
  const body = css.slice(start, css.indexOf("}", start));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]] = m[2].toUpperCase();
  return out;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex: string) =>
  rgb(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** `fg` at `alpha` composited over `bg` (as Tailwind's `bg-x/10` renders it). */
const over = (fg: string, alpha: number, bg: string) => {
  const [f, b] = [rgb(fg), rgb(bg)];
  return `#${f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
};

const themes = {
  dark: tokens(":root"),
  light: tokens('[data-theme="light"]'),
};

const REQUIRED = [
  "bg", "surface-1", "surface-2", "surface-3", "border", "border-strong", "text", "text-muted", "text-faint",
  "accent", "accent-fg", "accent-text", "accent-subtle", "success", "warning", "danger", "info", "brand-tile",
];

// Text pairs (4.5:1): where each text token is actually used.
const TEXT_PAIRS: [fg: string, bgs: string[]][] = [
  ["text", ["bg", "surface-1", "surface-2", "surface-3", "accent-subtle"]],
  ["text-muted", ["bg", "surface-1", "surface-2", "surface-3", "accent-subtle"]],
  ["text-faint", ["bg", "surface-1", "surface-2"]],
  ["accent-text", ["bg", "surface-1", "surface-2", "accent-subtle"]],
  ["accent-fg", ["accent"]],
  ["bg", ["danger"]], // danger button label
  ["success", ["bg", "surface-1", "surface-2", "accent-subtle"]],
  ["warning", ["bg", "surface-1", "surface-2", "accent-subtle"]],
  ["danger", ["bg", "surface-1", "surface-2", "accent-subtle"]],
  ["info", ["bg", "surface-1", "surface-2", "accent-subtle"]],
];
// Non-text pairs (3:1): component boundaries that must read, and the focus ring.
const UI_PAIRS: [fg: string, bgs: string[]][] = [
  ["border-strong", ["bg", "surface-1"]],
  ["accent-text", ["bg", "surface-1", "surface-2", "surface-3"]],
];
const SEMANTIC = ["success", "warning", "danger", "info"];

for (const [name, t] of Object.entries(themes)) {
  describe(`${name} theme`, () => {
    it("declares every token as a 6-digit hex", () => {
      expect(Object.keys(t)).toEqual(expect.arrayContaining(REQUIRED));
    });

    it("keeps the Vigor cobalt fill and the brand tile fixed", () => {
      expect(t.accent).toBe("#0356AB");
      expect(t["brand-tile"]).toBe("#0F0F0E");
    });

    it("derives accent-subtle from cobalt over surface-1", () => {
      expect(t["accent-subtle"]).toBe(over(t.accent, name === "dark" ? 0.18 : 0.08, t["surface-1"]));
    });

    for (const [fg, bgs] of TEXT_PAIRS)
      for (const bg of bgs)
        it(`${fg} on ${bg} >= 4.5:1`, () => {
          expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
        });

    for (const [fg, bgs] of UI_PAIRS)
      for (const bg of bgs)
        it(`${fg} vs ${bg} >= 3:1`, () => {
          expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(3);
        });

    // Badges render semantic text on a 10% tint of the same color, on surface-1 and surface-2.
    for (const s of SEMANTIC)
      for (const bg of ["surface-1", "surface-2"])
        it(`${s} badge text on its 10% tint over ${bg} >= 4.5:1`, () => {
          expect(contrast(t[s], over(t[s], 0.1, t[bg]))).toBeGreaterThanOrEqual(4.5);
        });

    if (name === "dark")
      it("uses off-black and off-white only", () => {
        // accent-fg is white by design (label on the cobalt fill); nothing else may be pure black/white.
        const values = Object.entries(t).filter(([k]) => k !== "accent-fg").map(([, v]) => v);
        expect(values).not.toContain("#000000");
        expect(values).not.toContain("#FFFFFF");
      });
  });
}
