import { describe, expect, it } from "vitest";
import { estimateSchedule } from "@/lib/campaign/eta";

const WEEKDAYS = { timezone: "UTC", window_start: "09:00", window_end: "17:00", send_days: [1, 2, 3, 4, 5] };
const active = { status: "active" as const, max_daily: 100, warmup_started_on: null };
const monday = new Date("2026-12-07T08:00:00Z");

describe("estimateSchedule", () => {
  it("is ceil(n / cap) sending days for a steady cap", () => {
    const e = estimateSchedule({ count: 250, mailbox: active, window: WEEKDAYS, start: monday });
    expect(e).toMatchObject({ startDayCap: 100, days: 3 });
    expect(e?.lastDay).toBe("2026-12-09");
  });

  it.each([
    [1, 1],
    [99, 1],
    [100, 1],
    [101, 2],
    [250, 3],
    [500, 5],
  ])("pins ceil(%i / 100) = %i days for a steady cap of 100", (count, days) => {
    const all = { ...WEEKDAYS, send_days: [1, 2, 3, 4, 5, 6, 7] };
    expect(estimateSchedule({ count, mailbox: active, window: all, start: monday })).toMatchObject({
      startDayCap: 100,
      days: Math.ceil(count / 100),
    });
    expect(Math.ceil(count / 100)).toBe(days);
  });

  it("Send now (00:00-24:00, every day): still limited by the daily cap, starting today", () => {
    const sendNow = {
      timezone: "Asia/Kolkata",
      window_start: "00:00",
      window_end: "24:00",
      send_days: [1, 2, 3, 4, 5, 6, 7],
    };
    const lateSunday = new Date("2026-12-06T18:00:00Z"); // 23:30 Sun in Kolkata
    const e = estimateSchedule({
      count: 250,
      mailbox: active,
      window: sendNow,
      start: lateSunday,
      gapSeconds: { min: 90, max: 300 },
    });
    expect(e).toMatchObject({ startDayCap: 100, perDay: 443, days: 3, lastDay: "2026-12-08" }); // 86400 s / 195 s average gap
    expect(e?.startDay.toISOString().slice(0, 10)).toBe("2026-12-06");
  });

  it("takes the start-day cap from the start day, not from today (I2)", () => {
    // Warm-up began 9 days before "today" (week 2: 40/day). The campaign starts four weeks later,
    // when the ramp is at 100: the cap shown and the day count must both use 100.
    const warming = { status: "warming" as const, max_daily: 100, warmup_started_on: "2026-11-27" };
    const later = new Date("2027-01-04T08:00:00Z");
    const e = estimateSchedule({ count: 250, mailbox: warming, window: WEEKDAYS, start: later });
    expect(e).toMatchObject({ startDayCap: 100, days: 3 });
    expect(e?.startDay.toISOString().slice(0, 10)).toBe("2027-01-04");
  });

  it("limits the start-day cap by what the window fits", () => {
    const hour = { ...WEEKDAYS, window_start: "09:00", window_end: "10:00" };
    const e = estimateSchedule({
      count: 5,
      mailbox: active,
      window: hour,
      start: monday,
      gapSeconds: { min: 90, max: 300 },
    });
    expect(e).toMatchObject({ startDayCap: 18, perDay: 18, days: 1 });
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
    expect(e).toMatchObject({ startDayCap: 20, days: 8 });
  });

  it("limits a short window by the minimum gap", () => {
    const hour = { ...WEEKDAYS, window_start: "09:00", window_end: "10:00" };
    const e = estimateSchedule({
      count: 50,
      mailbox: active,
      window: hour,
      start: monday,
      gapSeconds: { min: 90, max: 300 },
    });
    // 3600 s / 195 s average gap = 18 per day.
    expect(e).toMatchObject({ perDay: 18, days: 3 });
  });

  it("returns null when the mailbox cannot send", () => {
    expect(
      estimateSchedule({ count: 5, mailbox: { ...active, status: "paused" }, window: WEEKDAYS, start: monday }),
    ).toBeNull();
  });

  it("is zero days for zero contacts", () => {
    expect(estimateSchedule({ count: 0, mailbox: active, window: WEEKDAYS, start: monday })).toMatchObject({
      days: 0,
      startDayCap: 100,
      lastDay: null,
    });
  });
});
