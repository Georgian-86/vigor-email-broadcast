import type { CampaignMode, CampaignStatus, ContactStatus, MailboxStatus, MessageStatus } from "@/lib/db/types";
import { RAMP, isAlwaysOpen, type WindowConfig } from "@/lib/engine/pacing";
import { dayList, tzLabel } from "@/lib/campaign/format";

/**
 * Every plain-language word the UI shows for a status, mode or rule lives here, so the copy is
 * reviewable in one place (plan 2026-12-15 simple UI, Ruling 1). Internal status names never
 * appear on screen: the labels below are what a rep reads.
 *
 * Honesty rules for this file: no copy may promise a footer or unsubscribe header, or imply that
 * opens or clicks are counted. Numbers about pacing come from the engine, never from a constant here.
 */

export const MESSAGE_STATUS: Record<MessageStatus, { label: string; help: string }> = {
  queued: { label: "Waiting to send", help: "In line. It goes out during your sending hours." },
  sending: { label: "Sending now", help: "Going out right now." },
  sent: { label: "Sent", help: "Delivered to Gmail." },
  drafted: { label: "In Gmail drafts", help: "Saved to your Gmail Drafts folder. Send it from Gmail." },
  failed: { label: "Didn't send", help: "Gmail turned this one down. Nothing reached this person." },
  cancelled: { label: "Not sent", help: "Stopped before it went out." },
  unknown: {
    label: "Check Gmail",
    help: "We couldn't confirm this went out. Look in your Gmail Sent folder before emailing this person again.",
  },
};

export const CAMPAIGN_STATUS: Record<CampaignStatus, string> = {
  draft: "Not started",
  scheduled: "Scheduled",
  running: "Sending",
  paused: "Paused",
  completed: "Finished",
  cancelled: "Stopped",
};

export const MODE: Record<CampaignMode, { label: string; help: string }> = {
  send: { label: "Send for me", help: "Vigor sends each email from your Gmail, one at a time." },
  draft: {
    label: "Save as Gmail drafts",
    help: "Each email waits in your Gmail Drafts. You read it and press Send yourself.",
  },
};

export const MAILBOX_STATUS: Record<MailboxStatus, string> = {
  warming: "Building up",
  active: "Ready",
  paused: "Paused",
};

/**
 * Warm-up explainer. `week` is 1-based (week 1 = the first 7 days since warm-up started), and
 * `capToday` is the mailbox's cap today as the engine computes it. The ramp itself is read from
 * the engine's RAMP, so the words cannot drift from what is enforced.
 */
export function WARMUP_HELP(capToday: number, week: number): string {
  if (week >= RAMP.length) return `Your daily limit is ${capToday}.`;
  const steps = `${RAMP.slice(0, -1).join(", then ")}, then ${RAMP[RAMP.length - 1]}`;
  return `Your Gmail is new to sending, so the daily limit grows each week: ${steps}. This week: ${capToday} a day.`;
}

/**
 * The 1-based warm-up week WARMUP_HELP expects. The engine's dailyCap counts whole weeks from 0
 * (UTC days since warmup_started_on, divided by 7), so week = engine weeks + 1. A mailbox with no
 * start date is on day 0, as dailyCap treats it.
 */
export function warmupWeek(warmupStartedOn: string | null, now: Date): number {
  return Math.floor((warmupDay(warmupStartedOn, now) - 1) / 7) + 1;
}

/**
 * The 1-based build-up day (Mailboxes shows "Building up · day {n}"): the start date is day 1.
 * Counts UTC days since warmup_started_on as the engine's dailyCap does; no start date is day 1.
 */
