import type { CampaignContactStatus, CampaignMode, MessageStatus } from "@/lib/db/types";
import type { FollowupAccess } from "./followup-editor";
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
  /** The mailbox's follow-up access (fix round 1, M2): when not ok, nothing is "next". */
  access?: FollowupAccess;
};
export type Progress = { text: string; tone: "neutral" | "success" | "warning" | "danger" };

const DAY_MS = 86_400_000;
const stopped = (reason: string): Progress => ({
  text: `Stopped: ${reason}`,
  tone: reason === "replied" ? "success" : "warning",
});

const WAITING: Record<Exclude<FollowupAccess, "ok">, string> = {
  no_readonly: "waiting for Gmail read access",
  needs_reconnect: "waiting for Gmail to be reconnected",
  not_connected: "waiting for Gmail to be connected",
};

export function followupProgress({ ccStatus, messages, delays, mode, access = "ok" }: ProgressInput): Progress {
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
  if (latest.step_no > k && latest.status === "sending") return { text: `${head}, sending the next`, tone: "neutral" };
  const pending = latest.step_no > k && latest.status === "queued";
  if (pending || (k < delays.length && ccStatus === "active" && mode === "send")) {
    // The reply check needs read access: without it the next follow-up waits, whatever its date.
    if (access !== "ok") return { text: `${head}, ${WAITING[access]}`, tone: "warning" };
    // The queued row's time, or the materialiser's rule (step 0 + delay, at least 24 h after the
    // previous send). Either way the sending window can push it later, so "not before".
    const due = pending
      ? latest.due_at
      : new Date(Math.max(first.sent_at!.getTime() + delays[k] * DAY_MS, last.sent_at!.getTime() + DAY_MS));
    return { text: `${head}, next not before ${formatDateIST(due)}`, tone: "neutral" };
  }
  if (k > 0 && k >= delays.length) return { text: `${head}. All follow-ups sent`, tone: "success" };
  return { text: head, tone: "neutral" };
}
