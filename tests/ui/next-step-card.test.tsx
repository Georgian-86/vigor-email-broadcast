import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NextStepCard, draftResumeHref, pickNextStep, type NextStepInput } from "@/app/(app)/next-step-card";
import { WIZARD_STEPS } from "@/app/(app)/campaigns/new/wizard-footer";

// Task 2: Home shows exactly one next step, in the plan's priority order.
const READY: NextStepInput = {
  isAdmin: false,
  hasMailbox: true,
  gmailAccess: "ok",
  contacts: 12,
  templates: 2,
  drafts: [],
};

/** Primary buttons carry the accent fill (buttonVariants primary). */
const primaries = (html: string) => (html.match(/bg-accent text-accent-fg/g) ?? []).length;
const render = (input: NextStepInput) => renderToStaticMarkup(<NextStepCard {...input} />);

describe("pickNextStep priority", () => {
  it("no mailbox, admin: connect your Gmail, linking to Mailboxes", () => {
    const s = pickNextStep({ ...READY, hasMailbox: false, gmailAccess: null, isAdmin: true, contacts: 0, templates: 0 });
    expect(s).toEqual({
      title: "Connect your Gmail",
      body: "Vigor sends from your own Gmail. Add it once and you're set.",
      action: { kind: "link", label: "Add my Gmail", href: "/admin/mailboxes" },
    });
  });

  it("no mailbox, rep: ask an admin, with no button", () => {
    const s = pickNextStep({ ...READY, hasMailbox: false, gmailAccess: null, contacts: 0, templates: 0 });
    expect(s).toEqual({
      title: "Ask an admin to add your Gmail",
      body: "Vigor sends from your own Gmail. An admin adds it for you, then you connect it here.",
      action: null,
    });
  });

  it("Gmail not connected, or signed out: the existing connect form", () => {
    for (const gmailAccess of ["not_connected", "needs_reconnect"] as const) {
      expect(pickNextStep({ ...READY, gmailAccess, contacts: 0 })).toEqual({
        title: "Connect your Gmail",
        body: "Your emails are waiting. Connect Gmail so they can go out.",
        // Signed out: the reconnect icon, as GmailStatusLine shows for the same state.
        action: { kind: "connect", label: "Connect Gmail", reconnect: gmailAccess === "needs_reconnect" },
      });
    }
  });

  it("missing read access does not block: it is not a next step", () => {
    expect(pickNextStep({ ...READY, gmailAccess: "no_readonly" }).title).toBe("Start a campaign");
  });

  it("0 contacts", () => {
    expect(pickNextStep({ ...READY, contacts: 0, templates: 0 })).toEqual({
      title: "Add the people you want to email",
      body: "Upload a spreadsheet with at least an email column.",
      action: { kind: "link", label: "Add contacts", href: "/contacts/import" },
    });
  });

  it("0 templates", () => {
    expect(pickNextStep({ ...READY, templates: 0 })).toEqual({
      title: "Write your first email",
      body: "Write it once. Vigor fills in each person's name and company.",
      action: { kind: "link", label: "Write an email", href: "/templates/new" },
    });
  });

  it("a draft exists: finish the newest one at its first incomplete step", () => {
    const draft = { id: "d1", name: "Spring outreach", contacts: 4, hasTemplate: false };
    expect(pickNextStep({ ...READY, drafts: [draft, { ...draft, id: "d0", name: "Older" }] })).toEqual({
      title: "Finish “Spring outreach”",
      body: "You started this campaign but haven't sent it yet.",
      action: { kind: "link", label: "Finish setting up", href: "/campaigns/new?id=d1&step=email" },
    });
  });

  it("otherwise: start a campaign", () => {
    expect(pickNextStep(READY)).toEqual({
      title: "Start a campaign",
      body: "Pick an email, choose who gets it, and Vigor sends it for you.",
      action: { kind: "link", label: "New campaign", href: "/campaigns/new" },
    });
  });
});

describe("draftResumeHref", () => {
  it("goes to the first step that is not done yet, in the order Email, People, Review & start", () => {
    expect(draftResumeHref({ id: "x", contacts: 0, hasTemplate: false })).toBe("/campaigns/new?id=x&step=email");
    expect(draftResumeHref({ id: "x", contacts: 3, hasTemplate: false })).toBe("/campaigns/new?id=x&step=email");
    expect(draftResumeHref({ id: "x", contacts: 0, hasTemplate: true })).toBe("/campaigns/new?id=x&step=people");
    expect(draftResumeHref({ id: "x", contacts: 3, hasTemplate: true })).toBe("/campaigns/new?id=x&step=review");
  });
  it("only ever names a step the wizard has", () => {
    for (const contacts of [0, 3])
      for (const hasTemplate of [false, true]) {
        const step = new URL(draftResumeHref({ id: "x", contacts, hasTemplate }), "http://x").searchParams.get("step");
        expect(WIZARD_STEPS).toContain(step);
      }
  });
});

describe("NextStepCard markup", () => {
  const cases: [string, NextStepInput, number][] = [
    ["admin without mailbox", { ...READY, hasMailbox: false, gmailAccess: null, isAdmin: true }, 1],
    ["rep without mailbox", { ...READY, hasMailbox: false, gmailAccess: null }, 0],
    ["not connected", { ...READY, gmailAccess: "not_connected" }, 1],
    ["no contacts", { ...READY, contacts: 0 }, 1],
    ["no templates", { ...READY, templates: 0 }, 1],
    ["draft", { ...READY, drafts: [{ id: "d", name: "D", contacts: 1, hasTemplate: true }] }, 1],
    ["ready", READY, 1],
  ];
  for (const [name, input, n] of cases) {
    it(`${name}: ${n} primary button${n === 1 ? "" : "s"}`, () => {
      expect(primaries(render(input))).toBe(n);
    });
  }

  it("is a labelled region with the title as its heading", () => {
    const html = render(READY);
    expect(html).toContain('aria-labelledby="next-step-title"');
    expect(html).toMatch(/<h2[^>]*id="next-step-title"[^>]*>Start a campaign<\/h2>/);
    expect(html).toContain('href="/campaigns/new"');
  });

  it("the connect step posts the existing connect form", () => {
    const html = render({ ...READY, gmailAccess: "not_connected" });
    expect(html).toMatch(/<form action="\/api\/gmail\/connect" method="post">/);
    expect(html).toContain("Connect Gmail");
  });

  it("the connect button's icon follows the state: link for not connected, refresh for signed out", () => {
    // lucide renders a class per icon name.
    expect(render({ ...READY, gmailAccess: "not_connected" })).toContain("lucide-link");
    expect(render({ ...READY, gmailAccess: "needs_reconnect" })).toContain("lucide-refresh-cw");
    expect(render({ ...READY, gmailAccess: "needs_reconnect" })).not.toContain("lucide-link");
  });

  it("escapes the draft name", () => {
    const html = render({ ...READY, drafts: [{ id: "d", name: "<b>x</b>", contacts: 1, hasTemplate: true }] });
    expect(html).not.toContain("<b>x</b>");
  });
});
