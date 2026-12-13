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
