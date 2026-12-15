import type { CampaignContactStatus, CampaignMode, CampaignStatus, MessageStatus } from "@/lib/db/types";
import type { FollowupAccess } from "./followup-editor";
import { formatDateIST, formatDateTimeIST, formatDayIST, formatWhenIST } from "@/lib/time/ist";
import { followupStopReason, messageNote } from "./format";

/**
 * One contact's place in the follow-up chain, for the live campaign page (design ruling 12):
 * "Follow-up 2 of 4 sent Thu 17 Dec 2026, 14:05 IST, next 21 Dec 2026" or "Stopped: replied".
 * Pure: the caller loads the campaign_contacts row and its messages (one round).
 *
 * The row label (followupProgress) and the summary's classification (followupChain, used by
 * followupCounts, Task 21) come from the same walk through the chain, so they cannot disagree.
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
  /**
   * Task 21 Part C: the newest round of the same contact in this campaign when it is newer than
   * this row. The materialiser never follows up such a row (`newer.round > cc.round`).
   */
  replacedBy?: number | null;
  /** For "next due now" (Task 21 Part C). Defaults to the current time. */
  now?: Date;
  /**
   * Task 21 fix 2: cancelled and completed campaigns send nothing more, so what would be waiting
   * reads "…, campaign cancelled" (or completed) and counts as stopped (other).
   */
  campaignStatus?: CampaignStatus;
  /**
   * Simple UI (Task 3): times as sentences ("today at 2:05 PM", "Wed 16 Dec") instead of
   * timestamps. Wording only; the walk is the same.
   */
  plainTimes?: boolean;
};
export type Progress = { text: string; tone: "neutral" | "success" | "warning" | "danger" };

/** Why a chain ended, as the summary splits it (Task 21 Part A). */
export type StopKind = "replied" | "bounced_unsubscribed" | "other";
/**
 * waiting: the chain can still go on (first email or a follow-up pending, queued or not yet
 * materialised); done: every saved step was sent; stopped: it ended; replaced: a newer round of
 * the same contact took over (counted nowhere in the summary).
 */
export type ChainState =
  | { kind: "waiting" }
  | { kind: "done" }
  | { kind: "replaced" }
  | { kind: "stopped"; why: StopKind };

/** `base`: a waiting label's text before what it waits for, used when the campaign has ended. */
type Analysis = { progress: Progress; chain: ChainState; base?: string };

const DAY_MS = 86_400_000;
const WAITING_CHAIN: ChainState = { kind: "waiting" };
const OTHER_STOP: ChainState = { kind: "stopped", why: "other" };

function stopKind(reason: string): StopKind {
  if (reason === "replied" || reason === "contact replied") return "replied";
  if (reason === "bounced" || reason === "unsubscribed or suppressed") return "bounced_unsubscribed";
  return "other";
}
const stopped = (reason: string): Analysis => ({
  progress: { text: `Stopped: ${reason}`, tone: reason === "replied" ? "success" : "warning" },
  chain: { kind: "stopped", why: stopKind(reason) },
});
const waiting = (text: string, base: string, tone: Progress["tone"] = "neutral"): Analysis => ({
  progress: { text, tone },
  chain: WAITING_CHAIN,
  base,
});
const ended = (text: string, tone: Progress["tone"]): Analysis => ({ progress: { text, tone }, chain: OTHER_STOP });

const WAITING: Record<Exclude<FollowupAccess, "ok">, string> = {
  no_readonly: "waiting for Gmail read access",
  needs_reconnect: "waiting for Gmail to be reconnected",
  not_connected: "waiting for Gmail to be connected",
};

function analyse(input: ProgressInput): Analysis {
  const a = walk(input);
  const st = input.campaignStatus;
  if ((st !== "cancelled" && st !== "completed") || a.chain.kind !== "waiting") return a;
  const tone = st === "cancelled" ? "warning" : "neutral";
  return { progress: { text: `${a.base}, campaign ${st}`, tone }, chain: OTHER_STOP };
}

