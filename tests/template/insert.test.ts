import { describe, expect, it } from "vitest";
import { highlightSegments } from "@/lib/template/highlight";
import { INSERT_CHIPS, insertPlaceholder, type InsertKey } from "@/lib/template/insert";
import { extractPlaceholders, findInvalidTokens, renderTemplate } from "@/lib/template/render";

const KEYS: InsertKey[] = ["first_name", "company", "last_name"];

describe("insertPlaceholder", () => {
  it("inserts each chip's token at the cursor and moves the cursor after it", () => {
    expect(insertPlaceholder("Hi ,", 3, "first_name")).toEqual({ text: "Hi {{first_name|there}},", cursor: 23 });
    expect(insertPlaceholder("About ", 6, "company")).toEqual({ text: "About {{company|your team}}", cursor: 27 });
    expect(insertPlaceholder("", 0, "last_name")).toEqual({ text: "{{last_name|}}", cursor: 14 });
  });

  it("adds a space when the token would touch a word", () => {
    expect(insertPlaceholder("Hi", 2, "first_name").text).toBe("Hi {{first_name|there}}");
    expect(insertPlaceholder("Hithere", 2, "first_name").text).toBe("Hi {{first_name|there}} there");
    expect(insertPlaceholder("Hi\n", 3, "first_name").text).toBe("Hi\n{{first_name|there}}");
  });

  it("replaces a selection", () => {
    expect(insertPlaceholder("Hi NAME, hello", { start: 3, end: 7 }, "first_name")).toEqual({
      text: "Hi {{first_name|there}}, hello",
      cursor: 23,
    });
  });

  it("never splits an existing placeholder or spintax group: it inserts after it", () => {
    const src = "{Hi|Hello} {{company}} ok";
    // Cursor inside "{Hi|Hello}" and inside "{{company}}".
    expect(insertPlaceholder(src, 2, "first_name").text).toBe("{Hi|Hello} {{first_name|there}} {{company}} ok");
    expect(insertPlaceholder(src, 14, "first_name").text).toBe("{Hi|Hello} {{company}} {{first_name|there}} ok");
  });

  it("clamps a cursor outside the text", () => {
    expect(insertPlaceholder("Hi", 99, "first_name").text).toBe("Hi {{first_name|there}}");
    expect(insertPlaceholder("Hi", -4, "first_name").text).toBe("{{first_name|there}} Hi");
  });

  it("only produces text the parser accepts", () => {
    const sources = ["", "Hi", "{Hi|Hello} there", "{{first_name}}", "a {{bad name}} b", "Dear ,\n\nThanks"];
    for (const src of sources)
      for (let at = 0; at <= src.length; at++)
        for (const key of KEYS) {
          const { text, cursor } = insertPlaceholder(src, at, key);
          // No new malformed tokens, the field is recognised, spintax groups survive.
          expect(findInvalidTokens(text)).toEqual(findInvalidTokens(src));
          expect(extractPlaceholders(text)).toContain(key);
          const groups = (s: string) => highlightSegments(s).filter((x) => x.kind === "spintax").map((x) => x.text);
          expect(groups(text)).toEqual(groups(src));
          expect(cursor).toBeGreaterThan(0);
          expect(cursor).toBeLessThanOrEqual(text.length);
        }
  });

  it("every chip renders for a contact without that field: nothing is left unresolved (fix round 1)", () => {
    const first = insertPlaceholder("", 0, "first_name").text;
    expect(renderTemplate(first, {}, { seed: "s" })).toMatchObject({ output: "there", missing: [] });
    const company = insertPlaceholder("", 0, "company").text;
    expect(renderTemplate(company, {}, { seed: "s" })).toMatchObject({ output: "your team", missing: [] });
    const last = insertPlaceholder("Hi Ana ,", 7, "last_name").text;
    expect(last).toBe("Hi Ana {{last_name|}},");
    expect(renderTemplate(last, { last_name: "" }, { seed: "s" })).toMatchObject({ output: "Hi Ana ,", missing: [] });
    expect(renderTemplate(last, {}, { seed: "s" })).toMatchObject({ missing: [] });
    for (const c of INSERT_CHIPS) expect(c.token).toMatch(/^\{\{[a-z_]+\|[^{}]*\}\}$/);
    expect(INSERT_CHIPS.map((c) => c.label)).toEqual(["First name", "Company", "Last name"]);
  });
});
