import type { CampaignMode } from "@/lib/db/types";
import { nextWindowStart, type WindowConfig } from "@/lib/engine/pacing";
import { sendingHoursPhrase } from "@/lib/copy/plain";
import { formatDayIST, formatWhenIST } from "@/lib/time/ist";
import type { ScheduleEstimate } from "./eta";

/**
 * The Review step's plan in plain sentences (plan 2026-12-15 simple UI, Task 4). Pure: the start
 * is the engine's own next window, the pace is the mailbox's gap (`sendGapSeconds`), and the days
 * and daily limit are `estimateSchedule`'s, so the words cannot promise more than the engine does.
 */
export type PlanSummaryArgs = {
  count: number;
  /** The sending mailbox. */
  email: string;
  mode: CampaignMode;
  window: WindowConfig;
  /** estimateSchedule(...) for the same count, mailbox, window and start; null when the mailbox cannot send. */
  est: ScheduleEstimate | null;
  /** Follow-up steps (send mode only); their delays in days from the first email. */
  followups: readonly { delayDays: number }[];
  /** The saved start; null means "start now". */
  start: Date | null;
  now: Date;
  /** "About 1 every N seconds": sendGapSeconds(mailbox). */
  gapSeconds: number;
  /** The mailbox is paused by an admin: nothing goes out, so no start time, pace or days are promised. */
  mailboxPaused?: boolean;
};

export type PlanSummary = { headline: string; lines: string[] };

/** What the engine re-checks right before each send (suppression, contact status, the race guard). */
export const SEND_TIME_CHECK =
  "Just before each email goes out, we skip anyone on the do-not-email list, anyone who unsubscribed or bounced, and anyone another campaign emailed in the meantime.";

const joinAnd = (parts: string[]) =>
  parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;

/** When the first email can go: the engine's next window from the start (or now). */
export function firstSendAt(start: Date | null, now: Date, window: WindowConfig): Date {
  const from = start && start > now ? start : now;
  try {
    return nextWindowStart(from, window);
  } catch {
    return from;
  }
}

export function planSummary(a: PlanSummaryArgs): PlanSummary {
  const first = firstSendAt(a.start, a.now, a.window);
  const when = formatWhenIST(first, a.now);
  const drafts = a.mode === "draft";

  const n = a.count;
  const headline = a.mailboxPaused
    ? drafts
      ? `${n} ${n === 1 ? "draft" : "drafts"} will be saved to your Gmail once an admin resumes it. You send each one yourself.`
      : `${n} ${n === 1 ? "person" : "people"} will get this email from ${a.email} once an admin resumes your Gmail.`
    : drafts
      ? `${a.count} ${a.count === 1 ? "draft" : "drafts"} will be saved to your Gmail, starting ${when}. You send each one yourself.`
      : `${a.count} ${a.count === 1 ? "person" : "people"} will get this email from ${a.email}, starting ${when}${
          a.count > 1 ? `, about 1 every ${a.gapSeconds} seconds` : ""
        }.`;

  const lines: string[] = [];
  // Paused: the headline already says nothing goes out until an admin resumes the Gmail.
  if (!a.mailboxPaused && !a.est) {
    lines.push("We can't estimate the days for this Gmail right now.");
  } else if (!a.mailboxPaused && a.est && a.est.days > 1 && a.est.lastDay) {
    // estimateSchedule's lastDay is a calendar date; noon UTC is the same date in IST.
    const last = formatDayIST(new Date(`${a.est.lastDay}T12:00:00Z`), a.now);
    const verb = drafts ? "make" : "send";
    const noun = drafts ? " drafts" : "";
    lines.push(
      `Your Gmail can ${verb} ${a.est.startDayCap}${noun} a day ${a.start && a.start > a.now ? "when this starts" : "right now"}, so this takes about ${a.est.days} days and finishes around ${last}.`,
    );
  }
  lines.push(`${drafts ? "Drafts are saved" : "Emails go out"} ${sendingHoursPhrase(a.window)}.`);
  if (!drafts && a.followups.length > 0) {
    const k = a.followups.length;
    const days = a.followups.map((f) => String(f.delayDays));
    const list = k === 1 ? `day ${days[0]}` : `days ${joinAnd(days)}`;
    lines.push(
      `If someone doesn't reply, they get up to ${k} follow-up${k === 1 ? "" : "s"}: ${list} after the first email. Follow-ups stop as soon as they reply.`,
    );
  }
  lines.push(SEND_TIME_CHECK);
  return { headline, lines };
}
