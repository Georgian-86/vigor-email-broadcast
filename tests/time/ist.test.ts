import { describe, expect, it } from "vitest";
import { APP_TIME_ZONE, formatDateIST, formatDateTimeIST, formatTimeIST } from "@/lib/time/ist";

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

describe("IST sentences", () => {
  // 09:13Z = 14:43 IST on Tue 15 Dec 2026.
  const now = new Date("2026-12-15T09:13:00Z");
  it("says today, tomorrow, a weekday date, and the year only when it differs", async () => {
    const { formatDayIST, formatWhenIST } = await import("@/lib/time/ist");
    expect(formatWhenIST(now, now)).toBe("today at 2:43 PM");
    expect(formatWhenIST(new Date("2026-12-16T04:30:00Z"), now)).toBe("tomorrow at 10:00 AM");
    expect(formatWhenIST(new Date("2026-12-18T04:30:00Z"), now)).toBe("Fri 18 Dec at 10:00 AM");
    expect(formatDayIST(new Date("2027-01-06T04:30:00Z"), now)).toBe("Wed 6 Jan 2027");
  });
  it("reads the day in IST, not UTC: 18:29Z is still today, 18:30Z is tomorrow", async () => {
    const { formatDayIST } = await import("@/lib/time/ist");
    expect(formatDayIST(new Date("2026-12-15T18:29:00Z"), now)).toBe("today");
    expect(formatDayIST(new Date("2026-12-15T18:30:00Z"), now)).toBe("tomorrow");
  });
});
