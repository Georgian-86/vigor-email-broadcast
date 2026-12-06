import { formatInTimeZone } from "date-fns-tz";

/** Common sending timezones for the Schedule step; the campaign's own zone is always added. */
export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "America/Toronto",
  "America/Vancouver",
  "America/Mexico_City",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Dublin",
  "Europe/Lisbon",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Amsterdam",
  "Europe/Madrid",
  "Europe/Stockholm",
  "Europe/Athens",
  "Africa/Johannesburg",
  "Africa/Lagos",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Hong_Kong",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
  "UTC",
] as const;

/** "America/New_York" → "New York"; "UTC" stays. */
export function tzLabel(tz: string): string {
  const city = tz.split("/").pop() ?? tz;
  return city.replace(/_/g, " ");
}

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DAY_NAMES = DAY;

/** [1,2,3,4,5] → "Mon to Fri"; [1,3,5] → "Mon, Wed, Fri"; all → "every day". */
export function dayList(days: number[]): string {
  const d = [...new Set(days)].filter((x) => x >= 1 && x <= 7).sort((a, b) => a - b);
  if (d.length === 7) return "every day";
  if (d.length === 0) return "no days";
  const contiguous = d.length > 2 && d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  if (contiguous) return `${DAY[d[0] - 1]} to ${DAY[d[d.length - 1] - 1]}`;
  return d.map((x) => DAY[x - 1]).join(", ");
}

/** "Mon 7 Dec 2026, 09:30" in the campaign's timezone. */
export function formatWhen(date: Date, tz: string): string {
  return formatInTimeZone(date, tz, "EEE d MMM yyyy, HH:mm");
}

/** "2026-12-09" → "Wed 9 Dec". */
export function formatLocalDay(isoDay: string): string {
  return formatInTimeZone(new Date(`${isoDay}T12:00:00Z`), "UTC", "EEE d MMM");
}

export const MODE_LABEL = { draft: "Gmail drafts", send: "Send automatically" } as const;

/** Human text for the engine's message.error codes, for the campaign detail table. */
export function messageNote(error: string | null): string {
  if (!error) return "";
  if (error === "campaign_cancelled") return "Campaign cancelled";
  if (error === "cooldown") return "Emailed by the team in the last 90 days";
  if (error.startsWith("suppressed")) return "On the suppression list";
  if (error.startsWith("contact_status:unsubscribed")) return "Unsubscribed";
  if (error.startsWith("contact_status:bounced")) return "Bounced before";
  if (error.startsWith("contact_status:replied")) return "Already replied";
  if (error.startsWith("render_missing")) return `Missing value: ${error.split(":")[1] ?? ""}`;
  if (error.startsWith("gmail_ambiguous")) return "Gmail did not confirm; check Sent before retrying";
  if (error.startsWith("gmail_")) return "Gmail refused the message";
  return error.replace(/_/g, " ");
}
