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

const ymd = (d: Date) => formatInTimeZone(d, APP_TIME_ZONE, "yyyy-MM-dd");

/** The IST calendar date one day after `now`'s (IST has no DST, so +24 h is always the next day). */
const tomorrowYmd = (now: Date) => ymd(new Date(now.getTime() + 86_400_000));

/**
 * The day of `d` in IST relative to `now`: "today", "tomorrow", "Wed 16 Dec", or
 * "Wed 16 Dec 2027" when the year is not the current IST year.
 */
export function formatDayIST(d: Date | string, now: Date): string {
  const at = asDate(d);
  const day = ymd(at);
  if (day === ymd(now)) return "today";
  if (day === tomorrowYmd(now)) return "tomorrow";
  const sameYear = day.slice(0, 4) === ymd(now).slice(0, 4);
  return formatInTimeZone(at, APP_TIME_ZONE, sameYear ? "EEE d MMM" : "EEE d MMM yyyy");
}

/** A time for sentences, in IST and 12-hour: "today at 2:43 PM", "tomorrow at 10:00 AM", "Wed 16 Dec at 10:00 AM". */
export function formatWhenIST(d: Date | string, now: Date): string {
  const at = asDate(d);
  return `${formatDayIST(at, now)} at ${formatInTimeZone(at, APP_TIME_ZONE, "h:mm a")}`;
}

/**
 * How long ago `d` was, in IST calendar days: "today", "yesterday", "3 days ago", or past 30 days
 * the date ("14 Nov", "20 Dec 2025" when not the current IST year). A future time reads "today".
 */
export function formatAgoIST(d: Date | string, now: Date): string {
  const at = asDate(d);
  // IST has no DST, so whole IST dates differ by whole multiples of 24 h.
  const days = Math.round((Date.parse(ymd(now)) - Date.parse(ymd(at))) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 30) return `${days} days ago`;
  const sameYear = ymd(at).slice(0, 4) === ymd(now).slice(0, 4);
  return formatInTimeZone(at, APP_TIME_ZONE, sameYear ? "d MMM" : "d MMM yyyy");
}
