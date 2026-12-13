import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmailPreview, PREVIEW_CSP, previewDocument, previewHtml, sentHtml } from "@/components/ui/email-preview";
import { signatureImageSources } from "@/lib/gmail/plain-html";

const base = {
  from: "Maya <maya@vigor.test>",
  to: "lead@example.com",
  subject: "Hi",
  text: "Hello there",
};

describe("EmailPreview signature", () => {
  it("shows the signature after the body, with no footer", () => {
    const html = renderToStaticMarkup(<EmailPreview {...base} signature={{ text: "Maya Chen\nSales", html: "<b>Maya</b>" }} />);
    const body = html.indexOf("Hello there");
    const sig = html.indexOf("-- \nMaya Chen\nSales");
    expect(body).toBeGreaterThan(-1);
    expect(sig).toBeGreaterThan(body);
    expect(html).not.toContain("Added automatically to every email");
    expect(html).not.toMatch(/unsubscribe|Postal address/i);
    expect(html).not.toContain("<footer");
  });

  it("no signature: no separator", () => {
    expect(renderToStaticMarkup(<EmailPreview {...base} />)).not.toContain("-- ");
    expect(renderToStaticMarkup(<EmailPreview {...base} signature={{ text: "  ", html: "" }} />)).not.toContain("-- ");
  });
});

describe("EmailPreview HTML version (Task 12)", () => {
  const logo = '<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo" width="96" height="96" alt="Vigor">';
  const sig = { text: "Golu\nFounder", html: `<div><b>Golu</b>${logo}</div>` };
  const palette = { text: "#111", link: "#00f", surface: "#fff", scheme: "light" };

  it("plain-text template + signature html: the HTML version is the escaped body, '-- ', then the signature", () => {
    expect(sentHtml({ text: "Hi <Asha>,\n\nThanks", html: null, signature: sig })).toBe(
      `<p>Hi &lt;Asha&gt;,</p>\n<p>Thanks</p>\n<div>-- <br>\n<div><b>Golu</b>${logo}</div></div>`,
    );
  });

  it("no HTML version when the template is plain text and the signature has no html (or is off)", () => {
    expect(sentHtml({ text: "Hi", html: null, signature: { text: "Golu", html: "" } })).toBeNull();
    expect(sentHtml({ text: "Hi", html: null, signature: null })).toBeNull();
  });

  it("an HTML template keeps its body and gets the signature appended", () => {
    expect(sentHtml({ text: "Hi", html: "<p>Hi</p>", signature: sig })).toBe(`<p>Hi</p>\n<div>-- <br>\n<div><b>Golu</b>${logo}</div></div>`);
    expect(sentHtml({ text: "Hi", html: "<p>Hi</p>", signature: null })).toBe("<p>Hi</p>");
  });

  it("the preview CSP opens img-src only to the exact signature image URLs", () => {
    const doc = previewDocument("x", palette, signatureImageSources(sig.html));
    expect(doc).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo\"");
    expect(previewDocument("x", palette)).toContain(`content="${PREVIEW_CSP}"`);
    expect(previewDocument("x", palette)).not.toContain("img-src");
  });

  it("image sources: exact path, no query (CSP ignores it), no origin-wide source", () => {
    expect(signatureImageSources('<img src="https://lh3.googleusercontent.com/d/abc=s96?x=1&amp;y=2"><img src="https://cdn.vigor.test/a/logo.png">')).toEqual([
      "https://lh3.googleusercontent.com/d/abc=s96",
      "https://cdn.vigor.test/a/logo.png",
    ]);
    // A path CSP would read as a directory or a delimiter is never emitted.
    expect(signatureImageSources('<img src="https://cdn.vigor.test/"><img src="https://cdn.vigor.test/a;b"><img src="https://cdn.vigor.test/a,b">')).toEqual([]);
  });

  it("a source that is not an exact https URL never reaches the CSP", () => {
    expect(previewDocument("x", palette, ["https://a.test/x.png; script-src *", "http://b.test/x.png", "https://c.test", "https://d.test/"])).not.toMatch(
      /img-src|script-src|b\.test|c\.test|d\.test/,
    );
  });

  it("images in the template part of the preview are not rendered; the signature's are", () => {
    const out = previewHtml({ text: "Hi", html: '<p>Hi<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo"></p><IMG SRC=x>', signature: sig });
    expect(out).toBe(`<p>Hi</p>\n<div>-- <br>\n<div><b>Golu</b>${logo}</div></div>`);
    expect(previewHtml({ text: "Hi", html: null, signature: null })).toBeNull();
  });
});
