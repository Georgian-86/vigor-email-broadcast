import { toZonedTime } from "date-fns-tz";
import { dailyCap, nextWindowStart, type MailboxPacingInput, type WindowConfig } from "@/lib/engine/pacing";

export type ScheduleEstimate = {
  /**
   * Sends on the first sending day: dailyCap for that day (warm-up ramp applied), limited by what
   * the window fits. The Review step shows this and the day count from the same walk (I2).
   */
  startDayCap: number;
  /** The first sending day (UTC midnight of its local date), for labelling the cap. */
  startDay: Date;
  /** Sends per day that the window allows at the mailbox's average gap. */
  perDay: number;
  /** Sending days needed: ceil(count / cap) for a steady cap. */
  days: number;
  /** Local date (YYYY-MM-DD, campaign timezone) of the last sending day; null when count is 0. */
  lastDay: string | null;
};

const MS_PER_DAY = 86_400_000;
const MAX_DAYS = 366;
const pad = (n: number) => String(n).padStart(2, "0");

function seconds(t: string): number {
  const [h, m, s] = t.split(":").map(Number);
  return h * 3600 + m * 60 + (s || 0);
}

/**
 * An "about" figure for the Review step. Walks local calendar days from the first window,
 * counting only send_days, and on each takes min(dailyCap for that day, what the window fits at
 * the average gap). It ignores the domain cap and other campaigns on the same mailbox.
 * Returns null when the mailbox cannot send at all (paused or zero cap).
 */
export function estimateSchedule(args: {
  count: number;
  mailbox: MailboxPacingInput;
  window: WindowConfig;
  start: Date;
  gapSeconds?: { min: number; max: number };
}): ScheduleEstimate | null {
  const { count, mailbox, window } = args;
  const first = nextWindowStart(args.start, window);
  if (dailyCap(mailbox, first) <= 0) return null;

  const gap = args.gapSeconds ? (args.gapSeconds.min + args.gapSeconds.max) / 2 : 0;
  const windowSecs = seconds(window.window_end) - seconds(window.window_start);
  const perDay = gap > 0 ? Math.max(1, Math.floor(windowSecs / gap)) : Number.POSITIVE_INFINITY;

  const z = toZonedTime(first, window.timezone);
  const baseDay = Math.floor(Date.UTC(z.getFullYear(), z.getMonth(), z.getDate()) / MS_PER_DAY);
  let remaining = count;
  let days = 0;
  let lastDay: string | null = null;
  let startDay: Date | null = null;
  let startDayCap = 0;
  // Walk until the first sending day is known even when count is 0, so the cap is always shown.
  for (let offset = 0; (remaining > 0 || !startDay) && offset < MAX_DAYS; offset++) {
    const day = new Date((baseDay + offset) * MS_PER_DAY);
    const iso = day.getUTCDay() === 0 ? 7 : day.getUTCDay();
    if (!window.send_days.includes(iso)) continue;
    const cap = Math.min(dailyCap(mailbox, day), perDay);
    if (cap <= 0) continue;
    if (!startDay) {
      startDay = day;
      startDayCap = cap;
    }
    if (remaining <= 0) break;
    remaining -= cap;
    days++;
    lastDay = `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}`;
  }
  if (!startDay) return null;
  return { startDayCap, startDay, perDay: Number.isFinite(perDay) ? perDay : startDayCap, days, lastDay };
}
