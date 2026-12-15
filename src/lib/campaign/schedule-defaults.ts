import { formatInTimeZone } from "date-fns-tz";
import { APP_TIME_ZONE } from "@/lib/time/ist";
import { ALWAYS_OPEN, isAlwaysOpen, type WindowConfig } from "@/lib/engine/pacing";
import type { ScheduleInput } from "./draft";

/** Date/time/zone the Schedule step opens with. A fresh draft (still on the DB's UTC default) opens in IST, with the date read in IST too. */
export function scheduleZoneDefaults(
  camp: { timezone: string; start_at: Date | null },
  sendNow: boolean,
  now: Date,
  freshStartTime: string,
): { timezone: string; startDate: string; startTime: string } {
  const fresh = camp.start_at === null;
  const timezone = fresh && !sendNow && camp.timezone === "UTC" ? APP_TIME_ZONE : camp.timezone;
  const start = camp.start_at ?? now;
  return {
    timezone,
    startDate: formatInTimeZone(start, timezone, "yyyy-MM-dd"),
    startTime: fresh ? freshStartTime : formatInTimeZone(start, timezone, "HH:mm"),
  };
}

/** What "Pick a day and time" starts from when the saved window is Start now's. */
export const LATER_DEFAULTS = { windowStart: "09:00", windowEnd: "17:00", sendDays: [1, 2, 3, 4, 5] };

/**
 * The Review step's "When" (plan 2026-12-15 simple UI, Task 4). "Start now" is the default: a
 * fresh draft (nothing saved yet: no start time and not the always-open window) opens on it, with
 * `saved: false`, so the start button saves it before scheduling, exactly as the old Schedule
 * step's Continue did. A saved choice opens as saved.
 */
export function reviewSchedule(
  camp: WindowConfig & { start_at: Date | null },
  now: Date,
): { input: ScheduleInput; saved: boolean; window: WindowConfig } {
  const sendNow = isAlwaysOpen(camp);
  const fresh = camp.start_at === null && !sendNow;
  // The always-open window is not a sensible starting point for "Pick a day and time".
  const later = sendNow
    ? LATER_DEFAULTS
    : { windowStart: hhmm(camp.window_start), windowEnd: hhmm(camp.window_end), sendDays: [...camp.send_days] };
  const input: ScheduleInput = {
    when: fresh || sendNow ? "now" : "later",
    ...scheduleZoneDefaults(camp, sendNow, now, later.windowStart),
    ...later,
  };
  const window: WindowConfig = fresh
    ? { timezone: input.timezone, ...ALWAYS_OPEN, send_days: [...ALWAYS_OPEN.send_days] }
    : { timezone: camp.timezone, window_start: camp.window_start, window_end: camp.window_end, send_days: camp.send_days };
  return { input, saved: !fresh, window };
}

const hhmm = (t: string) => t.slice(0, 5);
