import { formatInTimeZone } from "date-fns-tz";
import { APP_TIME_ZONE } from "@/lib/time/ist";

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
