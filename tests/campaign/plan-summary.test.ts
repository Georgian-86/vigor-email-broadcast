import { describe, expect, it } from "vitest";
import { estimateSchedule } from "@/lib/campaign/eta";
import { planSummary, type PlanSummaryArgs } from "@/lib/campaign/plan-summary";
import { sendGapSeconds } from "@/lib/campaign/status-sentence";
import { ALWAYS_OPEN, gapBounds, type MailboxPacingInput, type WindowConfig } from "@/lib/engine/pacing";

// Tue 15 Dec 2026, 2:43 PM IST.
const NOW = new Date("2026-12-15T09:13:00Z");
const EMAIL = "maya.chen@vigorlaunchpad.example";
const MAILBOX = { min_gap_s: 25, max_gap_s: 30 };
const ACTIVE: MailboxPacingInput = { status: "active", max_daily: 100, warmup_started_on: null };
// Warm-up started 9 days ago: week 2 of the ramp, 40 a day.
const WEEK_2: MailboxPacingInput = { status: "warming", max_daily: 100, warmup_started_on: "2026-12-06" };
const NOW_WINDOW: WindowConfig = { timezone: "Asia/Kolkata", ...ALWAYS_OPEN, send_days: [...ALWAYS_OPEN.send_days] };
const OFFICE: WindowConfig = { timezone: "Asia/Kolkata", window_start: "10:00", window_end: "18:00", send_days: [1, 2, 3, 4, 5] };

/** The same estimate the Review step makes: the mailbox's clamped gap bounds. */
function args(over: Partial<PlanSummaryArgs> & { count: number; pacing?: MailboxPacingInput }): PlanSummaryArgs {
  const window = over.window ?? NOW_WINDOW;
  const { lo, hi } = gapBounds(MAILBOX.min_gap_s, MAILBOX.max_gap_s);
  const est = estimateSchedule({
    count: over.count,
    mailbox: over.pacing ?? ACTIVE,
    window,
    start: over.start ?? NOW,
    gapSeconds: { min: lo, max: hi },
  });
  return {
    email: EMAIL,
    mode: "send",
    window,
    est,
    followups: [],
    start: null,
    now: NOW,
    gapSeconds: sendGapSeconds(MAILBOX),
    ...over,
  };
}

const SUPPRESSION =
  "Just before each email goes out, we skip anyone on the do-not-email list, anyone who unsubscribed or bounced, and anyone another campaign emailed in the meantime.";

