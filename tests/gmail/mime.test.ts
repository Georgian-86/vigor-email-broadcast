import { describe, it, expect } from "vitest";
import { buildMime, MimeError, type OutgoingMail } from "@/lib/gmail/mime";

const base: OutgoingMail = {
  from: { name: "Dana Rep", email: "dana@vigor.com" },
  to: "lead@example.com",
  subject: "Quick question",
  text: "Hi Lead,\n\nSee https://example.com/page for details.\n",
  unsubscribeUrl: "https://app.vigor.com/u/TOKEN.abc",
  unsubscribeMailto: "mailto:unsub@vigor.com?subject=unsubscribe",
  messageId: "abc123@vigor.com",
  postalAddress: "1 Main St, Springfield, USA",
};

async function decode(m: OutgoingMail): Promise<string> {
  const raw = await buildMime(m);
  expect(raw).toMatch(/^[A-Za-z0-9_-]+$/); // base64url, no padding/+/ /
  const mime = Buffer.from(raw, "base64url").toString("utf8");
  // Undo quoted-printable in the body only (soft breaks + =XX); headers stay as emitted.
  const i = mime.indexOf("\r\n\r\n");
  const body = mime
    .slice(i)
    .replace(/=\r\n/g, "")
    .replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  return mime.slice(0, i) + body;
}
/** Header block with RFC 5322 folding undone. */
const headers = (mime: string) =>
  mime.split("\r\n\r\n")[0].replace(/\r\n[ \t]+/g, " ");

describe("buildMime headers", () => {
  it("emits List-Unsubscribe exactly, mailto first then https", async () => {
    const h = headers(await decode(base));
    expect(h).toContain(
      "List-Unsubscribe: <mailto:unsub@vigor.com?subject=unsubscribe>, <https://app.vigor.com/u/TOKEN.abc>",
    );
    expect(h).toContain("List-Unsubscribe-Post: List-Unsubscribe=One-Click");
  });

  it("normalises Message-ID with or without angle brackets", async () => {
    expect(headers(await decode(base))).toContain("Message-ID: <abc123@vigor.com>");
    const h = headers(await decode({ ...base, messageId: "<abc123@vigor.com>" }));
    expect(h).toContain("Message-ID: <abc123@vigor.com>");
    expect(h).not.toContain("<<");
  });

  it("sets In-Reply-To and References when provided", async () => {
    const h = headers(
      await decode({ ...base, inReplyTo: "<p1@x.com>", references: "<p0@x.com> <p1@x.com>" }),
    );
    expect(h).toContain("In-Reply-To: <p1@x.com>");
    expect(h).toContain("References: <p0@x.com> <p1@x.com>");
  });

  it("omits In-Reply-To/References when absent", async () => {
    const h = headers(await decode(base));
    expect(h).not.toMatch(/In-Reply-To|References/i);
  });

  it("RFC 2047-encodes a non-ASCII from-name and subject", async () => {
    const h = headers(
      await decode({ ...base, from: { name: "Zoë Ñandú", email: "z@vigor.com" }, subject: "Café ☕" }),
    );
    expect(h).toMatch(/From: =\?UTF-8\?[QB]\?[^?]+\?= <z@vigor.com>/);
    expect(h).toMatch(/Subject: =\?UTF-8\?[QB]\?[^?]+\?=/);
  });
});

describe("buildMime body", () => {
  it("is text/plain only when no html is given, and appends the footer", async () => {
    const mime = await decode(base);
    expect(mime).toMatch(/Content-Type: text\/plain/i);
    expect(mime).not.toMatch(/multipart\/alternative/i);
    expect(mime).not.toMatch(/text\/html/i);
    expect(mime).toContain("If you'd rather not hear from me, unsubscribe here: https://app.vigor.com/u/TOKEN.abc");
    expect(mime).toContain("1 Main St, Springfield, USA");
  });

  it("is multipart/alternative with an escaped html footer when html is given", async () => {
    const mime = await decode({
      ...base,
      html: "<p>Hi Lead</p>",
      postalAddress: "1 Main & Sons <HQ>",
    });
    expect(mime).toMatch(/Content-Type: multipart\/alternative/i);
    expect(mime).toMatch(/Content-Type: text\/plain/i);
    expect(mime).toMatch(/Content-Type: text\/html/i);
    expect(mime).toContain("<p>Hi Lead</p>");
    expect(mime).toContain("1 Main &amp; Sons &lt;HQ&gt;");
    expect(mime).toContain('href="https://app.vigor.com/u/TOKEN.abc"');
  });

  it("never injects tracking: no <img, text links untouched", async () => {
    const mime = await decode({ ...base, html: '<p><a href="https://example.com/page">x</a></p>' });
    expect(mime).not.toMatch(/<img/i);
    expect(mime).toContain("https://example.com/page");
    expect(mime).toContain('href="https://example.com/page"');
    // html footer must not rewrite or add anything but the unsubscribe link
    const hrefs = [...mime.matchAll(/href="([^"]+)"/g)].map((x) => x[1]);
    expect(new Set(hrefs)).toEqual(new Set(["https://example.com/page", "https://app.vigor.com/u/TOKEN.abc"]));
  });

  it("keeps attachment filename and contentType", async () => {
    const pdf = Buffer.from("%PDF-1.4\n%fake\n");
    const mime = await decode({
      ...base,
      attachments: [{ filename: "deck.pdf", contentType: "application/pdf", content: pdf }],
    });
    expect(mime).toMatch(/Content-Type: application\/pdf; name=deck\.pdf/i);
    expect(mime).toMatch(/filename=deck\.pdf/i);
    expect(mime).toMatch(/multipart\/mixed/i);
  });
});

