import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { describe, expect, it } from "vitest";
import { EmailStep, newEmailHref } from "@/app/(app)/campaigns/new/email-step";
import { FollowupsStep } from "@/app/(app)/campaigns/new/followups-step";
import { PeopleStep } from "@/app/(app)/campaigns/new/people-step";
import { scheduleErrors } from "@/app/(app)/campaigns/new/review-controls";
import { ReviewStep } from "@/app/(app)/campaigns/new/review-step";
import { skippedLine } from "@/app/(app)/campaigns/new/schedule-button";
import { LEGACY_STEP, STEP_LABEL, WIZARD_STEPS, backTo, resumeStep } from "@/app/(app)/campaigns/new/wizard-footer";
import { StepperCompact } from "@/components/ui/stepper";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { CampaignView, TemplateOption } from "@/lib/campaign/queries";

// Simple UI Task 4: the guided New campaign flow, rendered to static markup.
const router = { back() {}, forward() {}, refresh() {}, push() {}, replace() {}, prefetch() {} } as unknown as React.ContextType<
  typeof AppRouterContext
>;
const render = (node: React.ReactNode) =>
  renderToStaticMarkup(
    <AppRouterContext.Provider value={router}>
      <TooltipProvider>
        <Toaster>{node}</Toaster>
      </TooltipProvider>
    </AppRouterContext.Provider>,
  );
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

const T1 = "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11";
const T2 = "1c6a7b4f-3a8d-4c8f-8b62-3b0d2e1f5a22";
const TEMPLATES: TemplateOption[] = [
  { id: T1, name: "Agency intro", subject: "A thought for {{company|your team}}", body_text: "\nHi {{first_name|there}},\nMore.", body_html: null, attachments: [] },
  { id: T2, name: "Nudge", subject: "Following up", body_text: "Just checking in.", body_html: null, attachments: [] },
];

describe("wizard steps", () => {
  it("are Email, People, Follow-ups, Review & start; old names map to the new ones", () => {
    expect(WIZARD_STEPS.map((s) => STEP_LABEL[s])).toEqual(["Email", "People", "Follow-ups", "Review & start"]);
    expect(LEGACY_STEP).toEqual({ template: "email", contacts: "people", mode: "review", schedule: "review" });
    expect(backTo("c1", "people")).toEqual({ href: "/campaigns/new?id=c1&step=people", label: "Back to People" });
  });
  it("a draft reopens at the first step it still needs", () => {
    expect(resumeStep({ contacts: 0, hasTemplate: false })).toBe("email");
    expect(resumeStep({ contacts: 0, hasTemplate: true })).toBe("people");
    expect(resumeStep({ contacts: 2, hasTemplate: true })).toBe("review");
  });
  it("on a phone: 'Step 2 of 4: People' and a 4-segment bar", () => {
    const html = renderToStaticMarkup(
      <StepperCompact
        steps={WIZARD_STEPS.map((s, i) => ({ label: STEP_LABEL[s], state: i === 1 ? "current" : i < 1 ? "complete" : "upcoming" }))}
      />,
    );
    expect(text(html)).toContain("Step 2 of 4: People");
    expect(html.match(/data-segment=/g)).toHaveLength(4);
    expect(html.match(/data-segment="done"/g)).toHaveLength(2);
  });
});

