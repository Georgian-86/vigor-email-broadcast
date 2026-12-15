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

export function campaignStatusSentence(
  c: StatusSentenceCampaign,
  counts: Partial<Record<MessageStatus, number>>,
  access: FollowupAccess,
  now: Date,
  /** Today's sends and cap for the campaign's mailbox, when known. */
  daily?: { sent: number; cap: number } | null,
): StatusSentence {
  const sent = n(counts, "sent");
  const messages = Object.values(counts).reduce<number>((a, b) => a + (b ?? 0), 0);
  const total = messages || c.contacts || 0;
  const emails = (k: number) => `${k} ${plural(k, "email", "emails")}`;

  if ((c.status === "running" || c.status === "scheduled") && (access === "not_connected" || access === "needs_reconnect")) {
    const queued = n(counts, "queued") || total;
    return {
      text: `On hold. Connect your Gmail so the ${queued} waiting ${plural(queued, "email", "emails")} can go out.`,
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
        const when = next ? ` Sending carries on ${formatWhenIST(next, now)}.` : "";
        return { text: `Today's limit is reached (${emails(daily.cap)}).${when}`, tone: "info" };
      }
      const started = !c.start_at || c.start_at <= now;
      if (started && inWindow(now, c)) {
        return {
          text: `Sending now. ${sent} of ${emails(total)} sent. The rest go out about 1 every ${sendGapSeconds(c.mailbox)} seconds.`,
          tone: "info",
        };
      }
      const next = safeNextWindow(c.start_at && c.start_at > now ? c.start_at : now, c);
      const until = next ? ` until ${formatWhenIST(next, now)}` : "";
      return { text: `Taking a break${until}. ${sent} of ${emails(total)} sent so far.`, tone: "info" };
    }
    case "paused":
      return { text: `Paused. ${sent} of ${emails(total)} sent. Press Resume sending to carry on.`, tone: "neutral" };
    case "completed": {
      if (c.mode === "draft") {
        const drafted = n(counts, "drafted");
        return {
          text: `Finished. ${drafted} ${plural(drafted, "draft is", "drafts are")} waiting in your Gmail. Send them from Gmail.`,
          tone: "success",
        };
      }
      return {
        text: sent === total ? `Finished. All ${emails(sent)} were sent.` : `Finished. ${sent} of ${emails(total)} were sent.`,
        tone: "success",
      };
    }
    case "cancelled": {
      const rest = Math.max(0, total - sent);
      return {
        text: `Stopped. ${sent} of ${emails(total)} were sent. The other ${rest} won't be sent.`,
        tone: "neutral",
      };
    }
    default:
      return { text: "Not started yet. Finish setting it up to send it.", tone: "neutral" };
  }
}
