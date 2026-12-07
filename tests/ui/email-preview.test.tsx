import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmailPreview } from "@/components/ui/email-preview";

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
