import { describe, expect, it } from "vitest";
import { highlightSegments } from "@/lib/template/highlight";

describe("highlightSegments", () => {
  it("splits placeholders, spintax groups and invalid tokens; joins back to the source", () => {
    const src = "{Hi|Hello} {{first_name|there}}, about {{ company }} {{bad name}} }} done";
    const segs = highlightSegments(src);
    expect(segs.map((s) => s.text).join("")).toBe(src);
    expect(segs.filter((s) => s.kind !== "text")).toEqual([
      { kind: "spintax", text: "{Hi|Hello}" },
      { kind: "placeholder", text: "{{first_name|there}}" },
      { kind: "placeholder", text: "{{ company }}" },
      { kind: "invalid", text: "{{bad name}}" },
      { kind: "invalid", text: "}}" },
    ]);
  });

  it("leaves single braces without alternatives as text", () => {
    expect(highlightSegments("a {b} c")).toEqual([{ kind: "text", text: "a {b} c" }]);
  });

  it("returns no segments for an empty string", () => {
    expect(highlightSegments("")).toEqual([]);
  });
});
