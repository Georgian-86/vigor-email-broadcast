import type { CampaignMode, CampaignStatus, MessageStatus } from "@/lib/db/types";
import { RAMP } from "@/lib/engine/pacing";

/**
 * Plain words for everything a rep reads (simple-UI plan, Ruling 1). Internal status names and
 * error codes never reach the screen outside "Show details"; this file is the one place to change them.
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

/** Why the daily limit is what it is, from the engine's own ramp (never a copy of it). */
export function WARMUP_HELP(capToday: number, week: number): string {
  if (week > RAMP.length) return `Your daily limit is ${RAMP[RAMP.length - 1]}.`;
  return `Your Gmail is new to sending, so the daily limit grows each week: ${RAMP.slice(0, -1).join(", then ")}, then ${RAMP[RAMP.length - 1]}. This week: ${capToday} a day.`;
}

export const TEST_MODE = {
  title: "Test mode: no real emails go out here",
  body: "Everything works as normal, but nothing reaches anyone's inbox. Real sending happens only in the live app.",
} as const;

export const IST_NOTE = "Times are India time (IST).";

export const GLOSSARY_TOOLTIP = {
  followup: "A short extra email in the same thread, sent only if they haven't replied.",
  doNotEmail: "People and companies Vigor will never email.",
  dailyLimit: "The most emails your Gmail sends in one day, to keep it out of spam.",
} as const;

/** Plain reason for a message that needs a look; the raw code stays in "Show details". */
export function FAILURE_REASON(error: string | null): string {
  if (!error) return "It didn't go out.";
  if (error.startsWith("attachment_")) return "A file on the email couldn't be read.";
  if (error.startsWith("gmail_ambiguous") || error.startsWith("gmail_5") || error.includes("timeout")) {
    return "Gmail didn't confirm it. Check your Sent folder.";
  }
  if (error.startsWith("gmail_4") || error.startsWith("gmail_")) return "Gmail rejected this email.";
  return "It didn't go out.";
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const people = (n: number) => plural(n, "person", "people");
