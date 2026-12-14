import type { CampaignContactStatus, CampaignMode, MessageStatus } from "@/lib/db/types";
import { formatDateIST, formatDateTimeIST } from "@/lib/time/ist";
import { followupStopReason, messageNote } from "./format";

/**
 * One contact's place in the follow-up chain, for the live campaign page (design ruling 12):
 * "Follow-up 2 of 4 sent Thu 17 Dec 2026, 14:05 IST, next 21 Dec 2026" or "Stopped: replied".
 * Pure: the caller loads the campaign_contacts row and its messages (one round).
 */

export type ProgressMessage = {
  step_no: number;
  status: MessageStatus;
  sent_at: Date | null;
  due_at: Date;
  error: string | null;
};
export type ProgressInput = {
  ccStatus: CampaignContactStatus;
  messages: readonly ProgressMessage[];
  /** The campaign's current follow-up delays in days; index i is step i + 1. */
  delays: readonly number[];
  mode: CampaignMode;
};
export type Progress = { text: string; tone: "neutral" | "success" | "warning" | "danger" };

const DAY_MS = 86_400_000;
const stopped = (reason: string): Progress => ({
  text: `Stopped: ${reason}`,
  tone: reason === "replied" ? "success" : "warning",
});

export function followupProgress({ ccStatus, messages, delays, mode }: ProgressInput): Progress {
  if (ccStatus === "skipped") return { text: "Skipped", tone: "neutral" };
  // The reply check and the unsubscribe page set the contact row; that ends the chain.
  if (ccStatus === "replied") return stopped("replied");
  if (ccStatus === "bounced") return stopped("bounced");
  if (ccStatus === "unsubscribed") return stopped("unsubscribed or suppressed");

  const byStep = [...messages].sort((a, b) => a.step_no - b.step_no);
  const first = byStep.find((m) => m.step_no === 0);
  if (!first) return { text: "Not queued yet", tone: "neutral" };

  if (first.status === "queued") return { text: `First email queued for ${formatDateTimeIST(first.due_at)}`, tone: "neutral" };
  if (first.status === "sending") return { text: "Sending the first email", tone: "neutral" };
  if (first.status === "unknown") return { text: "First email not confirmed", tone: "warning" };
  if (first.status === "drafted") {
    return { text: `Drafted in Gmail ${formatDateTimeIST(first.sent_at ?? first.due_at)}`, tone: "neutral" };
  }
  if (first.status !== "sent") {
    const why = followupStopReason(first.error);
    return why ? stopped(why) : { text: `Not sent: ${messageNote(first.error) || first.status}`, tone: "danger" };
  }

  const sentSteps = byStep.filter((m) => m.status === "sent");
  const last = sentSteps[sentSteps.length - 1];
  const k = last.step_no;
  const n = Math.max(delays.length, k);
  const latest = byStep[byStep.length - 1];

  if (latest.step_no > k) {
    if (latest.status === "unknown") return { text: `Stopped: follow-up ${latest.step_no} was not confirmed`, tone: "warning" };
    if (latest.status === "cancelled" || latest.status === "failed") {
      const why = followupStopReason(latest.error);
      if (why) return stopped(why);
      return { text: `Stopped: follow-up ${latest.step_no} failed (${messageNote(latest.error) || latest.status})`, tone: "danger" };
    }
  }

  const head = k === 0 ? `First email sent ${formatDateTimeIST(last.sent_at!)}` : `Follow-up ${k} of ${n} sent ${formatDateTimeIST(last.sent_at!)}`;
  if (latest.step_no > k && (latest.status === "queued" || latest.status === "sending")) {
    return { text: `${head}, next ${formatDateIST(latest.due_at)}`, tone: "neutral" };
  }
  if (k < delays.length && ccStatus === "active" && mode === "send") {
    // The materialiser's rule: step 0 + delay, but at least 24 h after the previous send.
    const s0 = first.sent_at!.getTime();
    const due = Math.max(s0 + delays[k] * DAY_MS, last.sent_at!.getTime() + DAY_MS);
    return { text: `${head}, next ${formatDateIST(new Date(due))}`, tone: "neutral" };
  }
  if (k > 0 && k >= delays.length) return { text: `${head}. All follow-ups sent`, tone: "success" };
  return { text: head, tone: "neutral" };
}
