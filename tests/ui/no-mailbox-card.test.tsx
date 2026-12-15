import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NoMailboxCard } from "@/app/(app)/no-mailbox-card";
import { NextStepCard } from "@/app/(app)/next-step-card";

const NO_MAILBOX = { hasMailbox: false, gmailAccess: null, contacts: 0, templates: 0, drafts: [] };

describe("NoMailboxCard (Task 11: reps without a mailbox; Task 2 simple UI copy)", () => {
  it("tells a rep to ask an admin to add their own address, with no admin link", () => {
    const html = renderToStaticMarkup(<NoMailboxCard email="rita@vigor.test" isAdmin={false} />);
    expect(html).toContain("No Gmail added yet.");
    expect(html).toContain("Ask an admin to add");
    expect(html).toContain("rita@vigor.test");
    expect(html).toContain("in Mailboxes");
    expect(html).not.toContain('href="/admin/mailboxes"');
    // Nor on Home's next-step card: a rep cannot add mailboxes.
    expect(renderToStaticMarkup(<NextStepCard {...NO_MAILBOX} isAdmin={false} />)).not.toContain('href="/admin/mailboxes"');
  });

  it("gives an admin a direct link: Add my Gmail, on Home's next-step card (the card itself has no duplicate)", () => {
    const html = renderToStaticMarkup(<NoMailboxCard email="boss@vigor.test" isAdmin />);
    expect(html).toContain("No Gmail added yet.");
    expect(html).toContain("boss@vigor.test");
    expect(html).not.toContain("<a ");
    const next = renderToStaticMarkup(<NextStepCard {...NO_MAILBOX} isAdmin />);
    expect(next).toContain('href="/admin/mailboxes"');
    expect(next).toContain("Add my Gmail");
  });
});