describe("buildMime validation", () => {
  it("throws MimeError on empty/blank text", async () => {
    await expect(buildMime({ ...base, text: "" })).rejects.toBeInstanceOf(MimeError);
    await expect(buildMime({ ...base, text: " \n\t " })).rejects.toBeInstanceOf(MimeError);
  });
  it("throws MimeError on empty postalAddress", async () => {
    await expect(buildMime({ ...base, postalAddress: "" })).rejects.toBeInstanceOf(MimeError);
    await expect(buildMime({ ...base, postalAddress: "  " })).rejects.toBeInstanceOf(MimeError);
  });
  it("throws MimeError when unsubscribeUrl is not https", async () => {
    await expect(buildMime({ ...base, unsubscribeUrl: "http://app.vigor.com/u/x" })).rejects.toBeInstanceOf(MimeError);
    await expect(buildMime({ ...base, unsubscribeUrl: "not a url" })).rejects.toBeInstanceOf(MimeError);
  });
  it("throws MimeError when unsubscribeMailto is not a clean mailto:", async () => {
    await expect(buildMime({ ...base, unsubscribeMailto: "u@vigor.com" })).rejects.toBeInstanceOf(MimeError);
    await expect(buildMime({ ...base, unsubscribeMailto: "mailto:a@b.com>\r\nBcc: x@y.com" })).rejects.toBeInstanceOf(MimeError);
  });

  it.each(["a@x.com, b@y.com", "a@x.com; b@y.com", '"x" <a@b.com>, c@d.com', "g: a@b.com, c@d.com;", "", "no-at-sign"])(
    "rejects a non-single recipient: %j",
    async (to) => {
      await expect(buildMime({ ...base, to })).rejects.toBeInstanceOf(MimeError);
    },
  );

  it("sends to the bare address only, dropping any display name", async () => {
    const h = headers(await decode({ ...base, to: "Lead Person <lead@example.com>" }));
    expect(h).toMatch(/^To: lead@example\.com$/m);
  });

  it("rejects a subject containing CRLF header injection", async () => {
    await expect(
      buildMime({ ...base, subject: "Hello\r\nBcc: x@y.com" }),
    ).rejects.toBeInstanceOf(MimeError);
  });

  it.each([
    ["to", { to: "a@b.com\nBcc: x@y.com" }],
    ["subject LF", { subject: "a\nb" }],
    ["subject CR", { subject: "a\rb" }],
    ["from name", { from: { name: "Dana\r\nBcc: x@y.com", email: "d@vigor.com" } }],
    ["from email", { from: { name: "Dana", email: "d@vigor.com\r\nBcc: x@y.com" } }],
    ["messageId", { messageId: "a@b\r\nX: y" }],
    ["inReplyTo", { inReplyTo: "<a@b>\r\nX: y" }],
    ["references", { references: "<a@b>\nX: y" }],
  ] as [string, Partial<OutgoingMail>][])("rejects CR/LF in %s", async (_n, patch) => {
    await expect(buildMime({ ...base, ...patch })).rejects.toBeInstanceOf(MimeError);
  });
});

describe("buildMime attachments (Phase 2 P1)", () => {
  const pdf = { filename: "deck.pdf", contentType: "application/pdf", content: Buffer.from("%PDF-1.4\n") };

  it("attaches an allowed file with its filename", async () => {
    const mime = Buffer.from(await buildMime({ ...base, attachments: [pdf] }), "base64url").toString("utf8");
    expect(mime).toMatch(/Content-Type: application\/pdf; name=deck\.pdf/);
    expect(mime).toMatch(/Content-Disposition: attachment; filename=deck\.pdf/);
  });

  it.each([
    ["a CR/LF in the filename", { ...pdf, filename: "deck\r\nBcc: x@y.z.pdf" }],
    ["an empty filename", { ...pdf, filename: "  " }],
    ["a filename over 100 characters", { ...pdf, filename: `${"a".repeat(97)}.pdf` }],
    ["a content type outside the allowlist", { ...pdf, contentType: "text/html" }],
  ])("rejects %s", async (_label, a) => {
    await expect(buildMime({ ...base, attachments: [a] })).rejects.toThrow(MimeError);
  });

  it("rejects more than 3 attachments", async () => {
    await expect(buildMime({ ...base, attachments: [pdf, pdf, pdf, pdf] })).rejects.toThrow(MimeError);
  });
});
