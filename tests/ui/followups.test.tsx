import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { describe, expect, it } from "vitest";
import { FollowupAccessNotice, FollowupsSection, type FollowupsSectionProps } from "@/components/campaigns/followups-section";
import { FollowupProgressTable } from "@/components/campaigns/followup-progress-table";
import { FollowupSummary } from "@/components/campaigns/followup-summary";
import { NewFollowupTemplateForm } from "@/components/campaigns/new-followup-template";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FollowupsPanel } from "@/app/(app)/campaigns/[id]/followups-panel";
import { ReviewStep } from "@/app/(app)/campaigns/new/review-step";
import { EmailStep } from "@/app/(app)/campaigns/new/email-step";
import { initialFollowupDraft } from "@/lib/campaign/followup-editor";
import type { CampaignView } from "@/lib/campaign/queries";

// Task 20 (advice Task D): the follow-ups UI, rendered to static markup.
const A = "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11";
const B = "1c6a7b4f-3a8d-4c8f-8b62-3b0d2e1f5a22";
const F = "2d7b8c5a-4b9e-4d9a-9c73-4c1e3f2a6b33";
const TEMPLATES = [
  { id: F, name: "Deck note", attachments: [{ filename: "deck.pdf", size_bytes: 10 }] },
  { id: A, name: "Nudge", attachments: [] },
  { id: B, name: "Last try", attachments: [] },
];

const router = {
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch() {},
} as unknown as React.ContextType<typeof AppRouterContext>;
const render = (node: React.ReactNode) =>
  renderToStaticMarkup(
    <AppRouterContext.Provider value={router}>
      <TooltipProvider>
        <Toaster>{node}</Toaster>
      </TooltipProvider>
    </AppRouterContext.Provider>,
  );

const section = (over: Partial<FollowupsSectionProps> = {}) =>
  render(
    <FollowupsSection
      templates={TEMPLATES}
      value={initialFollowupDraft([], TEMPLATES)}
      onChange={() => {}}
      firstSubject="Launch idea for {{company|you}}"
      mode="send"
      access="ok"
      mailboxEmail="rita@vigor.test"
      canReconnect
      {...over}
    />,
  );
const dayValues = (html: string) => [...html.matchAll(/aria-label="Follow-up (\d) day"[^>]*value="(\d+)"/g)].map((m) => m[2]);

describe("wizard follow-ups section", () => {
  it("is optional and collapsed: a 'Set follow-ups' switch, off, no steps shown", () => {
    const html = section();
    expect(html).toContain("Follow-ups");
    expect(html).toContain("Optional");
    expect(html).toMatch(/role="switch" aria-checked="false"[^>]*aria-label="Set follow-ups"/);
    expect(html).not.toContain("Follow-up 1 day");
  });

  it("turned on, defaults to days 1, 3, 7 and 9 with one template for all ('apply to all')", () => {
    const html = section({ value: { ...initialFollowupDraft([], TEMPLATES), enabled: true } });
    expect(dayValues(html)).toEqual(["1", "3", "7", "9"]);
    expect(html).toContain('aria-label="Template for all follow-ups"');
    expect(html).not.toContain('aria-label="Follow-up 1 template"');
    expect(html).toMatch(/role="switch" aria-checked="true"[^>]*aria-label="Same template for every follow-up"/);
  });

  it("shows the fixed Re: subject instead of a subject field, and the stop-on-reply copy", () => {
    const html = section({ value: { ...initialFollowupDraft([], TEMPLATES), enabled: true } });
    expect(html).toContain("Re: Launch idea for {{company|you}}");
    expect(html).toContain("(personalised per contact)");
    expect(html).not.toMatch(/aria-label="[^"]*[Ss]ubject/);
    expect(html).toContain("Follow-ups stop when the contact replies. Adding a step locks its template.");
    expect(html).toContain("a mailbox at 100 a day reaches about 20 new contacts a day");
    expect(html).toContain("Templates with files cannot be follow-ups.");
  });

  it("offers a template per step when 'same template' is off", () => {
    const html = section({
      value: initialFollowupDraft(
        [
          { delayDays: 2, templateId: A },
          { delayDays: 5, templateId: B },
        ],
        TEMPLATES,
      ),
    });
    expect(dayValues(html)).toEqual(["2", "5"]);
    expect(html).toContain('aria-label="Follow-up 1 template"');
    expect(html).toContain('aria-label="Follow-up 2 template"');
    expect(html).not.toContain('aria-label="Template for all follow-ups"');
  });

  it("is hidden for draft-mode campaigns, with a one-line reason", () => {
    const html = section({ mode: "draft", value: { ...initialFollowupDraft([], TEMPLATES), enabled: true } });
    expect(html).toContain("Follow-ups need Send automatically. Gmail drafts have none.");
    expect(html).not.toContain('role="switch"');
    expect(html).not.toContain("Follow-up 1 day");
  });

  it("the wizard's draft-mode line points to the Mode step", () => {
    const html = section({
      mode: "draft",
      draftReason: "Choose Send automatically on the next step, then come back here to add follow-ups.",
    });
    expect(html).toContain("Choose Send automatically on the next step, then come back here to add follow-ups.");
  });

  it("shows a validation error", () => {
    const html = section({
      value: { ...initialFollowupDraft([], TEMPLATES), enabled: true },
      error: "Each follow-up must come later than the one before it.",
    });
    expect(html).toMatch(/role="alert"[^>]*>Each follow-up must come later/);
  });
});

