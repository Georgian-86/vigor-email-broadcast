import { describe, it, expect } from "vitest";
import { ATTACHMENT_LIMITS } from "@/lib/attachments/limits";
import { buildMime, buildMimeMessage, buildMimeWithText, MAX_ENCODED_BYTES, MimeError, type OutgoingMail } from "@/lib/gmail/mime";

const base: OutgoingMail = {
  from: { name: "Dana Rep", email: "dana@vigor.com" },
  to: "lead@example.com",
  subject: "Quick question",
  text: "Hi Lead,\n\nSee https://example.com/page for details.\n",
  messageId: "abc123@vigor.com",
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
  it("emits no List-Unsubscribe or List-Unsubscribe-Post header", async () => {
    const h = headers(await decode(base));
    expect(h).not.toMatch(/List-Unsubscribe/i);
    const withAll = headers(await decode({ ...base, html: "<p>Hi</p>", signature: { text: "Dana", html: "<b>Dana</b>" } }));
    expect(withAll).not.toMatch(/List-Unsubscribe/i);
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
  it("is text/plain only when no html is given, with no footer", async () => {
    const mime = await decode(base);
    expect(mime).toMatch(/Content-Type: text\/plain/i);
    expect(mime).not.toMatch(/multipart\/alternative/i);
    expect(mime).not.toMatch(/text\/html/i);
    expect(mime).not.toMatch(/unsubscribe/i);
    expect(mime).not.toContain("Springfield");
  });

  it("is multipart/alternative when html is given, with no footer in either part", async () => {
    const mime = await decode({ ...base, html: "<p>Hi Lead</p>" });
    expect(mime).toMatch(/Content-Type: multipart\/alternative/i);
    expect(mime).toMatch(/Content-Type: text\/plain/i);
    expect(mime).toMatch(/Content-Type: text\/html/i);
    expect(mime).toContain("<p>Hi Lead</p>");
    expect(mime).not.toMatch(/unsubscribe/i);
    expect(mime).not.toContain("Springfield");
  });

  it("never injects tracking: no <img, text links untouched", async () => {
    const mime = await decode({ ...base, html: '<p><a href="https://example.com/page">x</a></p>' });
    expect(mime).not.toMatch(/<img/i);
    expect(mime).toContain("https://example.com/page");
    expect(mime).toContain('href="https://example.com/page"');
    const hrefs = [...mime.matchAll(/href="([^"]+)"/g)].map((x) => x[1]);
    expect(new Set(hrefs)).toEqual(new Set(["https://example.com/page"]));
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

describe("buildMime signature", () => {
  const signature = { text: "Dana Rep\nHead of Sales", html: '<div><b>Dana Rep</b><br>Head of Sales</div>' };
  /** The decoded body of the part with this content type. */
  const part = (mime: string, type: string) => {
    const i = mime.indexOf(`Content-Type: ${type}`);
    expect(i).toBeGreaterThan(-1);
    const start = mime.indexOf("\r\n\r\n", i) + 4;
    const end = mime.indexOf("\r\n--", start);
    return mime.slice(start, end === -1 ? undefined : end).replace(/\r\n/g, "\n");
  };

  it("text part: body, then '-- ', then the signature, and nothing after it", async () => {
    const t = part(await decode({ ...base, signature }), "text/plain");
    expect(t.trimEnd()).toBe("Hi Lead,\n\nSee https://example.com/page for details.\n\n-- \nDana Rep\nHead of Sales");
    expect(t.trimEnd().endsWith(signature.text)).toBe(true);
    expect(t).not.toMatch(/unsubscribe|Springfield/i);
  });

  it("text part with no signature ends with the body", async () => {
    const t = part(await decode(base), "text/plain");
    expect(t.trimEnd().endsWith("See https://example.com/page for details.")).toBe(true);
    expect(t).not.toMatch(/unsubscribe|Springfield/i);
  });

  it("html part: body, then '-- ', then signature html, ending with the signature div", async () => {
    const mime = await decode({ ...base, html: "<p>Hi Lead</p>", signature });
    const t = part(mime, "text/plain");
    expect(t.indexOf("-- \nDana Rep")).toBeGreaterThan(t.indexOf("See https://example.com"));
    const h = part(mime, "text/html");
    const body = h.indexOf("<p>Hi Lead</p>");
    const sep = h.indexOf("-- <br>");
    const sig = h.indexOf("<b>Dana Rep</b>");
    expect(body).toBeGreaterThan(-1);
    expect(body).toBeLessThan(sep);
    expect(sep).toBeLessThan(sig);
    expect(h.trimEnd().endsWith("</div>")).toBe(true);
    expect(h.trimEnd().endsWith(`${signature.html}</div>`)).toBe(true);
    expect(h).not.toMatch(/unsubscribe|Springfield/i);
  });

  it("plain-text template, signature with html: multipart/alternative with an HTML part", async () => {
    const logo = '<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo" width="96" height="96" alt="Vigor">';
    const mime = await decode({ ...base, signature: { ...signature, html: `<div><b>Dana Rep</b>${logo}</div>` } });
    expect(headers(mime)).toMatch(/Content-Type: multipart\/alternative/);
    const h = part(mime, "text/html");
    // Escaped body: blank lines make paragraphs; URLs are not auto-linked.
    const body = h.indexOf("<p>Hi Lead,</p>\n<p>See https://example.com/page for details.</p>");
    const sep = h.indexOf("-- <br>");
    const img = h.indexOf(logo);
    expect(body).toBe(0);
    expect(body).toBeLessThan(sep);
    expect(sep).toBeLessThan(img);
    expect(h.trimEnd().endsWith("</div>")).toBe(true);
    expect(h).not.toContain('href="https://example.com/page"');
    expect(headers(mime)).not.toMatch(/List-Unsubscribe/i);
  });

  it("plain-text template, signature with html: the text part is unchanged", async () => {
    const withHtml = part(await decode({ ...base, signature }), "text/plain");
    expect(withHtml.trimEnd()).toBe("Hi Lead,\n\nSee https://example.com/page for details.\n\n-- \nDana Rep\nHead of Sales");
  });

  it("plain-text template, single newlines become <br>", async () => {
    const h = part(await decode({ ...base, text: "Hi Lead,\nline two\n\n\n  \nNext", signature }), "text/html");
    expect(h.startsWith("<p>Hi Lead,<br>line two</p>\n<p>Next</p>")).toBe(true);
  });

  it("plain-text template, no signature (disabled): text only, no HTML part", async () => {
    const mime = await decode(base);
    expect(mime).not.toContain("text/html");
    expect(mime).not.toContain("multipart/alternative");
    expect(mime).toContain("Content-Type: text/plain");
  });

  it("plain-text template, signature without html: text only, no HTML part", async () => {
    const mime = await decode({ ...base, signature: { text: "Dana Rep", html: "  " } });
    expect(mime).not.toContain("text/html");
    expect(mime).toMatch(/-- \r?\nDana Rep/);
  });

  it("plain-text template: <script> and other markup in the body is escaped in the HTML part", async () => {
    const mime = await decode({ ...base, text: "Hi <script>alert(1)</script> & \"you\"", signature });
    const h = part(mime, "text/html");
    expect(h).toContain("<p>Hi &lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;you&quot;</p>");
    expect(h).not.toContain("<script>");
    expect(part(mime, "text/plain")).toContain('Hi <script>alert(1)</script> & "you"');
  });

  it("no signature when none is provided (no separator either)", async () => {
    const mime = await decode({ ...base, html: "<p>Hi</p>" });
    expect(mime).not.toMatch(/-- \r?\n/);
    expect(mime).not.toContain("-- <br>");
  });

  it("HTML template, empty signature html: the HTML part falls back to the escaped text", async () => {
    const mime = await decode({ ...base, html: "<p>Hi Lead</p>", signature: { text: "Dana <Rep> & Co\nHead of Sales", html: "" } });
    const h = part(mime, "text/html");
    const sig = h.indexOf("Dana &lt;Rep&gt; &amp; Co<br>Head of Sales");
    expect(sig).toBeGreaterThan(h.indexOf("-- <br>"));
    expect(h.indexOf("-- <br>")).toBeGreaterThan(h.indexOf("<p>Hi Lead</p>"));
    expect(h).not.toMatch(/unsubscribe/i);
    expect(h).not.toContain("<Rep>");
    expect(part(mime, "text/plain")).toContain("-- \nDana <Rep> & Co\nHead of Sales");
  });

  it("an all-whitespace signature text is ignored", async () => {
    const mime = await decode({ ...base, signature: { text: "  \n ", html: "" } });
    expect(mime).not.toContain("-- ");
  });
});

describe("buildMimeMessage with attachments (Task 14)", () => {
  const pdf = Buffer.from("%PDF-1.7\n" + "x".repeat(2000));
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
  const withAtt = (over: Partial<OutgoingMail> = {}): OutgoingMail => ({
    ...base,
    html: "<p>Hi Lead</p>",
    signature: { text: "Dana Rep\nVigor", html: "<b>Dana Rep</b>" },
    attachments: [
      { filename: "deck.pdf", contentType: "application/pdf", content: pdf },
      { filename: "chart.png", contentType: "image/png", content: png },
    ],
    ...over,
  });

  it("returns the RFC 822 bytes; buildMimeWithText's raw is the same message base64url-encoded", async () => {
    const m = withAtt();
    const { rfc822, text } = await buildMimeMessage(m);
    const viaRaw = await buildMimeWithText(m);
    expect(viaRaw.text).toBe(text);
    // Same message (boundaries and the Date header differ between builds, never by much).
    expect(Math.abs(Buffer.from(viaRaw.raw, "base64url").length - rfc822.length)).toBeLessThan(16);
  });

  it("is multipart/mixed: text + html (alternative) unchanged, then each file as an attachment", async () => {
    const { rfc822, text } = await buildMimeMessage(withAtt());
    const mime = rfc822.toString("utf8");
    const h = headers(mime);
    expect(h).toMatch(/Content-Type: multipart\/mixed/i);
    expect(h).not.toMatch(/List-Unsubscribe/i);
    expect(mime).toMatch(/Content-Type: multipart\/alternative/i);
    expect(mime).toMatch(/Content-Type: text\/plain/i);
    expect(mime).toMatch(/Content-Type: text\/html/i);
    // The plain-text part ends with the signature; no opt-out line or postal address.
    expect(text.endsWith("-- \nDana Rep\nVigor")).toBe(true);
    expect(text).not.toMatch(/unsubscribe|Springfield/i);
    expect(mime).toMatch(/Content-Type: application\/pdf; name=deck\.pdf/i);
    expect(mime).toMatch(/Content-Disposition: attachment; filename=deck\.pdf/i);
    expect(mime).toMatch(/Content-Type: image\/png; name=chart\.png/i);
    expect(mime).toContain(pdf.toString("base64").slice(0, 60));
    // No tracking: nothing remote was added.
    expect(mime).not.toMatch(/<img/i);
  });

  it("encodes a non-ASCII filename safely in the headers", async () => {
    const { rfc822 } = await buildMimeMessage(
      withAtt({ attachments: [{ filename: "Präsentation März.pdf", contentType: "application/pdf", content: pdf }] }),
    );
    const h = rfc822.toString("utf8").replace(/\r\n[ \t]+/g, " ");
    const disp = /Content-Disposition: attachment;[^\r\n]*/i.exec(h)?.[0] ?? "";
    expect(disp).toMatch(/filename\*(0\*)?=utf-8''|filename="?=\?utf-8\?/i);
    expect(/^[\x20-\x7e]*$/.test(disp)).toBe(true);
  });

  it("refuses a filename with CR/LF or quotes, and a type outside pdf/png/jpeg/docx", async () => {
    await expect(
      buildMimeMessage(withAtt({ attachments: [{ filename: "a\r\nBcc: x@y.com.pdf", contentType: "application/pdf", content: pdf }] })),
    ).rejects.toBeInstanceOf(MimeError);
    await expect(
      buildMimeMessage(withAtt({ attachments: [{ filename: 'a".pdf', contentType: "application/pdf", content: pdf }] })),
    ).rejects.toBeInstanceOf(MimeError);
    await expect(
      buildMimeMessage(withAtt({ attachments: [{ filename: "a.exe", contentType: "application/octet-stream", content: pdf }] })),
    ).rejects.toBeInstanceOf(MimeError);
  });

  it("accepts the full 17 MB budget (3 files) with a large HTML body (review M4)", async () => {
    const per = Math.floor(ATTACHMENT_LIMITS.maxTotalBytes / 3);
    const { rfc822 } = await buildMimeMessage(
      withAtt({
        html: `<p>${"x".repeat(100_000)}</p>`,
        attachments: [0, 1, 2].map((i) => ({
          filename: `f${i}.pdf`,
          contentType: "application/pdf",
          content: Buffer.alloc(per, 7),
        })),
      }),
    );
    // ~24.5 million bytes: under the 25,000,000-byte cap.
    expect(rfc822.length).toBeGreaterThan(24_000_000);
    expect(rfc822.length).toBeLessThanOrEqual(MAX_ENCODED_BYTES);
  });

  it("refuses a message whose encoded size exceeds 25,000,000 bytes", async () => {
    // 18 MiB of attachments base64-encode to ~25.8 million bytes.
    const big = Buffer.alloc(9 * 1024 * 1024, 7);
    await expect(
      buildMimeMessage(
        withAtt({
          attachments: [
            { filename: "a.pdf", contentType: "application/pdf", content: big },
            { filename: "b.pdf", contentType: "application/pdf", content: big },
          ],
        }),
      ),
    ).rejects.toThrow(/25 MB/);
    // 17 MB (the per-email limit) fits.
    const ok = Buffer.alloc(8.5 * 1024 * 1024, 7);
    const { rfc822 } = await buildMimeMessage(
      withAtt({
        attachments: [
          { filename: "a.pdf", contentType: "application/pdf", content: ok },
          { filename: "b.pdf", contentType: "application/pdf", content: ok },
        ],
      }),
    );
    expect(rfc822.length).toBeLessThanOrEqual(MAX_ENCODED_BYTES);
    expect(MAX_ENCODED_BYTES).toBe(25_000_000); // review M4 ruling
  });
});

describe("buildMime CC and BCC (owner request 2026-12-15)", () => {
  it("sets Cc and keeps the Bcc header for Gmail to deliver the blind copies", async () => {
    const h = headers(await decode({ ...base, cc: ["sam@vigor.com", "lee@vigor.com"], bcc: ["crm@logs.example.com"] }));
    expect(h).toContain("To: lead@example.com");
    expect(h).toContain("Cc: sam@vigor.com, lee@vigor.com");
    expect(h).toContain("Bcc: crm@logs.example.com");
  });

  it("emits neither header when there are none", async () => {
    const h = headers(await decode({ ...base, cc: [], bcc: [] }));
    expect(h).not.toMatch(/^Cc:|^Bcc:/im);
  });

  it("refuses anything but bare distinct addresses, at most 5", async () => {
    await expect(buildMime({ ...base, cc: ["a@x.com, b@x.com"] })).rejects.toThrow(MimeError);
    await expect(buildMime({ ...base, bcc: ["a@x.com\r\nBcc: evil@x.com"] })).rejects.toThrow(MimeError);
    await expect(buildMime({ ...base, cc: ["a@x.com", "A@x.com"] })).rejects.toThrow(MimeError);
    await expect(buildMime({ ...base, cc: ["1@x.com", "2@x.com", "3@x.com", "4@x.com", "5@x.com", "6@x.com"] })).rejects.toThrow(
      MimeError,
    );
  });
});
