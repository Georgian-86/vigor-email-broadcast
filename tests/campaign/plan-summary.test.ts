import { describe, expect, it } from "vitest";
import { estimateSchedule } from "@/lib/campaign/eta";
import { typicalGapSeconds } from "@/lib/campaign/format";
import { planSummary } from "@/lib/campaign/plan-summary";
import { ALWAYS_OPEN } from "@/lib/engine/pacing";

// Tue 15 Dec 2026, 14:43 IST.
const now = new Date("2026-12-15T09:13:00Z");
const sendNow = { timezone: "Asia/Kolkata", ...ALWAYS_OPEN, send_days: [...ALWAYS_OPEN.send_days] };
const office = { timezone: "Asia/Kolkata", window_start: "10:00", window_end: "18:00", send_days: [1, 2, 3, 4, 5] };
const gap = typicalGapSeconds({ min_gap_s: 25, max_gap_s: 30 });
const args = {
  count: 3,
  email: "maya.chen@vigorlaunchpad.example",
  mode: "send" as const,
  window: sendNow,
  start: null,
  estimate: null,
  followupDays: [],
  gapSeconds: gap,
  now,
};

describe("planSummary", () => {
  it("says what happens when sending starts now", () => {
    expect(gap).toBe(30);
    expect(planSummary(args).headline).toBe(
      "3 people will get this email from maya.chen@vigorlaunchpad.example, starting right away, about 1 every 30 seconds.",
    );
  });
  it("names the start for a later day and the sending hours", () => {
    const p = planSummary({ ...args, window: office, start: new Date("2026-12-16T04:30:00Z") });
    expect(p.headline).toContain("starting tomorrow at 10:00 AM");
    expect(p.lines).toContain("Emails go out between 10:00 AM and 6:00 PM, Monday to Friday.");
  });
  it("spells out a multi-day send from the estimate", () => {
    const mailbox = { status: "warming" as const, max_daily: 100, warmup_started_on: "2026-12-08" };
    const estimate = estimateSchedule({ count: 95, mailbox, window: sendNow, start: now, gapSeconds: { min: 25, max: 30 } });
    const p = planSummary({ ...args, count: 95, estimate });
    expect(estimate?.days).toBe(3);
    expect(p.lines[0]).toMatch(/^Your Gmail can send 40 a day right now, so this takes about 3 days and finishes around /);
  });
  it("drafts and follow-ups", () => {
    expect(planSummary({ ...args, mode: "draft" }).headline).toBe(
      "3 drafts will be saved to your Gmail, starting right away. You send each one yourself.",
    );
    expect(planSummary({ ...args, followupDays: [3, 7] }).lines).toContain(
      "If someone doesn't reply, they get up to 2 follow-ups (day 3 and day 7). Follow-ups stop as soon as they reply.",
    );
  });
  it("always restates the check before each email", () => {
    expect(planSummary(args).lines.at(-1)).toMatch(/^Just before each email goes out, Vigor checks again/);
  });
});
