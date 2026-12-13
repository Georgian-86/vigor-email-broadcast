import { formatInTimeZone } from "date-fns-tz";
import { isAlwaysOpen, isWithinWindow, type WindowConfig } from "@/lib/engine/pacing";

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

const hhmm = (t: string) => t.slice(0, 5);

/** "09:00 to 17:00 (New York), Mon to Fri", or "any time" for the Send now window. */
export function windowSummary(c: WindowConfig): string {
  if (isAlwaysOpen(c)) return "any time";
  return `${hhmm(c.window_start)} to ${hhmm(c.window_end)} (${tzLabel(c.timezone)}), ${dayList(c.send_days)}`;
}

/** The campaign detail's Queued sub-label: why queued messages have not gone yet. */
export function queuedNote(c: WindowConfig & { status: string; start_at: Date | null }, now: Date): string {
  if (c.status === "paused") return "Waiting for resume";
  if (c.status === "draft") return "Not scheduled yet";
  if (c.status !== "scheduled" && c.status !== "running") return "Nothing left to send";
  if (c.start_at && c.start_at > now) return "Waiting for the start";
  let open = false;
  try {
    open = isWithinWindow(now, c);
  } catch {
    open = false;
  }
  return open ? "Sending about 25–35 seconds apart" : "Waiting for the window";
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
  // Historical rows only: the 90-day cooldown was replaced by a warning (Task 13).
  if (error === "cooldown") return "Emailed by the team in the last 90 days";
  if (error === "attachment_unavailable") {
    return "Not sent: an attachment is missing or damaged. Duplicate the template and upload the file again";
  }
  if (error === "race_duplicate") return "This contact was emailed by another campaign after this message was queued";
  if (error === "unknown_unacked") return "An earlier email may already have been delivered; add again and confirm to resend";
  if (error.startsWith("suppressed")) return "On the suppression list";
  if (error.startsWith("contact_status:unsubscribed")) return "Unsubscribed";
  if (error.startsWith("contact_status:bounced")) return "Bounced before";
  if (error.startsWith("contact_status:replied")) return "Already replied";
  if (error.startsWith("render_missing")) return `Missing value: ${error.split(":")[1] ?? ""}`;
  if (error.startsWith("gmail_ambiguous")) return "Gmail did not confirm; check Sent before retrying";
  if (error.startsWith("gmail_")) return "Gmail refused the message";
  return error.replace(/_/g, " ");
}

/** Task 13 warning badge: "Contacted 3 days ago by Maya Chen" (`daysAgo` rounded to whole days). */
const RECENT_PREFIX = { sent: "Contacted", drafted: "Drafted in Gmail", unknown: "May have been delivered" } as const;

export function recentLabel(daysAgo: number, by: string, kind: keyof typeof RECENT_PREFIX = "sent"): string {
  const d = Math.round(daysAgo);
  const when = d <= 0 ? "today" : d === 1 ? "1 day ago" : `${d} days ago`;
  return `${RECENT_PREFIX[kind]} ${when} by ${by}`;
}
