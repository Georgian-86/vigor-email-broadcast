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
