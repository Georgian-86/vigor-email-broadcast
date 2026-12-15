import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MyGmailCard } from "@/app/(app)/my-gmail-card";

const text = (html: string) => html.replace(/<[^>]+>/g, "");

describe("MyGmailCard: delegated mailboxes (owner ruling, Task 2 fix round 1)", () => {
  it("shows 'Your Gmail: {email} · Connected' with no action button", () => {
    const html = renderToStaticMarkup(
      <MyGmailCard mailboxes={[]} delegated={[{ id: "m1", email: "rita@vigorlaunchpad.example" }]} />,
    );
    expect(html).toContain('aria-label="My Gmail"');
    expect(text(html)).toContain("Your Gmail");
    expect(text(html)).toContain("rita@vigorlaunchpad.example · Connected");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("<button");
    expect(html).not.toContain("Signature and connection settings");
  });

  it("renders nothing with no mailbox of either kind", () => {
    expect(renderToStaticMarkup(<MyGmailCard mailboxes={[]} delegated={[]} />)).toBe("");
  });
});