describe("reconnect banner", () => {
  it("asks to reconnect Gmail to enable follow-ups when readonly is missing", () => {
    const html = section({ access: "no_readonly", value: { ...initialFollowupDraft([], TEMPLATES), enabled: true } });
    expect(html).toContain("Reconnect Gmail to enable follow-ups");
    expect(html).toContain("Follow-ups are paused until");
    expect(html).toContain("First emails continue.");
    expect(html).toContain("until rita@vigor.test is reconnected with read access");
    expect(html).toContain('action="/api/gmail/connect"');
  });

  it("covers needs_reconnect and not connected; without a button for someone else's mailbox", () => {
    const re = render(<FollowupAccessNotice access="needs_reconnect" email="rita@vigor.test" canReconnect />);
    expect(re).toContain("Reconnect Gmail");
    expect(re).toContain("Google stopped accepting the connection to rita@vigor.test");
    const other = render(<FollowupAccessNotice access="not_connected" email="rita@vigor.test" canReconnect={false} />);
    expect(other).toContain("Connect Gmail");
    expect(other).toContain("Ask the mailbox owner to reconnect.");
    expect(other).not.toContain("/api/gmail/connect");
    expect(renderToStaticMarkup(<FollowupAccessNotice access="ok" email="x" canReconnect />)).toBe("");
  });
});

describe("live editor (campaign page)", () => {
  const panel = (over: Partial<React.ComponentProps<typeof FollowupsPanel>> = {}) =>
    render(
      <FollowupsPanel
        campaignId="c1"
        status="running"
        mode="send"
        saved={[
          { delayDays: 1, templateId: A },
          { delayDays: 3, templateId: A },
        ]}
        templates={TEMPLATES}
        firstSubject="Re: Already a reply"
        access="ok"
        mailboxEmail="rita@vigor.test"
        canReconnect
        {...over}
      />,
    );

  it("loads the saved steps, on, ready to change while live", () => {
    const html = panel();
    expect(dayValues(html)).toEqual(["1", "3"]);
    expect(html).toMatch(/role="switch" aria-checked="true"[^>]*aria-label="Set follow-ups"/);
    expect(html).toContain("Re: Already a reply"); // no second Re:
    expect(html).not.toContain("Re: Re:");
    expect(html).not.toContain("Save follow-ups"); // nothing changed yet
  });

  it("offers adding follow-ups to a live campaign that has none", () => {
    const html = panel({ saved: [] });
    expect(html).toMatch(/role="switch" aria-checked="false"[^>]*aria-label="Set follow-ups"/);
  });

  it("is read-only once cancelled and hidden in draft mode", () => {
    const cancelled = panel({ status: "cancelled" });
    expect(cancelled).toContain("This campaign was cancelled, so its follow-ups cannot change.");
    expect(cancelled).not.toContain('role="switch"');
    const draft = panel({ mode: "draft", saved: [] });
    expect(draft).toContain("Follow-ups need Send automatically. Gmail drafts have none.");
  });

  it("shows the reconnect banner for a mailbox without read access", () => {
    expect(panel({ access: "no_readonly" })).toContain("Reconnect Gmail to enable follow-ups");
  });
});

