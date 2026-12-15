import type { CampaignMode, CampaignStatus, ContactStatus, MailboxStatus, MessageStatus } from "@/lib/db/types";
import { RAMP } from "@/lib/engine/pacing";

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
  if (!warmupStartedOn) return 1;
  const started = Date.parse(`${warmupStartedOn.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(started)) return 1;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = Math.max(0, Math.floor((today - started) / 86_400_000));
  return Math.floor(days / 7) + 1;
}

/** The daily-limit help when a user owns several mailboxes: "of {cap}" is their total, not one limit. */
export function DAILY_LIMIT_TOTAL(capToday: number): string {
  return `Each of your Gmail accounts has its own daily limit. Together they can send ${capToday} today.`;
}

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
  title: (n: number) => `Gmail didn't confirm the last email to ${n} of the people you picked`,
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