function walk(input: ProgressInput): Analysis {
  const { ccStatus, messages, delays, mode, access = "ok", replacedBy = null, now = new Date(), plainTimes = false } = input;
  const at = (d: Date) => (plainTimes ? formatWhenIST(d, now) : formatDateTimeIST(d));
  const day = (d: Date) => (plainTimes ? formatDayIST(d, now) : formatDateIST(d));
  if (ccStatus === "skipped") return ended("Skipped", "neutral");
  // The reply check and the unsubscribe page set the contact row; that ends the chain.
  if (ccStatus === "replied") return stopped("replied");
  if (ccStatus === "bounced") return stopped("bounced");
  if (ccStatus === "unsubscribed") return stopped("unsubscribed or suppressed");

  const byStep = [...messages].sort((a, b) => a.step_no - b.step_no);
  const first = byStep.find((m) => m.step_no === 0);
  const notSent = "First email not sent";
  if (!first) return ccStatus === "active" ? waiting("Not queued yet", notSent) : ended("Not queued yet", "neutral");

  if (first.status === "queued") return waiting(`First email queued for ${at(first.due_at)}`, notSent);
  if (first.status === "sending") return waiting("Sending the first email", "Sending the first email");
  // The materialiser follows up only a sent step 0, so an unconfirmed first email ends the chain.
  if (first.status === "unknown") return ended("First email not confirmed", "warning");
  if (first.status === "drafted") {
    const text = `Drafted in Gmail ${at(first.sent_at ?? first.due_at)}`;
    return { progress: { text, tone: "neutral" }, chain: { kind: "done" } };
  }
  if (first.status !== "sent") {
    const why = followupStopReason(first.error);
    return why ? stopped(why) : ended(`Not sent: ${messageNote(first.error) || first.status}`, "danger");
  }

  const sentSteps = byStep.filter((m) => m.status === "sent");
  const last = sentSteps[sentSteps.length - 1];
  const k = last.step_no;
  const n = Math.max(delays.length, k);
  const latest = byStep[byStep.length - 1];

  if (latest.step_no > k) {
    if (latest.status === "unknown") return ended(`Stopped: follow-up ${latest.step_no} was not confirmed`, "warning");
    if (latest.status === "cancelled" || latest.status === "failed") {
      const why = followupStopReason(latest.error);
      if (why) return stopped(why);
      return ended(`Stopped: follow-up ${latest.step_no} failed (${messageNote(latest.error) || latest.status})`, "danger");
    }
  }

  const head = k === 0 ? `First email sent ${at(last.sent_at!)}` : `Follow-up ${k} of ${n} sent ${at(last.sent_at!)}`;
  if (latest.step_no > k && latest.status === "sending") return waiting(`${head}, sending the next`, head);
  const pending = latest.step_no > k && latest.status === "queued";
  if (pending || (k < delays.length && ccStatus === "active" && mode === "send")) {
    // Part C: a newer round of this contact took over; the materialiser skips this row.
    if (replacedBy != null && !pending) {
      return { progress: { text: `Replaced by round ${replacedBy}`, tone: "neutral" }, chain: { kind: "replaced" } };
    }
    // The reply check needs read access: without it the next follow-up waits, whatever its date.
    if (access !== "ok") return waiting(`${head}, ${WAITING[access]}`, head, "warning");
    // The queued row's time, or the materialiser's rule (step 0 + delay, at least 24 h after the
    // previous send). Either way the sending window can push it later, so "not before"; once
    // that time has passed, "due now" (Part C).
    const due = pending
      ? latest.due_at
      : new Date(Math.max(first.sent_at!.getTime() + delays[k] * DAY_MS, last.sent_at!.getTime() + DAY_MS));
    const next = due.getTime() <= now.getTime() ? "next due now" : `next not before ${day(due)}`;
    return waiting(`${head}, ${next}`, head);
  }
  if (k >= delays.length) {
    const progress: Progress = k > 0 ? { text: `${head}. All follow-ups sent`, tone: "success" } : { text: head, tone: "neutral" };
    return { progress, chain: { kind: "done" } };
  }
  // Steps remain but the row is no longer active (or the campaign makes drafts): nothing follows.
  return ended(head, "neutral");
}

export function followupProgress(input: ProgressInput): Progress {
  return analyse(input).progress;
}

/** The same walk as followupProgress, as the state the summary counts. */
export function followupChain(input: ProgressInput): ChainState {
  return analyse(input).chain;
}

export type FollowupStepCount = {
  step: number;
  sent: number;
  waiting: number;
  replied: number;
  bouncedUnsubscribed: number;
  other: number;
};
export type FollowupCounts = {
  /** Contacts counted: the latest round of each. */
  contacts: number;
  firstSent: number;
  steps: FollowupStepCount[];
};
export type CountRow = {
  status: CampaignContactStatus;
  messages: readonly ProgressMessage[];
  replacedBy?: number | null;
};

/**
 * Task 21 Part A: per saved follow-up step, how many contacts were sent it, still wait for it, or
 * stopped before it (replied, bounced or unsubscribed, other). Counts the latest round of each
 * contact only; a replaced row is skipped. Sent + waiting + the three stops = contacts, per step.
 */
export function followupCounts(
  rows: readonly CountRow[],
  delays: readonly number[],
  mode: CampaignMode,
  campaignStatus?: CampaignStatus,
): FollowupCounts {
  const steps: FollowupStepCount[] = delays.map((_, i) => ({
    step: i + 1,
    sent: 0,
    waiting: 0,
    replied: 0,
    bouncedUnsubscribed: 0,
    other: 0,
  }));
  let contacts = 0;
  let firstSent = 0;
  // Access and time change only the label, never the state, so they are left at their defaults.
  for (const r of rows) {
    if (r.replacedBy != null) continue;
    contacts++;
    const sentSteps = new Set(r.messages.filter((m) => m.status === "sent").map((m) => m.step_no));
    if (sentSteps.has(0)) firstSent++;
    const chain = followupChain({ ccStatus: r.status, messages: r.messages, delays, mode, campaignStatus });
    for (const s of steps) {
      if (sentSteps.has(s.step)) s.sent++;
      else if (chain.kind === "waiting") s.waiting++;
      else if (chain.kind === "stopped" && chain.why === "replied") s.replied++;
      else if (chain.kind === "stopped" && chain.why === "bounced_unsubscribed") s.bouncedUnsubscribed++;
      else s.other++;
    }
  }
  return { contacts, firstSent, steps };
}
