import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CopyFields } from "@/components/campaigns/copy-fields";
import { CopySummary } from "@/components/campaigns/copy-summary";

describe("CC and BCC UI (2026-12-15)", () => {
  it("CopyFields: both optional, plain hints, the typed values", () => {
    const html = renderToStaticMarkup(
      <CopyFields value={{ cc: "sam@vigor.test", bcc: "" }} onChange={() => {}} senderEmail="rep@vigor.test" />,
    );
    expect(html).toContain("CC and BCC");
    expect(html).toContain("The contact sees these addresses.");
    expect(html).toContain("Hidden from the contact.");
    expect(html.match(/Optional/g)).toHaveLength(2);
    expect(html).toContain('value="sam@vigor.test"');
  });

  it("CopySummary: None when empty; says earlier batches keep theirs when they differ", () => {
    const none = renderToStaticMarkup(<dl><CopySummary copies={{ cc: [], bcc: [] }} vary={false} /></dl>);
    expect(none).toMatch(/CC<\/dt>.*None/);
    expect(none).not.toContain("added earlier");
    const vary = renderToStaticMarkup(<dl><CopySummary copies={{ cc: ["sam@vigor.test"], bcc: [] }} vary /></dl>);
    expect(vary).toContain("CC, latest batch");
    expect(vary).toContain("Contacts added earlier keep the CC and BCC they were added with.");
  });
});