describe("planSummary", () => {
  it("the owner's example: 3 people, send now at 2:43 PM IST, a 25-30 s gap", () => {
    const s = planSummary(args({ count: 3 }));
    expect(s.headline).toBe(
      "3 people will get this email from maya.chen@vigorlaunchpad.example, starting today at 2:43 PM, about 1 every 30 seconds.",
    );
    expect(s.lines).toEqual(["Emails go out any time.", SUPPRESSION]);
  });

  it("one person: singular, and no pace to state", () => {
    expect(planSummary(args({ count: 1 })).headline).toBe(
      "1 person will get this email from maya.chen@vigorlaunchpad.example, starting today at 2:43 PM.",
    );
  });

  it("scheduled: starts at the saved time, inside the sending hours", () => {
    const start = new Date("2026-12-16T04:30:00Z"); // Wed 16 Dec, 10:00 AM IST
    const s = planSummary(args({ count: 5, window: OFFICE, start }));
    expect(s.headline).toBe(
      "5 people will get this email from maya.chen@vigorlaunchpad.example, starting tomorrow at 10:00 AM, about 1 every 30 seconds.",
    );
    expect(s.lines[0]).toBe("Emails go out between 10:00 AM and 6:00 PM (IST), Mon to Fri.");
  });

  it("scheduled outside the sending hours: says when the first email really goes (the engine's next window)", () => {
    const start = new Date("2026-12-19T04:30:00Z"); // Sat 19 Dec, 10:00 AM IST: no Saturday sends
    expect(planSummary(args({ count: 5, window: OFFICE, start })).headline).toContain("starting Mon 21 Dec at 10:00 AM");
  });

  it("drafts: saved to Gmail, the rep sends each one", () => {
    const s = planSummary(args({ count: 4, mode: "draft" }));
    expect(s.headline).toBe("4 drafts will be saved to your Gmail, starting today at 2:43 PM. You send each one yourself.");
    expect(s.lines[0]).toBe("Drafts are saved any time.");
  });

  it("spreads over several days when the daily limit is lower than the list (40 a day, 95 people)", () => {
    const s = planSummary(args({ count: 95, pacing: WEEK_2 }));
    expect(s.lines[0]).toBe(
      "Your Gmail can send 40 a day right now, so this takes about 3 days and finishes around Thu 17 Dec.",
    );
  });

  it("a scheduled multi-day send says the limit is the one on the first day", () => {
    const start = new Date("2026-12-16T04:30:00Z");
    const s = planSummary(args({ count: 95, pacing: WEEK_2, window: OFFICE, start }));
    expect(s.lines[0]).toBe(
      "Your Gmail can send 40 a day when this starts, so this takes about 3 days and finishes around Fri 18 Dec.",
    );
  });

  it("follow-ups: how many, on which days, and that they stop on a reply", () => {
    const four = planSummary(args({ count: 3, followups: [1, 3, 7, 9].map((delayDays) => ({ delayDays })) }));
    expect(four.lines).toContain(
      "If someone doesn't reply, they get up to 4 follow-ups: days 1, 3, 7 and 9 after the first email. Follow-ups stop as soon as they reply.",
    );
    const one = planSummary(args({ count: 3, followups: [{ delayDays: 3 }] }));
    expect(one.lines).toContain(
      "If someone doesn't reply, they get up to 1 follow-up: day 3 after the first email. Follow-ups stop as soon as they reply.",
    );
  });

  it("drafts never mention follow-ups (draft mode has none)", () => {
    const s = planSummary(args({ count: 3, mode: "draft", followups: [{ delayDays: 3 }] }));
    expect(s.lines.join(" ")).not.toContain("follow-up");
  });

  it("the send-time suppression re-check is always stated, last", () => {
    for (const a of [args({ count: 3 }), args({ count: 95, pacing: WEEK_2 }), args({ count: 2, mode: "draft" })]) {
      const s = planSummary(a);
      expect(s.lines[s.lines.length - 1]).toBe(SUPPRESSION);
    }
  });

  it("a paused mailbox: no start time, no pace, no days", () => {
    const s = planSummary({ ...args({ count: 3 }), est: null, mailboxPaused: true });
    expect(s.headline).toBe(`3 people will get this email from ${EMAIL} once an admin resumes your Gmail.`);
    expect(s.headline).not.toMatch(/starting|every/);
    expect(s.lines.join(" ")).not.toContain("days");
    const one = planSummary({ ...args({ count: 1 }), est: null, mailboxPaused: true });
    expect(one.headline).toBe(`1 person will get this email from ${EMAIL} once an admin resumes your Gmail.`);
  });

  it("a paused mailbox in drafts mode says the same, with no time", () => {
    const s = planSummary({ ...args({ count: 2, mode: "draft" }), est: null, mailboxPaused: true });
    expect(s.headline).toBe("2 drafts will be saved to your Gmail once an admin resumes it. You send each one yourself.");
  });

  it("no estimate but not paused: the normal headline and a neutral line, never 'paused'", () => {
    const s = planSummary({ ...args({ count: 3 }), est: null, mailboxPaused: false });
    expect(s.headline).toBe(
      `3 people will get this email from ${EMAIL}, starting today at 2:43 PM, about 1 every 30 seconds.`,
    );
    expect(s.lines).toContain("We can't estimate the days for this Gmail right now.");
    expect([s.headline, ...s.lines].join(" ")).not.toContain("paused");
  });
});
