import { describe, expect, it } from "vitest";
import { estimateSchedule } from "@/lib/campaign/eta";

const WEEKDAYS = { timezone: "UTC", window_start: "09:00", window_end: "17:00", send_days: [1, 2, 3, 4, 5] };
const active = { status: "active" as const, max_daily: 100, warmup_started_on: null };
const monday = new Date("2026-12-07T08:00:00Z");

describe("estimateSchedule", () => {
  it("is ceil(n / cap) sending days for a steady cap", () => {
    const e = estimateSchedule({ count: 250, mailbox: active, window: WEEKDAYS, start: monday });
    expect(e).toMatchObject({ todayCap: 100, days: 3 });
    expect(e?.lastDay).toBe("2026-12-09");
  });

  it("skips days outside send_days", () => {
    const friday = new Date("2026-12-11T08:00:00Z");
    const e = estimateSchedule({ count: 150, mailbox: active, window: WEEKDAYS, start: friday });
    expect(e).toMatchObject({ days: 2, lastDay: "2026-12-14" }); // Fri, then Mon
  });

  it("follows the warm-up ramp", () => {
    const warming = { status: "warming" as const, max_daily: 100, warmup_started_on: "2026-12-07" };
    const all = { ...WEEKDAYS, send_days: [1, 2, 3, 4, 5, 6, 7] };
    // Week 1 is 20/day: 140 in 7 days, then 40/day.
    const e = estimateSchedule({ count: 180, mailbox: warming, window: all, start: monday });
    expect(e).toMatchObject({ todayCap: 20, days: 8 });
  });

  it("limits a short window by the minimum gap", () => {
    const hour = { ...WEEKDAYS, window_start: "09:00", window_end: "10:00" };
    const e = estimateSchedule({ count: 50, mailbox: active, window: hour, start: monday, gapSeconds: { min: 90, max: 300 } });
    // 3600 s / 195 s average gap = 18 per day.
    expect(e).toMatchObject({ perDay: 18, days: 3 });
  });

  it("returns null when the mailbox cannot send", () => {
    expect(
      estimateSchedule({ count: 5, mailbox: { ...active, status: "paused" }, window: WEEKDAYS, start: monday }),
    ).toBeNull();
  });

  it("is zero days for zero contacts", () => {
    expect(estimateSchedule({ count: 0, mailbox: active, window: WEEKDAYS, start: monday })).toMatchObject({ days: 0 });
  });
});
