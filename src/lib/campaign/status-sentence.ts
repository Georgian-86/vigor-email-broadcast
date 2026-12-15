import type { CampaignMode, CampaignStatus, MessageStatus } from "@/lib/db/types";
import { isWithinWindow, nextWindowStart, type WindowConfig } from "@/lib/engine/pacing";
import { formatWhenIST } from "@/lib/time/ist";
import type { FollowupAccess } from "./followup-editor";

/**
 * One plain sentence for how a campaign is going (plan 2026-12-15 simple UI, Task 3 templates;
 * pulled forward by Task 2 for the Home rows). Pure: every number comes from the campaign, its
 * mailbox and its message counts, never from a constant here.
 */

export type StatusSentenceCampaign = WindowConfig & {
  status: CampaignStatus;
  mode: CampaignMode;
  start_at: Date | null;
  mailbox: { min_gap_s: number; max_gap_s: number };
  /** Contacts in the campaign: the total before any email exists. */
  contacts?: number;
};

export type StatusSentence = { text: string; tone: "info" | "success" | "warning" | "neutral" };

/** Up to this many seconds pass between the drawn gap and the tick that sends (CLAUDE.md: 25-30 s + <=5 s). */
const TICK_LATENCY_S = 5;

/**
 * "About 1 every N seconds": the middle of the real spread, min_gap_s to max_gap_s + tick latency
 * (25-35 s today, so 30).
 */
export function sendGapSeconds(m: { min_gap_s: number; max_gap_s: number }): number {
  return Math.round((m.min_gap_s + m.max_gap_s + TICK_LATENCY_S) / 2);
}

const n = (counts: Partial<Record<MessageStatus, number>>, s: MessageStatus) => counts[s] ?? 0;
const plural = (k: number, one: string, many: string) => (k === 1 ? one : many);

function safeNextWindow(at: Date, c: WindowConfig): Date | null {
  try {
    return nextWindowStart(at, c);
  } catch {
    return null;
  }
}

function inWindow(now: Date, c: WindowConfig): boolean {
  try {
    return isWithinWindow(now, c);
  } catch {
    return false;
  }
}

/** The next UTC midnight: the engine counts the daily cap by UTC day. */
const nextUtcDay = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

/** What a campaign's progress meter counts, so its aria-valuetext matches the sentence. */
export type ProgressUnit = "sent" | "drafts made";
export function progressUnit(mode: CampaignMode): ProgressUnit {
  return mode === "draft" ? "drafts made" : "sent";
}

/**
 * The progress bar's total, the same one the status sentence counts: cancelled emails never go
 * out, so they leave the total, except on a stopped campaign, whose sentence accounts for them.
 */
export function progressTotal(c: { status: CampaignStatus; messages: number; cancelled: number }): number {
  return c.status === "cancelled" ? c.messages : c.messages - c.cancelled;
}

