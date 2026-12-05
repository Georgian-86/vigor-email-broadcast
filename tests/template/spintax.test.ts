import { describe, it, expect } from "vitest";
import { expandSpintax, seededRng } from "@/lib/template/spintax";

describe("seededRng", () => {
  it("is deterministic and in [0,1)", () => {
    const a = seededRng("seed");
    const b = seededRng("seed");
    for (let i = 0; i < 20; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
  it("differs across seeds", () => {
    expect(seededRng("a")()).not.toBe(seededRng("b")());
  });
});

describe("expandSpintax", () => {
  const valid = new Set(["Hi a", "Hi b", "Hi c", "Hello a", "Hello b", "Hello c"]);
  it("expands nested groups to valid combos", () => {
    for (let i = 0; i < 30; i++) {
      expect(valid.has(expandSpintax("{Hi|Hello} {a|{b|c}}", seededRng(`s${i}`)))).toBe(true);
    }
  });
  it("covers all options over many seeds", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) seen.add(expandSpintax("{Hi|Hello} {a|{b|c}}", seededRng(`s${i}`)));
    expect(seen).toEqual(valid);
  });
  it("leaves placeholders untouched", () => {
    expect(expandSpintax("{{x}} {{y|a|b}} {p|p}", seededRng("1"))).toBe("{{x}} {{y|a|b}} p");
  });
  it("leaves single-option braces literal", () => {
    expect(expandSpintax("a {foo} b", seededRng("1"))).toBe("a {foo} b");
  });
  it("returns unbalanced text unchanged", () => {
    expect(expandSpintax("{a|b", seededRng("1"))).toBe("{a|b");
    expect(expandSpintax("a|b} {c|d}", seededRng("1"))).toMatch(/^a\|b\} [cd]$/);
    expect(expandSpintax("{x {a|a}", seededRng("1"))).toBe("{x a");
  });
});
