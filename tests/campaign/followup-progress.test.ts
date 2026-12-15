import { describe, expect, it } from "vitest";
import {
  followupChain,
  followupCounts,
  followupProgress,
  type ProgressInput,
  type ProgressMessage,
} from "@/lib/campaign/followup-progress";

// Mon 14 Dec 2026 08:35 UTC = 14:05 IST.
const S0 = new Date("2026-12-14T08:35:00Z");
const H = 3_600_000;
const sent = (step_no: number, at: Date): ProgressMessage => ({ step_no, status: "sent", sent_at: at, due_at: at, error: null });
const msg = (step_no: number, status: ProgressMessage["status"], error: string | null = null, due = S0): ProgressMessage => ({
  step_no,
  status,
  sent_at: null,
  due_at: due,
  error,
});
const DELAYS = [1, 3, 7, 9];
// `now` is pinned to the first send so "next not before" dates stay in the future.
const base = { ccStatus: "active" as const, delays: DELAYS, mode: "send" as const, now: S0 };

describe("followupProgress", () => {
  it("first email queued, sent, and sent with no follow-ups", () => {
    expect(followupProgress({ ...base, messages: [msg(0, "queued")] })).toEqual({
      text: "First email queued for Mon 14 Dec 2026, 14:05 IST",
      tone: "neutral",
    });
    expect(followupProgress({ ...base, delays: [], messages: [sent(0, S0)] }).text).toBe(
      "First email sent Mon 14 Dec 2026, 14:05 IST",
    );
  });

  it("shows the next follow-up day before it is queued (step 0 + delay)", () => {
    expect(followupProgress({ ...base, messages: [sent(0, S0)] })).toEqual({
      text: "First email sent Mon 14 Dec 2026, 14:05 IST, next not before 15 Dec 2026",
      tone: "neutral",
    });
  });

  it("'Follow-up 2 of 4 sent …, next …', with the 24 h floor and the queued row's own due time", () => {
    const f1 = new Date(S0.getTime() + 24 * H);
    const f2 = new Date(S0.getTime() + 72 * H);
    expect(followupProgress({ ...base, messages: [sent(0, S0), sent(1, f1), sent(2, f2)] }).text).toBe(
      "Follow-up 2 of 4 sent Thu 17 Dec 2026, 14:05 IST, next not before 21 Dec 2026",
    );
    // Late steps: the previous follow-up + 24 h wins over step 0 + delay.
    const lateF1 = new Date(S0.getTime() + 100 * H);
    expect(followupProgress({ ...base, messages: [sent(0, S0), sent(1, lateF1)] }).text).toMatch(/, next not before 19 Dec 2026$/);
    // A queued row: its due time.
    const due = new Date("2026-12-22T04:00:00Z");
    expect(
      followupProgress({ ...base, messages: [sent(0, S0), sent(1, f1), sent(2, f2), msg(3, "queued", null, due)] }).text,
    ).toMatch(/, next not before 22 Dec 2026$/);
  });

  it("all follow-ups sent", () => {
    const at = (h: number) => new Date(S0.getTime() + h * H);
    const r = followupProgress({
      ...base,
      ccStatus: "active",
      messages: [sent(0, S0), sent(1, at(24)), sent(2, at(72)), sent(3, at(168)), sent(4, at(216))],
    });
    expect(r.text).toBe("Follow-up 4 of 4 sent Wed 23 Dec 2026, 14:05 IST. All follow-ups sent");
    expect(r.tone).toBe("success");
  });

  it("'Stopped: replied' from the reply check and from the contact's status", () => {
    expect(followupProgress({ ...base, ccStatus: "replied", messages: [sent(0, S0), msg(1, "cancelled", "replied")] })).toEqual({
      text: "Stopped: replied",
      tone: "success",
    });
    expect(followupProgress({ ...base, ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe("Stopped: replied");
  });

  it.each([
    ["bounced", "Stopped: bounced"],
    ["suppressed:email", "Stopped: unsubscribed or suppressed"],
    ["contact_status:unsubscribed", "Stopped: unsubscribed or suppressed"],
    ["thread_missing", "Stopped: the thread was deleted in Gmail"],
    ["step_removed", "Stopped: follow-up removed"],
    ["thread_mailbox_changed", "Stopped: the first email went from another mailbox"],
    ["followup_attachments", "Stopped: the follow-up template has files"],
    ["followup_draft_mode", "Stopped: the campaign makes Gmail drafts"],
    ["followup_message_id_unverified", "Stopped: an earlier email is missing from the Gmail thread"],
    ["race_newer_touch", "Stopped: emailed again by another campaign or round"],
    ["predecessor_status:unknown", "Stopped: an earlier email was not confirmed"],
    ["campaign_cancelled", "Stopped: campaign cancelled"],
    ["campaign_status:cancelled", "Stopped: campaign cancelled"],
    ["campaign_status:completed", "Stopped: campaign completed"],
    ["campaign_contact_status:replied", "Stopped: contact replied"],
    ["campaign_contact_status:skipped", "Stopped: contact skipped"],
  ])("names the engine's stop reason %s in plain words", (code, text) => {
    const status = code === "followup_attachments" ? "failed" : "cancelled";
    expect(followupProgress({ ...base, messages: [sent(0, S0), msg(1, status, code)] }).text).toBe(text);
  });

  it("covers an unsubscribed or bounced contact row and an unconfirmed follow-up", () => {
    expect(followupProgress({ ...base, ccStatus: "unsubscribed", messages: [sent(0, S0)] }).text).toBe(
      "Stopped: unsubscribed or suppressed",
    );
    expect(followupProgress({ ...base, ccStatus: "bounced", messages: [sent(0, S0)] }).text).toBe("Stopped: bounced");
    expect(followupProgress({ ...base, messages: [sent(0, S0), msg(1, "unknown")] })).toEqual({
      text: "Stopped: follow-up 1 was not confirmed",
      tone: "warning",
    });
  });

  it("first email problems and draft mode", () => {
    expect(followupProgress({ ...base, messages: [msg(0, "failed", "gmail_400:x")] })).toEqual({
      text: "Not sent: Gmail refused the message",
      tone: "danger",
    });
    expect(followupProgress({ ...base, messages: [msg(0, "unknown")] }).text).toBe("First email not confirmed");
    expect(
      followupProgress({ ...base, mode: "draft", delays: [], messages: [{ ...sent(0, S0), status: "drafted" }] }).text,
    ).toBe("Drafted in Gmail Mon 14 Dec 2026, 14:05 IST");
    expect(followupProgress({ ...base, ccStatus: "skipped", messages: [] }).text).toBe("Skipped");
  });

  it("waits for Gmail access instead of showing a next date (fix round 1, M2)", () => {
    expect(followupProgress({ ...base, access: "no_readonly", messages: [sent(0, S0)] })).toEqual({
      text: "First email sent Mon 14 Dec 2026, 14:05 IST, waiting for Gmail read access",
      tone: "warning",
    });
    const due = new Date("2026-12-22T04:00:00Z");
    expect(
      followupProgress({ ...base, access: "needs_reconnect", messages: [sent(0, S0), msg(1, "queued", null, due)] }).text,
    ).toBe("First email sent Mon 14 Dec 2026, 14:05 IST, waiting for Gmail to be reconnected");
    // A stop still reads as a stop.
    expect(followupProgress({ ...base, access: "no_readonly", ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe(
      "Stopped: replied",
    );
  });

  it("Part C: a row with a newer round of the same contact reads 'Replaced by round N', not a next date", () => {
    expect(followupProgress({ ...base, replacedBy: 2, messages: [sent(0, S0)] })).toEqual({
      text: "Replaced by round 2",
      tone: "neutral",
    });
    expect(followupProgress({ ...base, replacedBy: 3, messages: [sent(0, S0), sent(1, new Date(S0.getTime() + 24 * H))] }).text).toBe(
      "Replaced by round 3",
    );
    // Its history still reads as it happened.
    expect(
      followupProgress({ ...base, replacedBy: 2, messages: [sent(0, S0), msg(1, "cancelled", "race_newer_touch")] }).text,
    ).toBe("Stopped: emailed again by another campaign or round");
    expect(followupProgress({ ...base, replacedBy: 2, ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe("Stopped: replied");
    expect(followupChain({ ...base, replacedBy: 2, messages: [sent(0, S0)] })).toEqual({ kind: "replaced" });
  });

  it("Part C: race_newer_touch reads 'emailed again by another campaign or round'", () => {
    expect(followupProgress({ ...base, messages: [sent(0, S0), msg(1, "cancelled", "race_newer_touch")] })).toEqual({
      text: "Stopped: emailed again by another campaign or round",
      tone: "warning",
    });
  });

  it("Part C: a follow-up whose due time has passed reads 'next due now', queued or not", () => {
    const later = new Date(S0.getTime() + 30 * H); // step 1 was due at S0 + 24 h
    expect(followupProgress({ ...base, now: later, messages: [sent(0, S0)] })).toEqual({
      text: "First email sent Mon 14 Dec 2026, 14:05 IST, next due now",
      tone: "neutral",
    });
    const due = new Date(S0.getTime() + 24 * H);
    expect(followupProgress({ ...base, now: later, messages: [sent(0, S0), msg(1, "queued", null, due)] }).text).toBe(
      "First email sent Mon 14 Dec 2026, 14:05 IST, next due now",
    );
    // Exactly due counts as due.
    expect(followupProgress({ ...base, now: due, messages: [sent(0, S0)] }).text).toMatch(/, next due now$/);
    // Still in the future: unchanged.
    expect(followupProgress({ ...base, now: new Date(due.getTime() - 60_000), messages: [sent(0, S0)] }).text).toMatch(
      /, next not before 15 Dec 2026$/,
    );
  });
});

describe("Task 21 fix 2: a cancelled or completed campaign ends what was waiting", () => {
  const f1 = new Date(S0.getTime() + 24 * H);
  it("turns every waiting label into '…, campaign cancelled' / '…, campaign completed' (stopped, other)", () => {
    const cases: [ProgressMessage[], string][] = [
      [[], "First email not sent, campaign cancelled"],
      [[msg(0, "queued")], "First email not sent, campaign cancelled"],
      [[msg(0, "sending")], "Sending the first email, campaign cancelled"],
      [[sent(0, S0)], "First email sent Mon 14 Dec 2026, 14:05 IST, campaign cancelled"],
      [[sent(0, S0), msg(1, "queued", null, f1)], "First email sent Mon 14 Dec 2026, 14:05 IST, campaign cancelled"],
      [[sent(0, S0), sent(1, f1), msg(2, "sending")], "Follow-up 1 of 4 sent Tue 15 Dec 2026, 14:05 IST, campaign cancelled"],
    ];
    for (const [messages, text] of cases) {
      const input = { ...base, campaignStatus: "cancelled" as const, messages };
      expect(followupProgress(input)).toEqual({ text, tone: "warning" });
      expect(followupChain(input)).toEqual({ kind: "stopped", why: "other" });
    }
    const done = { ...base, campaignStatus: "completed" as const, messages: [sent(0, S0)] };
    expect(followupProgress(done)).toEqual({ text: "First email sent Mon 14 Dec 2026, 14:05 IST, campaign completed", tone: "neutral" });
    expect(followupChain(done)).toEqual({ kind: "stopped", why: "other" });
    // Access waits end too.
    expect(followupProgress({ ...done, access: "no_readonly" }).text).toBe("First email sent Mon 14 Dec 2026, 14:05 IST, campaign completed");
  });

  it("leaves stops, finished chains, replaced rows and live statuses alone", () => {
    const c = { ...base, campaignStatus: "cancelled" as const };
    expect(followupProgress({ ...c, ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe("Stopped: replied");
    expect(followupProgress({ ...c, messages: [sent(0, S0), msg(1, "cancelled", "campaign_cancelled")] }).text).toBe(
      "Stopped: campaign cancelled",
    );
    expect(followupChain({ ...c, delays: [], messages: [sent(0, S0)] })).toEqual({ kind: "done" });
    expect(followupProgress({ ...c, replacedBy: 2, messages: [sent(0, S0)] }).text).toBe("Replaced by round 2");
    for (const st of ["running", "paused", "scheduled"] as const) {
      expect(followupChain({ ...base, campaignStatus: st, messages: [sent(0, S0)] })).toEqual({ kind: "waiting" });
    }
  });

  it("followupCounts takes the campaign status, so counts match the labels", () => {
    const rows = [{ status: "active" as const, messages: [sent(0, S0)] }];
    expect(followupCounts(rows, [1], "send").steps[0]).toMatchObject({ waiting: 1, other: 0 });
    expect(followupCounts(rows, [1], "send", "cancelled").steps[0]).toMatchObject({ waiting: 0, other: 1 });
  });
});

describe("followupChain (Part A: the summary's classification)", () => {
  const chain = (over: Partial<ProgressInput>) => followupChain({ ...base, messages: [sent(0, S0)], ...over });

  it("is waiting while the chain can still go on", () => {
    expect(chain({ messages: [] })).toEqual({ kind: "waiting" });
    expect(chain({ messages: [msg(0, "queued")] })).toEqual({ kind: "waiting" });
    expect(chain({ messages: [msg(0, "sending")] })).toEqual({ kind: "waiting" });
    expect(chain({})).toEqual({ kind: "waiting" });
    expect(chain({ messages: [sent(0, S0), msg(1, "queued")] })).toEqual({ kind: "waiting" });
    expect(chain({ messages: [sent(0, S0), msg(1, "sending")] })).toEqual({ kind: "waiting" });
    expect(chain({ access: "no_readonly" })).toEqual({ kind: "waiting" });
  });

  it("is done when every saved step was sent", () => {
    const at = (h: number) => new Date(S0.getTime() + h * H);
    expect(chain({ messages: [sent(0, S0), sent(1, at(24)), sent(2, at(72)), sent(3, at(168)), sent(4, at(216))] })).toEqual({
      kind: "done",
    });
    expect(chain({ delays: [] })).toEqual({ kind: "done" });
  });

  it("splits stops into replied, bounced or unsubscribed, and other", () => {
    expect(chain({ ccStatus: "replied" })).toEqual({ kind: "stopped", why: "replied" });
    expect(chain({ messages: [sent(0, S0), msg(1, "cancelled", "replied")] })).toEqual({ kind: "stopped", why: "replied" });
    expect(chain({ messages: [sent(0, S0), msg(1, "cancelled", "campaign_contact_status:replied")] })).toEqual({
      kind: "stopped",
      why: "replied",
    });
    expect(chain({ ccStatus: "bounced" })).toEqual({ kind: "stopped", why: "bounced_unsubscribed" });
    expect(chain({ ccStatus: "unsubscribed" })).toEqual({ kind: "stopped", why: "bounced_unsubscribed" });
    expect(chain({ messages: [sent(0, S0), msg(1, "cancelled", "suppressed:email")] })).toEqual({
      kind: "stopped",
      why: "bounced_unsubscribed",
    });
    expect(chain({ messages: [sent(0, S0), msg(1, "cancelled", "bounced")] })).toEqual({ kind: "stopped", why: "bounced_unsubscribed" });
    for (const m of [
      [msg(0, "failed", "gmail_400:x")],
      [msg(0, "unknown")],
      [msg(0, "cancelled", "campaign_cancelled")],
      [sent(0, S0), msg(1, "cancelled", "step_removed")],
      [sent(0, S0), msg(1, "failed", "render_missing:first_name")],
      [sent(0, S0), msg(1, "unknown")],
      [sent(0, S0), msg(1, "cancelled", "race_newer_touch")],
    ]) {
      expect(chain({ messages: m })).toEqual({ kind: "stopped", why: "other" });
    }
    expect(chain({ ccStatus: "skipped", messages: [] })).toEqual({ kind: "stopped", why: "other" });
    expect(chain({ ccStatus: "completed" })).toEqual({ kind: "stopped", why: "other" });
  });

  it("agrees with the row label: 'Stopped' and 'Not sent' rows are stopped, and waiting rows never are", () => {
    const at = (h: number) => new Date(S0.getTime() + h * H);
    const statuses = ["queued", "sending", "sent", "failed", "cancelled", "unknown"] as const;
    const errors = [null, "replied", "bounced", "suppressed:x", "step_removed", "race_newer_touch", "gmail_400:x"];
    const cc = ["active", "replied", "bounced", "unsubscribed", "skipped", "completed"] as const;
    let checked = 0;
    for (const ccStatus of cc)
      for (const s0 of statuses)
        for (const s1 of [null, ...statuses])
          for (const error of errors) {
            const messages: ProgressMessage[] = [
              s0 === "sent" ? sent(0, S0) : msg(0, s0, error),
              ...(s1 === null ? [] : [s1 === "sent" ? sent(1, at(24)) : msg(1, s1, error, at(24))]),
            ];
            const input = { ...base, ccStatus, messages };
            const { text } = followupProgress(input);
            const c = followupChain(input);
            if (/^(Stopped|Not sent|Skipped|First email not confirmed)/.test(text)) expect(c.kind, text).toBe("stopped");
            if (/next (not before|due now)|queued for|Sending the first|sending the next|Not queued yet|waiting for Gmail/.test(text))
              expect(c.kind, text).toBe("waiting");
            if (/All follow-ups sent/.test(text)) expect(c.kind, text).toBe("done");
            checked++;
          }
    expect(checked).toBeGreaterThan(1000);
  });
});

describe("followupCounts (Part A summary)", () => {
  const at = (h: number) => new Date(S0.getTime() + h * H);
  const row = (status: ProgressInput["ccStatus"], messages: ProgressMessage[], replacedBy: number | null = null) => ({
    status,
    messages,
    replacedBy,
  });

  it("counts sent, waiting and stopped per saved step across every latest-round contact", () => {
    const counts = followupCounts(
      [
        row("active", [msg(0, "queued")]), // waiting for everything
        row("active", [sent(0, S0)]), // first sent, waiting for 1 and 2
        row("active", [sent(0, S0), sent(1, at(24))]), // follow-up 1 sent, waiting for 2
        row("active", [sent(0, S0), sent(1, at(24)), sent(2, at(72))]), // done
        row("replied", [sent(0, S0), msg(1, "cancelled", "replied")]), // replied before 1
        row("active", [sent(0, S0), sent(1, at(24)), msg(2, "cancelled", "suppressed:email")]), // unsubscribed before 2
        row("bounced", [sent(0, S0)]),
        row("active", [msg(0, "failed", "gmail_400:x")]), // other
        row("skipped", []), // other
        row("active", [sent(0, S0)], 2), // replaced: not counted at all
      ],
      [1, 3],
      "send",
    );
    expect(counts).toEqual({
      contacts: 9,
      firstSent: 6,
      steps: [
        { step: 1, sent: 3, waiting: 2, replied: 1, bouncedUnsubscribed: 1, other: 2 },
        { step: 2, sent: 1, waiting: 3, replied: 1, bouncedUnsubscribed: 2, other: 2 },
      ],
    });
  });

  it("has one row per saved step, and none without follow-ups", () => {
    expect(followupCounts([], [1, 3, 7], "send").steps.map((s) => s.step)).toEqual([1, 2, 3]);
    expect(followupCounts([row("active", [sent(0, S0)])], [], "send")).toEqual({ contacts: 1, firstSent: 1, steps: [] });
  });
});

describe("followupProgress plain times (simple UI Task 3: the 'Each person' table)", () => {
  // 30 hours after the first send: formatWhenIST names the day (it has no "yesterday").
  const now = new Date(S0.getTime() + 30 * H);
  const plain = { ...base, now, plainTimes: true } satisfies Omit<ProgressInput, "messages">;

  it("says when in a 12-hour IST sentence instead of a timestamp", () => {
    expect(followupProgress({ ...plain, delays: [], messages: [sent(0, S0)] }).text).toBe(
      "First email sent Mon 14 Dec at 2:05 PM",
    );
    expect(followupProgress({ ...plain, now: S0, delays: [], messages: [sent(0, S0)] }).text).toBe(
      "First email sent today at 2:05 PM",
    );
    expect(followupProgress({ ...plain, now: S0, messages: [msg(0, "queued")] }).text).toBe(
      "First email queued for today at 2:05 PM",
    );
  });

  it("names the next follow-up's day in words", () => {
    const f1 = new Date(S0.getTime() + 24 * H);
    expect(followupProgress({ ...plain, now: f1, delays: [1, 5], messages: [sent(0, S0), sent(1, f1)] }).text).toBe(
      "Follow-up 1 of 2 sent today at 2:05 PM, next not before Sat 19 Dec",
    );
  });

  it("leaves the stop reasons as they are", () => {
    expect(followupProgress({ ...plain, ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe("Stopped: replied");
  });
});