export function campaignStatusSentence(
  c: StatusSentenceCampaign,
  counts: Partial<Record<MessageStatus, number>>,
  access: FollowupAccess,
  now: Date,
  /** Today's sends (drafts count too) and cap for the campaign's mailbox, when known. */
  daily?: { sent: number; cap: number } | null,
): StatusSentence {
  // "Save as Gmail drafts" never sends: it counts drafts made and says so.
  const drafts = c.mode === "draft";
  const done = n(counts, drafts ? "drafted" : "sent");
  const messages = Object.values(counts).reduce<number>((a, b) => a + (b ?? 0), 0);
  // Cancelled emails will never go out, so they leave the total everywhere but the stopped
  // sentence, which accounts for them (fix round 1).
  const live = messages - n(counts, "cancelled");
  // Every message cancelled on a live campaign (e.g. all were stopped before going out, then it was
  // reopened): fall back to the people count rather than "0 of 0" (fix round 2).
  const total = live || c.contacts || 0;
  /** Still to go out: only these are "the rest". Failed and unconfirmed never are. */
  const waiting = n(counts, "queued") + n(counts, "sending");
  const emails = (k: number) => `${k} ${plural(k, "email", "emails")}`;
  const draftsOf = (k: number) => `${k} ${plural(k, "draft", "drafts")}`;
  /** "3 of 6 emails sent" / "2 of 5 drafts made". */
  const progress = drafts ? `${done} of ${draftsOf(total)} made` : `${done} of ${emails(total)} sent`;

  if ((c.status === "running" || c.status === "scheduled") && (access === "not_connected" || access === "needs_reconnect")) {
    const queued = n(counts, "queued") || total;
    return {
      text: drafts
        ? `On hold. Connect your Gmail so the ${queued} waiting ${plural(queued, "draft", "drafts")} can be made.`
        : `On hold. Connect your Gmail so the ${queued} waiting ${plural(queued, "email", "emails")} can go out.`,
      tone: "warning",
    };
  }

  switch (c.status) {
    case "scheduled": {
      const from = c.start_at && c.start_at > now ? c.start_at : now;
      const start = safeNextWindow(from, c) ?? from;
      return {
        text: `Starts ${formatWhenIST(start, now)}. ${emails(total)} ${plural(total, "is", "are")} ready to go.`,
        tone: "info",
      };
    }
    case "running": {
      if (daily && daily.cap > 0 && daily.sent >= daily.cap) {
        const next = safeNextWindow(nextUtcDay(now), c);
        const when = next ? ` ${drafts ? "Drafts carry on" : "Sending carries on"} ${formatWhenIST(next, now)}.` : "";
        return { text: `Today's limit is reached (${drafts ? draftsOf(daily.cap) : emails(daily.cap)}).${when}`, tone: "info" };
      }
      const started = !c.start_at || c.start_at <= now;
      if (started && inWindow(now, c)) {
        return {
          text: drafts
            ? `Making Gmail drafts. ${progress}.`
            : // No pace when nothing waits, or when the mailbox is not visible to this viewer
              // (its gap reads 0): no pace rather than a made-up one.
              waiting > 0 && c.mailbox.max_gap_s > 0
              ? `Sending now. ${progress}. ${
                  waiting === total - done ? "The rest go" : `The other ${waiting} ${plural(waiting, "goes", "go")}`
                } out about 1 every ${sendGapSeconds(c.mailbox)} seconds.`
              : `Sending now. ${progress}.`,
          tone: "info",
        };
      }
      const next = safeNextWindow(c.start_at && c.start_at > now ? c.start_at : now, c);
      const until = next ? ` until ${formatWhenIST(next, now)}` : "";
      return { text: `Taking a break${until}. ${progress} so far.`, tone: "info" };
    }
    case "paused":
      return {
        text: drafts
          ? `Paused. ${progress}. No more will be made until you resume.`
          : `Paused. ${progress}. Press Resume sending to carry on.`,
        tone: "neutral",
      };
    case "completed": {
      if (drafts) {
        const text =
          done === total
            ? done === 1
              ? "Finished. Your draft is in your Gmail Drafts folder."
              : `Finished. All ${draftsOf(done)} are in your Gmail Drafts folder.`
            : `Finished. ${done} of ${draftsOf(total)} ${plural(done, "is", "are")} in your Gmail Drafts folder.`;
        return { text, tone: "success" };
      }
      const text =
        done === total
          ? done === 1
            ? "Finished. Your 1 email was sent."
            : `Finished. All ${emails(done)} were sent.`
          : `Finished. ${done} of ${emails(total)} ${plural(total, "was", "were")} sent.`;
      return { text, tone: "success" };
    }
    case "cancelled": {
      // Every message counts here, cancelled ones included.
      const all = messages || total;
      if (drafts) {
        return { text: `Stopped. ${done} of ${draftsOf(all)} ${plural(all, "was", "were")} made.`, tone: "neutral" };
      }
      // Only queued (now cancelled) and cancelled ones "won't be sent": cancelling leaves a
      // `sending` row alone, so it may still reach Gmail. Failed ones already didn't go out, and
      // unconfirmed ones may have reached Gmail (at-most-once).
      const wont = n(counts, "queued") + n(counts, "cancelled");
      const sending = n(counts, "sending");
      const unknown = n(counts, "unknown");
      const parts = [`Stopped. ${done} of ${emails(all)} ${plural(all, "was", "were")} sent.`];
      if (wont > 0) parts.push(wont === all - done ? `The other ${wont} won't be sent.` : `${wont} won't be sent.`);
      if (sending > 0 && unknown === 0) parts.push(`${sending} may still go out. Check your Sent folder.`);
      else if (sending + unknown > 0) {
        const k = sending + unknown;
        parts.push(`${k} ${plural(k, "wasn't", "weren't")} confirmed. Check your Sent folder.`);
      }
      return { text: parts.join(" "), tone: "neutral" };
    }
    default:
      return {
        text: `Not started yet. Finish setting it up to ${drafts ? "start it" : "send it"}.`,
        tone: "neutral",
      };
  }
}