describe("Email step", () => {
  const step = (over: Partial<React.ComponentProps<typeof EmailStep>> = {}) =>
    render(
      <EmailStep
        campaign={null}
        mailboxes={[{ id: "m1", email: "maya.chen@vigorlaunchpad.example" }]}
        templates={TEMPLATES}
        selectedId={null}
        contacts={[]}
        senderName="Maya Chen"
        signatures={{ m1: null }}
        today="15 Dec"
        {...over}
      />,
    );
  it("offers each email as a radio card with its name, subject and first line", () => {
    const html = step();
    expect(html).toContain('role="radiogroup" aria-label="Email"');
    expect(html).toMatch(/aria-checked="true"[^>]*data-value="0b5f6a3e/);
    expect(text(html)).toContain("A thought for {{company|your team}}");
    expect(text(html)).toContain("Hi {{first_name|there}},");
    expect(html).toContain('href="/templates/new?return=wizard"');
  });
  it("before the draft exists: the name is pre-filled from the email and today's date; one Gmail is text", () => {
    const html = step();
    expect(html).toContain('value="Agency intro, 15 Dec"');
    expect(text(html)).toContain("Only your team sees this.");
    expect(text(html)).toContain("Sends from maya.chen@vigorlaunchpad.example");
    expect(html).not.toContain('role="combobox"'.concat(' aria-label="Sends from"'));
  });
  it("with more than one Gmail, Sends from is a choice", () => {
    const html = step({ mailboxes: [{ id: "m1", email: "a@vigorlaunchpad.example" }, { id: "m2", email: "b@vigorlaunchpad.example" }], signatures: {} });
    expect(html).toMatch(/<label[^>]*>Sends from/);
  });
  it("once the draft exists, no name field; the preview is titled for the person and the check is the Spam check", () => {
    const html = step({
      campaign: { id: "c1", mailboxId: "m1" },
      selectedId: T1,
      contacts: [{ id: "p1", email: "clara.voss@marrowgate-studio.example", first_name: "Clara", last_name: "Voss", company: "Marrowgate", domain: null, custom: {}, cc_vars: null }],
    });
    expect(html).not.toContain("Campaign name");
    expect(text(html)).toContain("What Clara will see");
    expect(text(html)).toContain("Spam check");
    expect(text(html)).toContain("Looks good. Nothing here should land it in spam.");
    expect(html).toContain(`href="${newEmailHref("c1").replace(/&/g, "&amp;")}"`);
  });
  it("no emails yet: one way forward, writing one", () => {
    expect(text(step({ templates: [] }))).toContain("Write a new email");
  });
});

describe("People step", () => {
  const contact = { id: "p1", email: "clara.voss@marrowgate-studio.example", first_name: "Clara", last_name: "Voss", company: "Marrowgate Studio", recent_at: null, selected: true, latest_unknown: false };
  it("rows lead with the name and company, the email beneath; Continue counts people", () => {
    const html = render(<PeopleStep campaignId="c1" contacts={[contact as never]} limited={false} />);
    const t = text(html);
    expect(t.indexOf("Clara Voss")).toBeLessThan(t.indexOf("clara.voss@marrowgate-studio.example"));
    expect(t).toContain("Marrowgate Studio");
    expect(html).toContain('placeholder="Search by name, email or company"');
    expect(t).toContain("Upload a list");
    expect(t).toContain("Continue with 1 person");
    expect(t).toContain("Back to Email");
  });
  it("a contact whose last email Gmail didn't confirm is tagged 'Check Gmail first' and needs the acknowledgement", () => {
    const html = render(<PeopleStep campaignId="c1" contacts={[{ ...contact, latest_unknown: true } as never]} limited={false} />);
    expect(text(html)).toContain("Check Gmail first");
    expect(text(html)).toContain("I checked. Email them again anyway.");
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Continue with 1 person/);
  });
});

describe("Follow-ups step", () => {
  const step = (over: Partial<React.ComponentProps<typeof FollowupsStep>> = {}) =>
    render(
      <FollowupsStep
        campaignId="c1"
        templateId={T1}
        mode="send"
        templates={TEMPLATES}
        saved={[]}
        firstSubject="Hello"
        access="ok"
        mailboxEmail="maya.chen@vigorlaunchpad.example"
        canReconnect
        {...over}
      />,
    );
  it("asks with two cards; No follow-ups is the default and the editor stays closed", () => {
    const html = step();
    expect(html).toContain(`aria-label="Follow up if they don&#x27;t reply?"`);
    expect(html).toMatch(/aria-checked="true"[^>]*data-value="none"/);
    expect(html).not.toContain("Follow-up 1 day");
    expect(html).not.toContain('role="switch"');
  });
  it("with follow-ups saved, Yes is chosen and the editor shows them, without its own switch", () => {
    const html = step({ saved: [{ delayDays: 2, templateId: T2 }, { delayDays: 5, templateId: T2 }] });
    expect(html).toMatch(/aria-checked="true"[^>]*data-value="yes"/);
    expect(html).toContain('aria-label="Follow-up 2 day"');
    expect(html).not.toContain('aria-label="Set follow-ups"');
  });
  it("a Gmail-drafts campaign says why there are none", () => {
    expect(text(step({ mode: "draft" }))).toContain("Follow-ups only work when Vigor sends for you.");
  });
});