describe("per-contact progress", () => {
  const s0 = new Date("2026-12-14T08:35:00Z");
  it("reads 'Stopped: replied' and 'Follow-up 1 of 2 sent …, next …'", () => {
    const html = render(
      <FollowupProgressTable
        mode="send"
        delays={[1, 3]}
        total={2}
        now={new Date(s0.getTime() + 86_400_000)}
        rows={[
          {
            id: "a",
            email: "ana@example.org",
            round: 1,
            replacedBy: null,
            status: "replied",
            messages: [
              { step_no: 0, status: "sent", sent_at: s0, due_at: s0, error: null },
              { step_no: 1, status: "cancelled", sent_at: null, due_at: s0, error: "replied" },
            ],
          },
          {
            id: "b",
            email: "ben@example.org",
            round: 2,
            replacedBy: null,
            status: "active",
            messages: [
              { step_no: 0, status: "sent", sent_at: s0, due_at: s0, error: null },
              { step_no: 1, status: "sent", sent_at: new Date(s0.getTime() + 86_400_000), due_at: s0, error: null },
            ],
          },
        ]}
      />,
    );
    // Simple UI Task 3: "Each person", with times as IST sentences.
    expect(html).toContain("Each person");
    expect(html).toContain("Stopped: replied");
    expect(html).toContain("Follow-up 1 of 2 sent today at 2:05 PM, next not before Thu 17 Dec");
    expect(html).toContain("round 2");
  });

  it("says the next follow-up waits when the mailbox lacks read access", () => {
    const html = render(
      <FollowupProgressTable
        mode="send"
        delays={[1]}
        total={1}
        access="no_readonly"
        rows={[{ id: "b", email: "ben@example.org", round: 1, replacedBy: null, status: "active", messages: [{ step_no: 0, status: "sent", sent_at: s0, due_at: s0, error: null }] }]}
      />,
    );
    expect(html).toContain("waiting for Gmail read access");
    expect(html).not.toContain("not before");
  });
});

