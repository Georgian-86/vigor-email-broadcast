import { formatInTimeZone } from "date-fns-tz";
import { gapBounds, isAlwaysOpen, isWithinWindow, type WindowConfig } from "@/lib/engine/pacing";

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

/** "America/New_York" → "New York"; "Asia/Kolkata" → "IST"; "UTC" stays. */
export function tzLabel(tz: string): string {
  if (tz === "Asia/Kolkata") return "IST";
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

/** "2026-12-09" → "Wed 9 Dec". */
export function formatLocalDay(isoDay: string): string {
  return formatInTimeZone(new Date(`${isoDay}T12:00:00Z`), "UTC", "EEE d MMM");
}

export const MODE_LABEL = { draft: "Gmail drafts", send: "Send automatically" } as const;

/**
 * Why a follow-up chain stopped, for the engine's cancel/fail codes (Tasks 17-19), lower case so
 * it reads after "Stopped: ". Reply-check outcomes (`replied`, `bounced`) are written as the code.
 */
export function followupStopReason(error: string | null): string | null {
  if (!error) return null;
  if (error === "replied" || error.startsWith("contact_status:replied")) return "replied";
  if (error === "bounced" || error.startsWith("contact_status:bounced")) return "bounced";
  if (error.startsWith("suppressed") || error.startsWith("contact_status:unsubscribed")) {
    return "unsubscribed or suppressed";
  }
  if (error === "thread_missing") return "the thread was deleted in Gmail";
  if (error === "step_removed") return "follow-up removed";
  if (error === "thread_mailbox_changed") return "the first email went from another mailbox";
  if (error === "followup_attachments") return "the follow-up template has files";
  if (error === "followup_draft_mode") return "the campaign makes Gmail drafts";
  // Task 22: Gmail no longer shows an earlier email's real Message-ID (e.g. deleted from Sent).
  if (error === "followup_message_id_unverified") return "an earlier email is missing from the Gmail thread";
  if (error === "race_newer_touch") return "emailed again by another campaign or round";
  if (error === "predecessor_status:unknown") return "an earlier email was not confirmed";
  if (error.startsWith("predecessor_")) return "an earlier email was not sent";
  if (error === "campaign_cancelled" || error === "campaign_status:cancelled") return "campaign cancelled";
  if (error.startsWith("campaign_status:")) return `campaign ${error.slice("campaign_status:".length)}`;
  if (error.startsWith("campaign_contact_status:")) {
    const st = error.slice("campaign_contact_status:".length);
    if (st === "replied") return "contact replied";
    if (st === "bounced") return "bounced";
    if (st === "unsubscribed") return "unsubscribed or suppressed";
    return `contact ${st === "skipped" ? "skipped" : "no longer active"}`;
  }
  return null;
}

const FOLLOWUP_NOTES: Record<string, string> = {
  replied: "Contact replied",
  bounced: "Bounced",
};

/** Human text for the engine's message.error codes, for the campaign detail table. */
export function messageNote(error: string | null): string {
  if (!error) return "";
  if (error === "campaign_cancelled") return "Campaign cancelled";
  if (FOLLOWUP_NOTES[error]) return FOLLOWUP_NOTES[error];
  // Suppression and contact-status codes keep their own wording below.
  const stop = /^(contact_status:|suppressed)/.test(error) ? null : followupStopReason(error);
  if (stop) return stop[0].toUpperCase() + stop.slice(1);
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

const DAY_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "14:30" → "2:30 PM"; "24:00" → "midnight". */
export function clock12(t: string): string {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  if (h === 24 || (h === 0 && m === 0)) return "midnight";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** [1..5] → "Monday to Friday"; [1,3,5] → "Monday, Wednesday and Friday"; all → "every day". */
export function dayListLong(days: number[]): string {
  const d = [...new Set(days)].filter((x) => x >= 1 && x <= 7).sort((a, b) => a - b);
  if (d.length === 7) return "every day";
  if (d.length === 0) return "on no days";
  const contiguous = d.length > 2 && d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  if (contiguous) return `${DAY_LONG[d[0] - 1]} to ${DAY_LONG[d[d.length - 1] - 1]}`;
  const names = d.map((x) => DAY_LONG[x - 1]);
  return names.length === 1 ? `on ${names[0]}` : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The sending hours as a phrase: "any time" for Send now, else
 * "between 10:00 AM and 6:00 PM, Monday to Friday" (plus "(New York time)" outside IST).
 */
export function sendingHours(c: WindowConfig): string {
  if (isAlwaysOpen(c)) return "any time";
  const zone = c.timezone === "Asia/Kolkata" ? "" : ` (${tzLabel(c.timezone)} time)`;
  return `between ${clock12(c.window_start)} and ${clock12(c.window_end)}, ${dayListLong(c.send_days)}${zone}`;
}

/** Tick latency the engine adds on top of the drawn gap (owner decision 2026-12-12: ≈ 25–35 s). */
export const TICK_LATENCY_S = 5;

/** "about 1 every {n} seconds": the middle of the mailbox's real spacing, gap plus tick latency. */
export function typicalGapSeconds(m: { min_gap_s: number; max_gap_s: number }): number {
  const { lo, hi } = gapBounds(m.min_gap_s, m.max_gap_s);
  return Math.round((lo + hi + TICK_LATENCY_S) / 2);
}
