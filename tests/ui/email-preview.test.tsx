import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmailPreview, PREVIEW_CSP, previewDocument, sentHtml } from "@/components/ui/email-preview";
import { signatureImageOrigins } from "@/lib/gmail/plain-html";

const base = {
  from: "Maya <maya@vigor.test>",
  to: "lead@example.com",
  subject: "Hi",
  text: "Hello there",
  postalAddress: "1 Main St",
};

describe("EmailPreview signature", () => {
  it("shows the signature between the body and the compliance footer", () => {
    const html = renderToStaticMarkup(<EmailPreview {...base} signature={{ text: "Maya Chen\nSales", html: "<b>Maya</b>" }} />);
    const body = html.indexOf("Hello there");
    const sig = html.indexOf("-- \nMaya Chen\nSales");
    const footer = html.indexOf("Added automatically to every email");
    expect(body).toBeGreaterThan(-1);
    expect(sig).toBeGreaterThan(body);
    expect(footer).toBeGreaterThan(sig);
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

  it("the preview CSP opens img-src only to the signature image origins", () => {
    const doc = previewDocument("x", palette, signatureImageOrigins(sig.html));
    expect(doc).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src https://ci3.googleusercontent.com");
    expect(previewDocument("x", palette)).toContain(`content="${PREVIEW_CSP}"`);
    expect(previewDocument("x", palette)).not.toContain("img-src");
  });

  it("an origin that is not a plain https origin never reaches the CSP", () => {
    expect(previewDocument("x", palette, ["https://a.test; script-src *", "http://b.test"])).not.toMatch(/script-src|b\.test|a\.test/);
  });
});