describe("Task 21: follow-up summary and labels", () => {
  const s0 = new Date("2026-12-14T08:35:00Z");
  const sentMsg = (step_no: number, at: Date) => ({ step_no, status: "sent" as const, sent_at: at, due_at: at, error: null });

  it("shows 'First email sent to X of Y contacts' and one row per follow-up with sent, waiting and stops", () => {
    const html = render(
      <FollowupSummary
        counts={{
          contacts: 64,
          firstSent: 62,
          steps: [
            { step: 1, sent: 40, waiting: 20, replied: 1, bouncedUnsubscribed: 2, other: 1 },
            { step: 2, sent: 0, waiting: 58, replied: 3, bouncedUnsubscribed: 2, other: 1 },
          ],
        }}
      />,
    );
    expect(html).toContain("First email sent to 62 of 64 people");
    // Simple UI Task 3: one flat header row, Step · Sent · Waiting · Replied · Stopped.
    expect(html).toContain("Follow-up progress");
    // Simple UI Task 5: the phone copy of "Stopped" (md:hidden, the help is a line under the table) is skipped.
    const heads = [...html.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map((m) =>
      m[1].replace(/<span class="md:hidden">[^<]*<\/span>/g, "").replace(/<[^>]+>/g, ""),
    );
    expect(heads).toEqual(["Step", "Sent", "Waiting", "Replied", "Stopped"]);
    expect(html).not.toContain("rowspan");
    // Stopped = bounced or unsubscribed + other; its explanation is the header's help, reachable by keyboard.
    expect(html).toMatch(/Follow-up 1<\/td>.*>40<.*>20<.*>1<.*>3</);
    expect(html).toMatch(/Follow-up 2<\/td>.*>0<.*>58<.*>3<.*>3</);
    expect(html).toMatch(/<span[^>]*tabindex="0"[^>]*>Stopped<\/span>/);
    // Phones: the header is visually hidden when stacked, so the same help is a line under the table.
    expect(html).toContain("Stopped: People whose follow-ups ended before this step");
  });

  it("the table's 'Latest N of M' note says the counts above cover everyone", () => {
    const html = render(
      <FollowupProgressTable
        mode="send"
        delays={[1]}
        total={120}
        now={s0}
        rows={[{ id: "b", email: "ben@example.org", round: 1, replacedBy: null, status: "active", messages: [sentMsg(0, s0)] }]}
      />,
    );
    expect(html).toContain("Showing the latest 1 of 120 people. The counts above cover everyone.");
  });

  it("labels a replaced round 'Replaced by round N' and a passed due time 'due now'", () => {
    const html = render(
      <FollowupProgressTable
        mode="send"
        delays={[1, 3]}
        total={2}
        now={new Date(s0.getTime() + 30 * 3_600_000)}
        rows={[
          { id: "a", email: "ana@example.org", round: 1, replacedBy: 2, status: "active", messages: [sentMsg(0, s0)] },
          { id: "b", email: "ben@example.org", round: 1, replacedBy: null, status: "active", messages: [sentMsg(0, s0)] },
        ]}
      />,
    );
    expect(html).toContain("Replaced by round 2");
    expect(html).toContain("First email sent Mon 14 Dec at 2:05 PM, next due now");
    expect(html).not.toContain("not before");
  });
});

describe("Task 21: write a follow-up template in place", () => {
  const create = async () => ({ ok: true as const, id: "x" });
  const on = { ...initialFollowupDraft([], TEMPLATES), enabled: true };

  it("offers '+ New follow-up template' next to the one picker in 'same template' mode", () => {
    const html = section({ value: on, onCreateTemplate: create });
    expect(html.match(/>New follow-up template</g)).toHaveLength(1);
  });

  it("offers it next to each step's picker when templates differ per step", () => {
    const html = section({ value: { ...on, sameTemplate: false }, onCreateTemplate: create });
    for (const i of [1, 2, 3, 4]) expect(html).toContain(`aria-label="New follow-up template for step ${i}"`);
  });

  it("is not offered without a create action (someone else's campaign)", () => {
    expect(section({ value: on })).not.toContain("New follow-up template");
  });

  it("the editor has a name and a body with placeholder help, the automatic Re: subject, and no subject or files", () => {
    const html = render(
      <NewFollowupTemplateForm firstSubject="Launch idea for {{company|you}}" onCreate={create} onCreated={() => {}} onCancel={() => {}} />,
    );
    expect(html).toContain(">Name<");
    expect(html).toContain(">Body<");
    expect(html).toContain("{{first_name}}");
    expect(html).toContain("{spintax|variants}");
    expect(html).toContain("Subject: <span");
    expect(html).toContain("Re: Launch idea for {{company|you}}");
    expect(html).toContain("(automatic)");
    expect(html).not.toMatch(/<label[^>]*>Subject/);
    expect(html).not.toMatch(/attach|file/i);
    expect(html).toContain("Save template");
  });
});

describe("Task 21 fix 2: the table on a cancelled campaign", () => {
  it("passes the campaign status through: what was waiting reads '…, campaign cancelled'", () => {
    const s0 = new Date("2026-12-14T08:35:00Z");
    const html = render(
      <FollowupProgressTable
        mode="send"
        delays={[1]}
        total={1}
        now={s0}
        campaignStatus="cancelled"
        rows={[
          {
            id: "b",
            email: "ben@example.org",
            round: 1,
            replacedBy: null,
            status: "active",
            messages: [{ step_no: 0, status: "sent", sent_at: s0, due_at: s0, error: null }],
          },
        ]}
      />,
    );
    expect(html).toContain("First email sent today at 2:05 PM, campaign cancelled");
    expect(html).not.toContain("not before");
  });
});

describe("Task 21 fix 1: a follow-up template picked as the first email", () => {
  const step = (subject: string) =>
    render(
      <EmailStep
        campaign={{ id: "c1", mailboxId: "m1" }}
        mailboxes={[{ id: "m1", email: "rita@vigor.test" }]}
        templates={[{ id: A, name: "Nudge 2", subject, body_text: "Hi {{first_name|there}}", body_html: null, attachments: [] }]}
        selectedId={A}
        contacts={[]}
        senderName="Rita"
        signatures={{ m1: null }}
        today="15 Dec"
      />,
    );
  it("warns in the wizard's spam check", () => {
    expect(step("Following up")).toContain(
      "This template was written as a follow-up. Give it a real subject before using it as a first email.",
    );
    expect(step("Quick question")).not.toContain("written as a follow-up");
  });
});

describe("review step", () => {
  const camp = (over: Partial<CampaignView> = {}): CampaignView => ({
    id: "c1",
    created_at: new Date("2026-12-01T00:00:00Z"),
    owner_id: "u1",
    mailbox_id: "m1",
    name: "Spring",
    mode: "send",
    status: "draft",
    timezone: "Asia/Kolkata",
    window_start: "09:00",
    window_end: "17:00",
    send_days: [1, 2, 3, 4, 5],
    start_at: null,
    mailbox: {
      id: "m1",
      email: "rita@vigor.test",
      status: "active",
      max_daily: 100,
      warmup_started_on: null,
      min_gap_s: 25,
      max_gap_s: 30,
    },
    template: { id: "t0", name: "Intro", subject: "Hello", attachments: [] },
    followups: [1, 3, 7, 9].map((d, i) => ({ stepNo: i + 1, delayDays: d, templateId: A, templateName: "Nudge" })),
    contacts: 3,
    counts: {},
    attachmentFailures: 0,
    ...over,
  });
  const review = (c: CampaignView, access: "ok" | "no_readonly" = "ok") =>
    render(<ReviewStep camp={c} check={{ ok: true }} sendingEnabled={false} now={new Date("2026-12-14T00:00:00Z")} access={access} canReconnect />);

  it("restates the follow-ups with a link back to the Follow-ups step, and says when they go in the plan", () => {
    const html = review(camp());
    expect(html).toContain("Follow-ups");
    expect(html).toContain("Days 1, 3, 7 and 9, using Nudge");
    expect(html).toContain("/campaigns/new?id=c1&amp;step=followups");
    expect(html).toContain(
      "If someone doesn&#x27;t reply, they get up to 4 follow-ups: days 1, 3, 7 and 9 after the first email. Follow-ups stop as soon as they reply.",
    );
  });

  it("says None when there are none, and nothing in draft mode", () => {
    expect(review(camp({ followups: [] }))).toMatch(/Follow-ups<\/dt>.*None/);
    expect(review(camp({ followups: [] }))).not.toContain("they get up to");
    expect(review(camp({ mode: "draft", followups: [] }))).not.toContain("Follow-ups</dt>");
  });

  it("warns when the mailbox cannot send follow-ups", () => {
    expect(review(camp(), "no_readonly")).toContain("Reconnect Gmail to enable follow-ups");
    expect(review(camp({ followups: [] }), "no_readonly")).not.toContain("Reconnect Gmail");
  });
});
