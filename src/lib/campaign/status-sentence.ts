import type { CampaignMode, CampaignStatus, MessageStatus } from "@/lib/db/types";
import { isWithinWindow, nextWindowStart, type WindowConfig } from "@/lib/engine/pacing";
import { formatWhenIST } from "@/lib/time/ist";
import type { FollowupAccess } from "./followup-editor";
import { typicalGapSeconds } from "./format";

export type StatusSentence = { text: string; tone: "info" | "success" | "warning" | "neutral" };

export type StatusSentenceInput = WindowConfig & {
  status: CampaignStatus;
  mode: CampaignMode;
  start_at: Date | null;
  counts: Partial<Record<MessageStatus, number>>;
  mailbox: { min_gap_s: number; max_gap_s: number };
};

const emails = (n: number) => `${n} ${n === 1 ? "email" : "emails"}`;

/**
 * One plain sentence that says how a campaign is going (simple-UI Task 3). It reads the same counts
 * the page shows, so it can never disagree with the numbers under "Show details".
 */
export function campaignStatusSentence(c: StatusSentenceInput, access: FollowupAccess, now: Date): StatusSentence {
  const n = (s: MessageStatus) => c.counts[s] ?? 0;
  const total = (Object.values(c.counts) as number[]).reduce((a, b) => a + b, 0);
  const sent = n("sent");
  const drafted = n("drafted");
  const waiting = n("queued") + n("sending");
  const live = c.status === "scheduled" || c.status === "running";

  if (live && waiting > 0 && (access === "not_connected" || access === "needs_reconnect")) {
    return {
      text: `On hold. Connect your Gmail so the ${emails(waiting)} waiting can go out.`,
      tone: "warning",
    };
  }

  const done = c.mode === "draft" ? drafted : sent;
  const doneWord = c.mode === "draft" ? "saved as drafts" : "sent";

  switch (c.status) {
    case "draft":
      return { text: "Not started yet. Finish setting it up to start sending.", tone: "neutral" };
    case "scheduled":
    case "running": {
      if (c.start_at && c.start_at > now) {
        return { text: `Starts ${formatWhenIST(c.start_at, now)}. ${emails(waiting)} ready to go.`, tone: "info" };
      }
      if (waiting === 0) {
        return { text: `Wrapping up. ${done} of ${emails(total)} ${doneWord}.`, tone: "info" };
      }
      let open = false;
      try {
        open = isWithinWindow(now, c);
      } catch {
        open = false;
      }
      if (!open) {
        let next: Date | null = null;
        try {
          next = nextWindowStart(now, c);
        } catch {
          next = null;
        }
        return {
          text: next
            ? `Taking a break until ${formatWhenIST(next, now)}. ${done} of ${emails(total)} ${doneWord} so far.`
            : `Waiting for its sending hours. ${done} of ${emails(total)} ${doneWord} so far.`,
          tone: "info",
        };
      }
      return {
        text: `Sending now. ${done} of ${emails(total)} ${doneWord}, ${waiting} still to go, about 1 every ${typicalGapSeconds(c.mailbox)} seconds.`,
        tone: "info",
      };
    }
    case "paused":
      return {
        text: `Paused. ${done} of ${emails(total)} ${doneWord}. Press Resume sending to carry on.`,
        tone: "warning",
      };
    case "completed":
      if (c.mode === "draft") {
        return {
          text: `Finished. ${drafted} ${drafted === 1 ? "draft is" : "drafts are"} waiting in your Gmail. Send them from Gmail.`,
          tone: "success",
        };
      }
      return {
        text: sent === total
          ? sent === 1
            ? "Finished. The email was sent."
            : `Finished. All ${sent} emails were sent.`
           : `Finished. ${sent} of ${emails(total)} were sent.`,
        tone: "success",
      };
    case "cancelled": {
      const rest = Math.max(0, total - done);
      return {
        text: `Stopped. ${done} of ${emails(total)} ${doneWord}.${rest > 0 ? ` The other ${rest} won't be sent.` : ""}`,
        tone: "neutral",
      };
    }
  }
}

/**
 * The status the badge shows. A campaign stays "scheduled" in the database until the first tick picks it
 * up, so once its start time has passed the badge says Sending, matching the sentence beside it.
 */
export function shownCampaignStatus(status: CampaignStatus, startAt: Date | null, now: Date): CampaignStatus {
  return status === "scheduled" && (!startAt || startAt <= now) ? "running" : status;
}
