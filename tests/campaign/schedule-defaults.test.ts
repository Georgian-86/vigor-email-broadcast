import { describe, expect, it } from "vitest";
import { scheduleZoneDefaults } from "@/lib/campaign/schedule-defaults";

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