describe("Review & start", () => {
  // Tue 15 Dec 2026, 2:43 PM IST.
  const NOW = new Date("2026-12-15T09:13:00Z");
  const camp = (over: Partial<CampaignView> = {}): CampaignView => ({
    id: "c1",
    created_at: new Date("2026-12-01T00:00:00Z"),
    owner_id: "u1",
    mailbox_id: "m1",
    name: "Spring",
    mode: "send",
    status: "draft",
    timezone: "Asia/Kolkata",
    window_start: "00:00",
    window_end: "24:00",
    send_days: [1, 2, 3, 4, 5, 6, 7],
    start_at: null,
    mailbox: { id: "m1", email: "maya.chen@vigorlaunchpad.example", status: "active", max_daily: 100, warmup_started_on: null, min_gap_s: 25, max_gap_s: 30 },
    template: { id: T1, name: "Agency intro", subject: "Hello", attachments: [] },
    followups: [],
    contacts: 3,
    counts: {},
    attachmentFailures: 0,
    ...over,
  });
  const review = (c: CampaignView, sendingEnabled = false) =>
    render(<ReviewStep camp={c} check={{ ok: true }} sendingEnabled={sendingEnabled} now={NOW} access="ok" canReconnect />);

  it("leads with the plan in the owner's words, then When (Start now) and More options (How)", () => {
    const t = text(review(camp()));
    expect(t).toContain(
      "3 people will get this email from maya.chen@vigorlaunchpad.example, starting today at 2:43 PM, about 1 every 30 seconds.",
    );
    expect(t).not.toContain("Cap on start day");
    expect(t).not.toContain("UTC day");
    expect(t).toContain("The first email goes out within a minute, then about 1 every 30 seconds.");
    expect(t).toContain("More options");
    expect(t).toContain("Send for me");
    expect(t).toContain("Start sending to 3 people");
  });

  it("a fresh draft (nothing saved yet) reads as Start now, any time", () => {
    const t = text(review(camp({ timezone: "UTC", window_start: "09:00", window_end: "17:00", send_days: [1, 2, 3, 4, 5] })));
    expect(t).toContain("Emails go out any time.");
    expect(t).toContain("Start sending to 3 people");
  });

  it("scheduled: the button names the day and time", () => {
    const html = review(
      camp({ window_start: "10:00", window_end: "18:00", send_days: [1, 2, 3, 4, 5], start_at: new Date("2026-12-16T04:30:00Z") }),
    );
    expect(text(html)).toContain("Schedule for tomorrow at 10:00 AM");
    expect(text(html)).toContain("Sending hours: between 10:00 AM and 6:00 PM (IST), Mon to Fri");
  });

  it("drafts: says so, keeps the drafts-stay warning, and no follow-ups row", () => {
    const t = text(review(camp({ mode: "draft" })));
    expect(t).toContain("Save 3 drafts to Gmail");
    expect(t).toContain("Your drafts stay in Gmail");
    expect(t).not.toContain("Follow-ups Change");
  });

  it("the checklist reads Email, People, Follow-ups, From, When, each with a way to change it", () => {
    const html = review(camp());
    for (const s of ["email", "people", "followups"]) expect(html).toContain(`/campaigns/new?id=c1&amp;step=${s}`);
    expect(html).toContain('aria-label="Change when"');
    const t = text(html);
    for (const l of ["Email", "People", "Follow-ups", "From", "When"]) expect(t).toContain(` ${l} `);
  });

  it("keeps the test mode notice and the send-time check", () => {
    const t = text(review(camp()));
    expect(t).toContain("Test mode: no real emails go out here");
    expect(t).toContain("Just before each email goes out, we skip anyone on the do-not-email list");
    expect(text(review(camp(), true))).not.toContain("Test mode");
  });

  it("several days at the daily limit are spelled out", () => {
    const t = text(review(camp({ contacts: 95, mailbox: { ...camp().mailbox, status: "warming", warmup_started_on: "2026-12-06" } })));
    expect(t).toContain("Your Gmail can send 40 a day right now, so this takes about 3 days and finishes around Thu 17 Dec.");
  });

  it("a paused Gmail: no start time, pace or days anywhere, and the note agrees", () => {
    const t = text(review(camp({ mailbox: { ...camp().mailbox, status: "paused" } })));
    expect(t).toContain("3 people will get this email from maya.chen@vigorlaunchpad.example once an admin resumes your Gmail.");
    expect(t).not.toContain("starting today");
    expect(t).not.toContain("within a minute");
    expect(t).toContain("Nothing goes out until an admin resumes your Gmail.");
    expect(t).toContain("until an admin resumes your Gmail. You can still start now, and it begins once your Gmail is resumed.");
  });
});

describe("When: what cannot be saved", () => {
  const later = { when: "later" as const, startDate: "2027-02-01", startTime: "10:00", timezone: "Asia/Kolkata", windowStart: "09:00", windowEnd: "17:00", sendDays: [1] };
  it("hours that end before they start, or no days", () => {
    expect(scheduleErrors(later)).toEqual({ window: undefined, days: undefined });
    expect(scheduleErrors({ ...later, windowEnd: "08:00" }).window).toBe("Sending hours must end after they start, on the same day.");
    expect(scheduleErrors({ ...later, sendDays: [] }).days).toBe("Pick at least one day.");
    expect(scheduleErrors({ ...later, when: "now", sendDays: [] })).toEqual({});
  });
});

describe("skipped toast", () => {
  it("names why, in plain words", () => {
    expect(skippedLine(1)).toBe(
      "1 person was skipped: on the do-not-email list, already being emailed in another campaign, or Gmail didn't confirm their last email.",
    );
    expect(skippedLine(2)).toMatch(/^2 people were skipped/);
  });
});