export function warmupDay(warmupStartedOn: string | null, now: Date): number {
  if (!warmupStartedOn) return 1;
  const started = Date.parse(`${warmupStartedOn.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(started)) return 1;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - started) / 86_400_000)) + 1;
}

/** The daily-limit help when a user owns several mailboxes: "of {cap}" is their total, not one limit. */
export function DAILY_LIMIT_TOTAL(capToday: number): string {
  return `Each of your Gmail accounts has its own daily limit. Together they can send ${capToday} today.`;
}

/** Mailboxes page, Connection column: the short form of GMAIL_STATE for an admin's table. */
export const CONNECTION_SHORT = {
  connected: "Connected",
  needs_reconnect: "Needs reconnecting",
  not_connected: "Not connected",
  dwd: "Company-wide access",
} as const;

/** How a mailbox signs in to Gmail (Mailboxes: "Change connection method"). */
export const AUTH_MODE: Record<"dwd" | "oauth", { label: string; switchTo: string }> = {
  dwd: { label: "Company-wide access (set up by IT)", switchTo: "company-wide access" },
  oauth: { label: "Person connects their own Gmail", switchTo: "person connects their own Gmail" },
};

export const TEST_MODE = {
  title: "Test mode: no real emails go out here",
  body: "Everything works as normal, but nothing reaches anyone's inbox. Real sending happens only in the live app.",
} as const;

export const IST_NOTE = "Times are India time (IST).";

export const CONTACT_STATUS: Record<ContactStatus, string> = {
  new: "Not emailed yet",
  contacted: "Emailed",
  replied: "Replied",
  bounced: "Email bounced",
  unsubscribed: "Unsubscribed",
};

export const GLOSSARY_TOOLTIP = {
  followUp: "A short extra email in the same thread, sent only if they haven't replied.",
  doNotEmailList: "People and companies Vigor will never email.",
  dailyLimit: "The most emails your Gmail sends in one day, to keep it out of spam.",
} as const;

/** The unconfirmed-delivery acknowledgement (at-most-once): the box stays mandatory, only the words are plain. */
export const UNKNOWN_ACK = {
  title: (n: number) =>
    n === 1
      ? "Gmail didn't confirm the last email to one person you picked"
      : `Gmail didn't confirm the last email to ${n} of the people you picked`,
  body: "Open Sent in your Gmail and check before emailing them again.",
  checkbox: "I checked. Email them again anyway.",
  tag: "Check Gmail first",
} as const;

/**
 * One wording for the state of a rep's Gmail, everywhere it shows (Home, wizard, campaign page).
 * `needs_read` is a connected mailbox without read access: sending works, follow-ups do not.
 */
export type GmailState = "ok" | "needs_read" | "not_connected" | "needs_reconnect";

export const GMAIL_STATE: Record<GmailState, { text: string; action: string | null }> = {
  ok: { text: "Connected", action: null },
  needs_read: { text: "Connected, but Vigor can't see replies, so follow-ups are off.", action: "Reconnect Gmail" },
  not_connected: { text: "Not connected. Nothing can be sent until you connect.", action: "Connect Gmail" },
  needs_reconnect: { text: "Gmail signed us out. Reconnect to keep sending.", action: "Reconnect Gmail" },
};

/** Home's single next step (plan Task 2), in priority order. */
export const NEXT_STEP = {
  noMailboxAdmin: {
    title: "Connect your Gmail",
    body: "Vigor sends from your own Gmail. Add it once and you're set.",
    action: "Add my Gmail",
  },
  noMailboxRep: {
    title: "Ask an admin to add your Gmail",
    body: "Vigor sends from your own Gmail. An admin adds it for you, then you connect it here.",
  },
  notConnected: {
    title: "Connect your Gmail",
    body: "Your emails are waiting. Connect Gmail so they can go out.",
    action: "Connect Gmail",
  },
  noContacts: {
    title: "Add the people you want to email",
    body: "Upload a spreadsheet with at least an email column.",
    action: "Add contacts",
  },
  noTemplates: {
    title: "Write your first email",
    body: "Write it once. Vigor fills in each person's name and company.",
    action: "Write an email",
  },
  draft: {
    title: (name: string) => `Finish “${name}”`,
    body: "You started this campaign but haven't sent it yet.",
    action: "Finish setting up",
  },
  start: {
    title: "Start a campaign",
    body: "Pick an email, choose who gets it, and Vigor sends it for you.",
    action: "New campaign",
  },
} as const;

/**
 * Why an email in "Needs a look" did not go out, from the engine's message.error code (plan Task 3).
 * An `unknown` email may have reached Gmail (at-most-once), so it always reads "check Sent", never
 * "didn't go out"; a `failed` one never reached it, so it never reads "check Sent". The raw code is shown only as a title in the details table.
 */
export const FAILURE_REASON = {
  rejected: "Gmail rejected this email.",
  unconfirmed: "Gmail didn't confirm it. Check your Sent folder.",
  attachment: "A file on the email couldn't be read.",
  other: "It didn't go out.",
} as const;

export function failureReason(status: MessageStatus, error: string | null): string {
  if (status === "unknown") return FAILURE_REASON.unconfirmed;
  const e = error ?? "";
  if (e.startsWith("attachment_")) return FAILURE_REASON.attachment;
  // A 4xx refusal (not 429, a rate limit) is Gmail saying no to this email. Everything else
  // failed (rate limits after retries, 5xx, render errors) simply didn't go out.
  if (/^gmail_4\d\d:/.test(e) && !e.startsWith("gmail_429")) return FAILURE_REASON.rejected;
  return FAILURE_REASON.other;
}

/** A file on the first email could not be read, so those emails were never handed to Gmail. */
export const ATTACHMENT_FAILURE = {
  title: "A file on this email couldn't be read",
  body: (n: number) =>
    n === 1
      ? "1 email didn't go out and nobody received it. Make a copy of the email, add the file again, and use the copy for this person."
      : `${n} emails didn't go out and nobody received them. Make a copy of the email, add the file again, and use the copy for these people.`,
} as const;

/** "Save as Gmail drafts": an unsubscribe does not remove a draft already made. */
export const DRAFTS_STAY = {
  title: "Your drafts stay in Gmail",
  body: "If someone unsubscribes after their draft was made, the draft is still there. Delete it before you press Send.",
} as const;

export const FOLLOWUPS_DRAFT_MODE = "Follow-ups only work when Vigor sends for you.";
/** Saving follow-ups changes only the ones not sent yet (owner ruling, Task 3 fix round 1). */
export const FOLLOWUP_LOCK = "Follow-ups already sent stay as they were. Changes apply to the ones not sent yet.";

const joinAnd = (parts: string[]) =>
  parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;

/** "Follow-ups: day 3 (Gentle nudge) and day 7 (Case study share). They stop when someone replies." */
export function followupLine(steps: readonly { delayDays: number; templateName: string }[]): string {
  if (steps.length === 0) return "No follow-ups. Vigor can email people again in the same thread if they don't reply.";
  const list = joinAnd(steps.map((s) => `day ${s.delayDays} (${s.templateName})`));
  return steps.length === 1
    ? `Follow-up: ${list}. It stops when someone replies.`
    : `Follow-ups: ${list}. They stop when someone replies.`;
}

/** "09:30" -> "9:30 AM"; the window's ends "00:00" and "24:00" read "midnight". */
function clock(t: string): string {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  if ((h === 0 || h === 24) && m === 0) return "midnight";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

/** The campaign's sending hours as a sentence: "Sends 9:00 AM to 5:00 PM (New York), Mon to Fri". */
export function sendingHours(c: WindowConfig): string {
  if (isAlwaysOpen(c)) return "Sends any time, every day";
  return `Sends ${clock(c.window_start)} to ${clock(c.window_end)} (${tzLabel(c.timezone)}), ${dayList(c.send_days)}`;
}

/** The sending hours as a phrase for a sentence: "between 9:00 AM and 5:00 PM (IST), Mon to Fri", or "any time". */
export function sendingHoursPhrase(c: WindowConfig): string {
  if (isAlwaysOpen(c)) return "any time";
  return `between ${clock(c.window_start)} and ${clock(c.window_end)} (${tzLabel(c.timezone)}), ${dayList(c.send_days)}`;
}

/** The small facts under a campaign's status sentence, shown only when non-zero. */
export const CAMPAIGN_FACT = {
  replied: (n: number) => `${n} replied`,
  attention: (n: number) => `${n} ${n === 1 ? "needs" : "need"} a look`,
  stopped: (n: number) => `${n} unsubscribed or bounced`,
  attentionSummary: (n: number) => `${n} ${n === 1 ? "email needs" : "emails need"} a look`,
} as const;
