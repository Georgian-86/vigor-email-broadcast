import { formatInTimeZone } from "date-fns-tz";

/** Every time the UI shows is in India Standard Time (UTC+05:30, no daylight saving), whatever the server or browser zone. */
export const APP_TIME_ZONE = "Asia/Kolkata";

const asDate = (d: Date | string) => (d instanceof Date ? d : new Date(d));

/** "Sun 13 Dec 2026, 21:47 IST" */
export function formatDateTimeIST(d: Date | string): string {
  return `${formatInTimeZone(asDate(d), APP_TIME_ZONE, "EEE d MMM yyyy, HH:mm")} IST`;
}

/** "13 Dec 2026" */
export function formatDateIST(d: Date | string): string {
  return formatInTimeZone(asDate(d), APP_TIME_ZONE, "d MMM yyyy");
}

/** "21:47 IST" */
export function formatTimeIST(d: Date | string): string {
  return `${formatInTimeZone(asDate(d), APP_TIME_ZONE, "HH:mm")} IST`;
}

const dayKey = (d: Date) => formatInTimeZone(d, APP_TIME_ZONE, "yyyy-MM-dd");

/** "today", "tomorrow", "Wed 16 Dec", or "Wed 16 Dec 2027" when the year differs from `now`'s (IST). */
export function formatDayIST(d: Date | string, now: Date): string {
  const at = asDate(d);
  const key = dayKey(at);
  if (key === dayKey(now)) return "today";
  if (key === dayKey(new Date(now.getTime() + 86_400_000))) return "tomorrow";
  const sameYear = key.slice(0, 4) === dayKey(now).slice(0, 4);
  return formatInTimeZone(at, APP_TIME_ZONE, sameYear ? "EEE d MMM" : "EEE d MMM yyyy");
}

/** "today at 2:43 PM", "tomorrow at 10:00 AM", "Wed 16 Dec at 10:00 AM" (IST, 12-hour). */
export function formatWhenIST(d: Date | string, now: Date): string {
  return `${formatDayIST(d, now)} at ${formatInTimeZone(asDate(d), APP_TIME_ZONE, "h:mm a")}`;
}
