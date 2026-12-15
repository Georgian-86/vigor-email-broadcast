import { describe, expect, it } from "vitest";
import {
  APP_TIME_ZONE,
  formatAgoIST,
  formatDateIST,
  formatDateTimeIST,
  formatDayIST,
  formatTimeIST,
  formatWhenIST,
} from "@/lib/time/ist";

describe("IST helpers", () => {
  it("uses Asia/Kolkata", () => {
    expect(APP_TIME_ZONE).toBe("Asia/Kolkata");
  });
  it("shifts 16:17Z to 21:47 IST", () => {
    const d = new Date("2026-12-13T16:17:00Z");
    expect(formatDateTimeIST(d)).toBe("Sun 13 Dec 2026, 21:47 IST");
    expect(formatTimeIST(d)).toBe("21:47 IST");
    expect(formatDateIST(d)).toBe("13 Dec 2026");
  });
  it("rolls the date over: 19:00Z is 00:30 IST the next day", () => {
    const d = new Date("2026-12-13T19:00:00Z");
    expect(formatDateTimeIST(d)).toBe("Mon 14 Dec 2026, 00:30 IST");
    expect(formatDateIST(d)).toBe("14 Dec 2026");
  });
  it("has no daylight saving: the offset is +05:30 in summer and winter", () => {
    expect(formatDateTimeIST(new Date("2026-07-01T00:00:00Z"))).toBe("Wed 1 Jul 2026, 05:30 IST");
    expect(formatDateTimeIST(new Date("2026-01-01T00:00:00Z"))).toBe("Thu 1 Jan 2026, 05:30 IST");
  });
  it("accepts ISO strings", () => {
    expect(formatDateIST("2026-12-13T22:00:00Z")).toBe("14 Dec 2026");
  });
});

describe("formatWhenIST / formatDayIST: plain sentences in IST", () => {
  // Tue 15 Dec 2026, 14:00 IST.
  const now = new Date("2026-12-15T08:30:00Z");

  it("says today, 12-hour", () => {
    expect(formatWhenIST(new Date("2026-12-15T09:13:00Z"), now)).toBe("today at 2:43 PM");
    expect(formatDayIST(new Date("2026-12-15T09:13:00Z"), now)).toBe("today");
  });
  it("says tomorrow", () => {
    expect(formatWhenIST("2026-12-16T04:30:00Z", now)).toBe("tomorrow at 10:00 AM");
    expect(formatDayIST("2026-12-16T04:30:00Z", now)).toBe("tomorrow");
  });
  it("names the day in the same year", () => {
    expect(formatWhenIST(new Date("2026-12-17T04:30:00Z"), now)).toBe("Thu 17 Dec at 10:00 AM");
    expect(formatDayIST(new Date("2026-12-17T04:30:00Z"), now)).toBe("Thu 17 Dec");
    expect(formatWhenIST(new Date("2026-12-14T04:30:00Z"), now)).toBe("Mon 14 Dec at 10:00 AM");
  });
  it("adds the year only when it differs", () => {
    expect(formatWhenIST(new Date("2027-12-16T04:30:00Z"), now)).toBe("Thu 16 Dec 2027 at 10:00 AM");
    expect(formatDayIST(new Date("2027-12-16T04:30:00Z"), now)).toBe("Thu 16 Dec 2027");
  });
  it("says midnight and noon as 12", () => {
    expect(formatWhenIST(new Date("2026-12-15T18:30:00Z"), now)).toBe("tomorrow at 12:00 AM");
    expect(formatWhenIST(new Date("2026-12-15T06:30:00Z"), now)).toBe("today at 12:00 PM");
  });
  it("uses the IST calendar day, not the UTC one, at the 23:59 IST boundary", () => {
    // 23:59 IST on 15 Dec is 18:29Z on 15 Dec; 00:00 IST on 16 Dec is 18:30Z on 15 Dec (same UTC day).
    expect(formatWhenIST(new Date("2026-12-15T18:29:00Z"), now)).toBe("today at 11:59 PM");
    expect(formatWhenIST(new Date("2026-12-15T18:30:00Z"), now)).toBe("tomorrow at 12:00 AM");
    // Now at 23:59 IST: a time one minute later is already tomorrow.
    const late = new Date("2026-12-15T18:29:00Z");
    expect(formatDayIST(new Date("2026-12-15T18:30:00Z"), late)).toBe("tomorrow");
    // Now at 00:10 IST on 16 Dec (still 15 Dec in UTC): 15 Dec 20:00 IST is no longer today.
    const afterMidnight = new Date("2026-12-15T18:40:00Z");
    expect(formatDayIST(new Date("2026-12-15T14:30:00Z"), afterMidnight)).toBe("Tue 15 Dec");
    expect(formatDayIST(new Date("2026-12-16T04:30:00Z"), afterMidnight)).toBe("today");
  });
  it("rolls tomorrow across the year end", () => {
    const nye = new Date("2026-12-31T10:00:00Z");
    expect(formatWhenIST(new Date("2027-01-01T04:30:00Z"), nye)).toBe("tomorrow at 10:00 AM");
    expect(formatWhenIST(new Date("2027-01-02T04:30:00Z"), nye)).toBe("Sat 2 Jan 2027 at 10:00 AM");
  });
});

describe("formatAgoIST (simple UI Task 6: contacts 'Last emailed')", () => {
  // 15 Dec 2026, 14:30 IST.
  const now = new Date("2026-12-15T09:00:00Z");
  it("counts IST calendar days", () => {
    expect(formatAgoIST(new Date("2026-12-15T00:00:00Z"), now)).toBe("today");
    // 23:59 IST on 14 Dec is yesterday, though under 24 hours ago.
    expect(formatAgoIST(new Date("2026-12-14T18:29:00Z"), now)).toBe("yesterday");
    // 00:10 IST on 15 Dec is today, though it is 14 Dec in UTC.
    expect(formatAgoIST(new Date("2026-12-14T18:40:00Z"), now)).toBe("today");
    expect(formatAgoIST(new Date("2026-12-13T09:00:00Z"), now)).toBe("2 days ago");
    expect(formatAgoIST(new Date("2026-11-15T09:00:00Z"), now)).toBe("30 days ago");
  });
  it("gives the date past 30 days, with the year only when it differs", () => {
    expect(formatAgoIST(new Date("2026-11-14T09:00:00Z"), now)).toBe("14 Nov");
    expect(formatAgoIST(new Date("2025-12-20T09:00:00Z"), now)).toBe("20 Dec 2025");
  });
  it("treats a future time as today", () => {
    expect(formatAgoIST(new Date("2026-12-16T09:00:00Z"), now)).toBe("today");
  });
});
