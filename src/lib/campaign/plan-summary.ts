import type { CampaignMode } from "@/lib/db/types";
import { nextWindowStart, type WindowConfig } from "@/lib/engine/pacing";
import { formatDayIST, formatWhenIST } from "@/lib/time/ist";
import type { ScheduleEstimate } from "./eta";
import { sendingHours } from "./format";

export type PlanSummary = { headline: string; lines: string[] };

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/**
 * What will happen when the rep presses start, in plain sentences (simple-UI Task 4). Every figure
 * comes from estimateSchedule and the mailbox's own gap, so "about" is the only hedge needed.
 */
export function planSummary(args: {
  count: number;
  email: string;
  mode: CampaignMode;
  window: WindowConfig;
  /** The chosen start, or null for "start now". */
  start: Date | null;
  estimate: ScheduleEstimate | null;
  followupDays: number[];
  gapSeconds: number;
  now: Date;
}): PlanSummary {
  const { count, email, mode, window, estimate, followupDays, gapSeconds, now } = args;
  const from = args.start && args.start > now ? args.start : now;
  let first = from;
  try {
    first = nextWindowStart(from, window);
  } catch {
    first = from;
  }
  const when = first.getTime() - now.getTime() < 60_000 ? "right away" : formatWhenIST(first, now);
  const starting = when === "right away" ? "starting right away" : `starting ${when}`;

  const headline =
    mode === "draft"
      ? `${count} ${count === 1 ? "draft" : "drafts"} will be saved to your Gmail, ${starting}. You send each one yourself.`
      : `${people(count)} will get this email from ${email}, ${starting}, about 1 every ${gapSeconds} seconds.`;

  const lines: string[] = [];
  if (estimate && estimate.days > 1 && estimate.lastDay) {
    const last = new Date(`${estimate.lastDay}T12:00:00Z`);
    lines.push(
      `Your Gmail can send ${estimate.startDayCap} a day right now, so this takes about ${estimate.days} days and finishes around ${formatDayIST(last, now)}.`,
    );
  }
  const hours = sendingHours(window);
  const what = mode === "draft" ? "Drafts are saved" : "Emails go out";
  lines.push(hours === "any time" ? `${what} at any time of day, every day.` : `${what} ${hours}.`);
  if (mode === "send" && followupDays.length > 0) {
    const k = followupDays.length;
    const days = followupDays.map((d) => `day ${d}`);
    const list = days.length === 1 ? days[0] : `${days.slice(0, -1).join(", ")} and ${days[days.length - 1]}`;
    lines.push(
      `If someone doesn't reply, they get up to ${k} ${k === 1 ? "follow-up" : "follow-ups"} (${list}). Follow-ups stop as soon as they reply.`,
    );
  }
  lines.push(
    "Just before each email goes out, Vigor checks again and skips anyone on the do-not-email list, anyone who has unsubscribed or replied, and anyone a teammate has just emailed.",
  );
  return { headline, lines };
}
