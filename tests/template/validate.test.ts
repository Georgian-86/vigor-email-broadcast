import { describe, expect, it } from "vitest";
import { TEMPLATE_LIMITS, utf8Bytes, validateTemplate } from "@/lib/template/validate";

const base = { name: "Intro", subject: "Quick question, {{first_name}}", body_text: "Hi {{first_name}},", body_html: null };

describe("validateTemplate (R25 caps, R26 policy, text part required)", () => {
  it("trims and accepts a valid template; blank html becomes null", () => {
    const r = validateTemplate({ ...base, name: "  Intro  ", body_html: "   " });
    expect(r).toEqual({ ok: true, value: { ...base, name: "Intro", body_html: null } });
  });

  it("requires a name, a subject and a plain-text body", () => {
    const r = validateTemplate({ name: " ", subject: "", body_text: "  \n", body_html: null });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors).sort()).toEqual(["body_text", "name", "subject"]);
    expect(r.errors.body_text).toMatch(/plain-text/i);
  });

  it("caps the subject at 300 characters", () => {
    expect(validateTemplate({ ...base, subject: "a".repeat(300) }).ok).toBe(true);
    const r = validateTemplate({ ...base, subject: "a".repeat(301) });
    expect(r.ok || r.errors.subject).toMatch(/300 characters/);
  });

  it("caps body_text and body_html at 20 KB of UTF-8", () => {
    expect(TEMPLATE_LIMITS.bodyBytes).toBe(20 * 1024);
    expect(validateTemplate({ ...base, body_text: "a".repeat(20 * 1024) }).ok).toBe(true);
    const text = validateTemplate({ ...base, body_text: "a".repeat(20 * 1024 + 1) });
    expect(text.ok || text.errors.body_text).toMatch(/20 KB/);
    // 7,000 three-byte characters is 21,000 bytes.
    const html = validateTemplate({ ...base, body_html: "€".repeat(7000) });
    expect(html.ok || html.errors.body_html).toMatch(/20 KB/);
  });

  it("rejects html that breaks the no-tracking policy", () => {
    const r = validateTemplate({ ...base, body_html: '<p>Hi</p><img src="https://t.example/p.gif">' });
    expect(r.ok || r.errors.body_html).toMatch(/img/);
  });

  it("counts bytes, not characters", () => {
    expect(utf8Bytes("é€")).toBe(5);
  });
});
