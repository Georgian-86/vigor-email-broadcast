import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NoMailboxCard } from "@/app/(app)/no-mailbox-card";

describe("NoMailboxCard (Task 11: reps without a mailbox)", () => {
  it("tells a rep to ask an admin to add their own address, with no admin link", () => {
    const html = renderToStaticMarkup(<NoMailboxCard email="rita@vigor.test" isAdmin={false} />);
    expect(html).toContain("No mailbox yet");
    expect(html).toContain("ask your admin to add");
    expect(html).toContain("rita@vigor.test");
    expect(html).toContain("Admin → Mailboxes");
    expect(html).not.toContain('href="/admin/mailboxes"');
  });

  it("gives an admin a direct Add my mailbox link", () => {
    const html = renderToStaticMarkup(<NoMailboxCard email="boss@vigor.test" isAdmin />);
    expect(html).toContain("No mailbox yet");
    expect(html).toContain('href="/admin/mailboxes"');
    expect(html).toContain("Add my mailbox");
  });
});
