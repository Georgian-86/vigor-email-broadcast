import { describe, expect, it } from "vitest";
import { reviewSchedule, scheduleZoneDefaults } from "@/lib/campaign/schedule-defaults";

describe("scheduleZoneDefaults", () => {
  it("fresh UTC draft opens in IST with the IST date (19:00Z is already tomorrow in India)", () => {
    const r = scheduleZoneDefaults({ timezone: "UTC", start_at: null }, false, new Date("2026-12-13T19:00:00Z"), "09:00");
    expect(r).toEqual({ timezone: "Asia/Kolkata", startDate: "2026-12-14", startTime: "09:00" });
  });
  it("send-now or saved drafts keep their own zone", () => {
    const now = new Date("2026-12-13T19:00:00Z");
    expect(scheduleZoneDefaults({ timezone: "UTC", start_at: null }, true, now, "09:00").timezone).toBe("UTC");
    const r = scheduleZoneDefaults({ timezone: "America/New_York", start_at: new Date("2027-02-01T15:00:00Z") }, false, now, "09:00");
    expect(r).toEqual({ timezone: "America/New_York", startDate: "2027-02-01", startTime: "10:00" });
  });
});

describe("reviewSchedule (Review & start's When)", () => {
  const now = new Date("2026-12-15T09:13:00Z");
  const FRESH = { timezone: "UTC", window_start: "09:00:00", window_end: "17:00:00", send_days: [1, 2, 3, 4, 5], start_at: null };

  it("Start now is the default: a fresh draft opens on it, in IST, not yet saved", () => {
    const r = reviewSchedule(FRESH, now);
    expect(r.saved).toBe(false);
    expect(r.input).toMatchObject({ when: "now", timezone: "Asia/Kolkata" });
    // What Start now sends with: the always-open window, so the plan reads "any time".
    expect(r.window).toEqual({ timezone: "Asia/Kolkata", window_start: "00:00", window_end: "24:00", send_days: [1, 2, 3, 4, 5, 6, 7] });
  });

  it("a saved Start now stays chosen and saved; Pick a day and time then starts from office hours", () => {
    const r = reviewSchedule({ ...FRESH, timezone: "Asia/Kolkata", window_start: "00:00:00", window_end: "24:00:00", send_days: [1, 2, 3, 4, 5, 6, 7] }, now);
    expect(r.saved).toBe(true);
    expect(r.input).toMatchObject({ when: "now", windowStart: "09:00", windowEnd: "17:00", sendDays: [1, 2, 3, 4, 5] });
  });

  it("a saved later start keeps its own day, time, hours and zone", () => {
    const r = reviewSchedule(
      { timezone: "America/New_York", window_start: "09:30:00", window_end: "16:30:00", send_days: [1, 2, 3, 4], start_at: new Date("2027-02-01T15:00:00Z") },
      now,
    );
    expect(r.saved).toBe(true);
    expect(r.input).toEqual({
      when: "later",
      timezone: "America/New_York",
      startDate: "2027-02-01",
      startTime: "10:00",
      windowStart: "09:30",
      windowEnd: "16:30",
      sendDays: [1, 2, 3, 4],
    });
    expect(r.window.window_start).toBe("09:30:00");
  });
});
