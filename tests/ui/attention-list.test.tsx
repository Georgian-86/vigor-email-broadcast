import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AttentionList } from "@/components/campaigns/attention-list";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { AttentionRow } from "@/lib/campaign/queries";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const row = (o: Partial<AttentionRow>): AttentionRow => ({
  id: `m-${o.email}`,
  step_no: 0,
  status: "failed",
  error: null,
  email: "a@example.com",
  name: null,
  ...o,
});
const render = (rows: AttentionRow[], total = rows.length) =>
  renderToStaticMarkup(
    <TooltipProvider>
      <AttentionList rows={rows} total={total} />
    </TooltipProvider>,
  );

describe("AttentionList", () => {
  it("shows the person, a status word and a plain reason, never the raw error code", () => {
    const html = render([
      row({ email: "yuki@example.com", name: "Yuki Mori", error: "gmail_400:invalidArgument" }),
      row({ email: "elena@example.com", status: "unknown", error: "gmail_ambiguous:503" }),
    ]);
    const t = text(html);
    expect(t).toContain("Yuki Mori");
    expect(t).toContain("yuki@example.com");
    expect(t).toContain("Didn't send");
    expect(t).toContain("Gmail rejected this email.");
    expect(t).toContain("Check Gmail");
    expect(t).toContain("Gmail didn't confirm it. Check your Sent folder.");
    expect(html).not.toContain("gmail_400");
    expect(html).not.toContain("gmail_ambiguous");
  });

  it("names follow-ups, and the status badges carry their help (focusable)", () => {
    const html = render([row({ email: "ines@example.com", step_no: 2, error: "attachment_unavailable" })]);
    expect(text(html)).toContain("Follow-up 2");
    expect(text(html)).toContain("A file on the email couldn't be read.");
    expect(html).toMatch(/tabindex="0"/);
  });

  it("says when it shows only the latest of more", () => {
    expect(text(render([row({})], 140))).toContain("Showing the latest 1 of 140.");
    expect(text(render([row({})], 1))).not.toContain("Showing the latest");
  });
});
