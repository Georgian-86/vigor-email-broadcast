import { describe, it, expect } from "vitest";
import { lintTemplate } from "@/lib/template/lint";
import { FOLLOWUP_TEMPLATE_SUBJECT, isFollowupTemplateSubject } from "@/lib/template/followup";

const codes = (s: string, b: string) => lintTemplate(s, b).map((i) => i.code);

describe("lintTemplate", () => {
  it("clean template has no issues", () => {
    expect(lintTemplate("Quick question", "Hi {{first_name|there}}, worth a chat? {{email}}")).toEqual([]);
  });
  it("flags >2 links, not 2", () => {
    expect(codes("s", "http://a.com https://b.com")).not.toContain("too_many_links");
    const issues = lintTemplate("s", "http://a.com https://b.com www.c.com");
    expect(issues.find((i) => i.code === "too_many_links")?.severity).toBe("warn");
  });
  it("flags url shorteners", () => {
    expect(codes("s", "see bit.ly/x")).toContain("url_shortener");
    expect(codes("s", "see https://tinyurl.com/abc")).toContain("url_shortener");
  });
  it("flags images", () => {
    expect(codes("s", 'hi <img src="x">')).toContain("image");
  });
  it("flags spam phrases", () => {
    expect(codes("FREE!!!", "b")).toContain("spam_phrase");
    expect(codes("s", "We are 100% guaranteed")).toContain("spam_phrase");
  });
  it("flags all caps words and ignores acronyms", () => {
    expect(codes("s", "this is AMAZING stuff")).toContain("all_caps");
    expect(codes("s", "improve ROI with SEO and B2B")).not.toContain("all_caps");
    expect(codes("URGENT REPLY NEEDED", "b")).toContain("all_caps");
  });
  it("flags placeholders without fallback except email", () => {
    const issues = lintTemplate("Hi {{first_name}}", "{{company|your team}} {{email}} {{city}}");
    const missing = issues.filter((i) => i.code === "missing_placeholder_fallback");
    expect(missing).toHaveLength(2);
    expect(missing.map((m) => m.message).join(" ")).toMatch(/first_name/);
    expect(missing.map((m) => m.message).join(" ")).toMatch(/city/);
    expect(missing.every((m) => m.severity === "warn")).toBe(true);
  });
  it("flags invalid placeholders and unbalanced spintax", () => {
    for (const bad of ["{{first name}}", "{{first-name}}", "{{first_name }", "{{first_name|{a|b}}}", "{oops|x"]) {
      const i = lintTemplate("s", `hi ${bad}`).filter((x) => x.code === "invalid_placeholder");
      expect(i.length, bad).toBeGreaterThan(0);
      expect(i[0].severity).toBe("warn");
    }
    expect(codes("s", "hi {{first_name|x}} {a|b}")).not.toContain("invalid_placeholder");
  });

  it("links in the enabled signature count toward the link limit (and only links)", () => {
    const sig = "DANA REP\nwww.vigor.com | LinkedIn (https://www.linkedin.com/in/dana)\nM: +1 555 123 4567 {{x}} guaranteed";
    expect(codes("s", "See https://a.com")).not.toContain("too_many_links");
    const withSig = lintTemplate("s", "See https://a.com", { signature: sig });
    expect(withSig.find((i) => i.code === "too_many_links")?.message).toMatch(/^3 links found \(2 in your signature\)/);
    // The signature is not template text: no caps, spam-phrase or placeholder warnings from it.
    expect(withSig.map((i) => i.code)).toEqual(["too_many_links"]);
  });

  it("a shortener in the signature is flagged", () => {
    expect(lintTemplate("s", "Hi", { signature: "bit.ly/dana" }).map((i) => i.code)).toContain("url_shortener");
  });

  it("Task 21 fix 1: as a first email, warns about a template written as a follow-up", () => {
    const issues = lintTemplate(FOLLOWUP_TEMPLATE_SUBJECT, "Hi {{first_name|there}}", { firstEmail: true });
    expect(issues).toEqual([
      {
        code: "followup_subject",
        severity: "warn",
        message: "This template was written as a follow-up. Give it a real subject before using it as a first email.",
      },
    ]);
    // Only as a first email (the Templates editor does not pass it), and only for that subject.
    expect(codes(FOLLOWUP_TEMPLATE_SUBJECT, "Hi {{first_name|there}}")).toEqual([]);
    expect(lintTemplate("Quick question", "Hi {{first_name|there}}", { firstEmail: true })).toEqual([]);
    expect(isFollowupTemplateSubject(" Following up ")).toBe(true);
    expect(isFollowupTemplateSubject("Following up on our call")).toBe(false);
  });
});

