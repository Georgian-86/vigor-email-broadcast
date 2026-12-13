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
