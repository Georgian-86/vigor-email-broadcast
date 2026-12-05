import { describe, it, expect } from "vitest";
import { extractPlaceholders, renderTemplate, titleCaseName } from "@/lib/template/render";

const opts = { seed: "msg-1" };

describe("renderTemplate", () => {
  it("fills a placeholder", () => {
    expect(renderTemplate("Hi {{first_name}}", { first_name: "Asha" }, opts)).toEqual({
      output: "Hi Asha",
      missing: [],
    });
  });
  it("uses fallback for empty value", () => {
    expect(renderTemplate("Hi {{first_name|there}}", { first_name: "" }, opts)).toEqual({
      output: "Hi there",
      missing: [],
    });
  });
  it("reports missing without fallback", () => {
    const r = renderTemplate("Hi {{first_name}}", {}, opts);
    expect(r.missing).toEqual(["first_name"]);
    expect(r.output).toBe("Hi ");
  });
  it("tolerates spaces and is case-insensitive", () => {
    expect(renderTemplate("At {{ company }} / {{Company}}", { company: "Acme" }, opts).output).toBe(
      "At Acme / Acme",
    );
    expect(renderTemplate("{{COMPANY}}", { Company: "Acme" }, opts).output).toBe("Acme");
  });
  it("title-cases first/last names only", () => {
    const r = renderTemplate("{{first_name}} {{last_name}} @ {{company}}", {
      first_name: "JOHN",
      last_name: "o'neil",
      company: "ACME inc",
    }, opts);
    expect(r.output).toBe("John O'Neil @ ACME inc");
  });
  it("runs spintax before placeholders, deterministically per seed", () => {
    const tpl = "{Hi|Hello|Hey} {{first_name}}, {a|b|c|d}";
    const a = renderTemplate(tpl, { first_name: "Asha" }, { seed: "x" });
    const b = renderTemplate(tpl, { first_name: "Asha" }, { seed: "x" });
    expect(a).toEqual(b);
    expect(a.output).toMatch(/^(Hi|Hello|Hey) Asha, [a-d]$/);
    const outs = new Set<string>();
    for (let i = 0; i < 50; i++) outs.add(renderTemplate(tpl, { first_name: "A" }, { seed: `s${i}` }).output);
    expect(outs.size).toBeGreaterThanOrEqual(2);
  });
  it("does not treat placeholder fallback pipes as spintax", () => {
    expect(renderTemplate("{{first_name|dear friend}}", {}, opts).output).toBe("dear friend");
  });
});

describe("extractPlaceholders", () => {
  it("dedupes and strips fallbacks", () => {
    expect(extractPlaceholders("{{a}} {{ b|x }} {{A}} {{a|y}}")).toEqual(["a", "b"]);
  });
});

describe("titleCaseName", () => {
  it("handles cases", () => {
    expect(titleCaseName("  JOHN ")).toBe("John");
    expect(titleCaseName("o'neil")).toBe("O'Neil");
    expect(titleCaseName("mary-jane")).toBe("Mary-Jane");
    expect(titleCaseName("")).toBe("");
  });
});
