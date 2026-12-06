import { describe, it, expect } from "vitest";
import { extractPlaceholders, renderTemplate, titleCaseName } from "@/lib/template/render";

const opts = { seed: "msg-1" };

describe("renderTemplate", () => {
  it("fills a placeholder", () => {
    expect(renderTemplate("Hi {{first_name}}", { first_name: "Asha" }, opts)).toEqual({
      output: "Hi Asha",
      missing: [],
      invalid: [],
    });
  });
  it("uses fallback for empty value", () => {
    expect(renderTemplate("Hi {{first_name|there}}", { first_name: "" }, opts)).toEqual({
      output: "Hi there",
      missing: [],
      invalid: [],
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
    expect(titleCaseName("McDonald")).toBe("McDonald");
    expect(titleCaseName("DeVries")).toBe("DeVries");
    expect(titleCaseName(" McDonald ")).toBe("McDonald");
  });
});

describe("invalid / malformed handling", () => {
  it("reports malformed placeholders and keeps them literal", () => {
    for (const bad of ["{{first name}}", "{{first-name}}", "{{first_name }", "{{first_name|{a|b}}}"]) {
      const r = renderTemplate(`Hi ${bad}!`, { first_name: "A" }, opts);
      expect(r.invalid.length).toBeGreaterThan(0);
      expect(r.output).toContain("Hi {{");
    }
    expect(renderTemplate("{{first name}}", {}, opts).invalid).toEqual(["{{first name}}"]);
  });
  it("does not let a bad token swallow a following valid placeholder", () => {
    const r = renderTemplate("{{first_name }  {{company}}", { company: "Acme" }, opts);
    expect(r.invalid).toEqual(["{{"]);
    expect(r.output).toBe("{{first_name }  Acme");
  });
  it("unbalanced spintax does not disable other groups", () => {
    const r = renderTemplate("{Hi|Hello} there {oops|x and {a|b}", {}, opts);
    expect(r.output).toMatch(/^(Hi|Hello) there /);
    expect(r.output).not.toMatch(/^\{/);
    expect(r.invalid.length).toBe(1);
  });
  it("inserts values literally without flagging them", () => {
    const r = renderTemplate("A {{x}} B {{y}}", { x: "{{z}}", y: "{a|b}" }, opts);
    expect(r.output).toBe("A {{z}} B {a|b}");
    expect(r.invalid).toEqual([]);
    expect(r.missing).toEqual([]);
  });
  it("whitespace-only value without fallback is missing", () => {
    expect(renderTemplate("{{x}}", { x: "   " }, opts).missing).toEqual(["x"]);
  });
  it("clean template has empty invalid", () => {
    expect(renderTemplate("Hi {{a|b}} {c|d}", {}, opts).invalid).toEqual([]);
  });
});

describe("renderTemplate escape: 'html'", () => {
  const opts = { seed: "s" };
  it("escapes substituted values but keeps the template's own markup", () => {
    const r = renderTemplate(
      '<p>Hi {{first_name}} at <b>{{company}}</b></p>',
      { first_name: "asha", company: '<img src="https://x/p.gif">&\'' },
      { ...opts, escape: "html" },
    );
    expect(r.output).toBe("<p>Hi Asha at <b>&lt;img src=&quot;https://x/p.gif&quot;&gt;&amp;&#39;</b></p>");
    expect(r.output).not.toContain("<img");
  });
  it("escapes fallbacks too", () => {
    expect(renderTemplate("<p>{{company|A&B}}</p>", {}, { ...opts, escape: "html" }).output).toBe("<p>A&amp;B</p>");
  });
  it("leaves values unescaped without the option (text body)", () => {
    expect(renderTemplate("{{company}}", { company: "<A&B>" }, opts).output).toBe("<A&B>");
  });
});
