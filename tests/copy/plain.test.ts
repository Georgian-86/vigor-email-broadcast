import { describe, expect, it } from "vitest";
import {
  ATTACHMENT_FAILURE,
  CAMPAIGN_FACT,
  DRAFTS_STAY,
  FAILURE_REASON,
  failureReason,
  followupLine,
  sendingHours,
  CAMPAIGN_STATUS,
  CONTACT_STATUS,
  GLOSSARY_TOOLTIP,
  IST_NOTE,
  MAILBOX_STATUS,
  MESSAGE_STATUS,
  MODE,
  TEST_MODE,
  UNKNOWN_ACK,
  WARMUP_HELP,
  warmupDay,
  warmupWeek,
} from "@/lib/copy/plain";
import { RAMP, dailyCap } from "@/lib/engine/pacing";
import type { CampaignMode, CampaignStatus, ContactStatus, MailboxStatus, MessageStatus } from "@/lib/db/types";

// Every enum value, spelled out: adding one to the DB type without a label fails typecheck here.
const MESSAGE_VALUES: Record<MessageStatus, true> = {
  queued: true, sending: true, sent: true, drafted: true, failed: true, cancelled: true, unknown: true,
};
const CAMPAIGN_VALUES: Record<CampaignStatus, true> = {
  draft: true, scheduled: true, running: true, paused: true, completed: true, cancelled: true,
};
const MODE_VALUES: Record<CampaignMode, true> = { send: true, draft: true };
const CONTACT_VALUES: Record<ContactStatus, true> = {
  new: true, contacted: true, replied: true, bounced: true, unsubscribed: true,
};
const MAILBOX_VALUES: Record<MailboxStatus, true> = { warming: true, active: true, paused: true };

const RAW = /unknown|drafted|claimed|step_no|queued/i;

describe("plain copy: every status has a plain label", () => {
  it("message statuses have a label and help, and no raw enum leaks", () => {
    for (const s of Object.keys(MESSAGE_VALUES) as MessageStatus[]) {
      expect(MESSAGE_STATUS[s].label.length).toBeGreaterThan(0);
      expect(MESSAGE_STATUS[s].help.length).toBeGreaterThan(0);
      expect(MESSAGE_STATUS[s].label).not.toMatch(RAW);
    }
  });
  it("campaign statuses, modes, contacts and mailboxes have labels without raw enums", () => {
    for (const s of Object.keys(CAMPAIGN_VALUES) as CampaignStatus[]) expect(CAMPAIGN_STATUS[s]).not.toMatch(RAW);
    for (const m of Object.keys(MODE_VALUES) as CampaignMode[]) {
      expect(MODE[m].label).not.toMatch(RAW);
      expect(MODE[m].help.length).toBeGreaterThan(0);
    }
    for (const s of Object.keys(CONTACT_VALUES) as ContactStatus[]) expect(CONTACT_STATUS[s]).not.toMatch(RAW);
    for (const s of Object.keys(MAILBOX_VALUES) as MailboxStatus[]) expect(MAILBOX_STATUS[s]).not.toMatch(RAW);
  });
  it("uses the exact words from the plan", () => {
    expect(MESSAGE_STATUS.unknown).toEqual({
      label: "Check Gmail",
      help: "We couldn't confirm this went out. Look in your Gmail Sent folder before emailing this person again.",
    });
    expect(MESSAGE_STATUS.failed.label).toBe("Didn't send");
    expect(MESSAGE_STATUS.drafted.label).toBe("In Gmail drafts");
    expect(CAMPAIGN_STATUS).toEqual({
      draft: "Not started",
      scheduled: "Scheduled",
      running: "Sending",
      paused: "Paused",
      completed: "Finished",
      cancelled: "Stopped",
    });
    expect(MODE.send.label).toBe("Send for me");
    expect(MODE.draft.label).toBe("Save as Gmail drafts");
    expect(MAILBOX_STATUS).toEqual({ warming: "Building up", active: "Ready", paused: "Paused" });
    expect(TEST_MODE.title).toBe("Test mode: no real emails go out here");
    expect(IST_NOTE).toBe("Times are India time (IST).");
    expect(CONTACT_STATUS.new).toBe("Not emailed yet");
    expect(GLOSSARY_TOOLTIP.doNotEmailList).toBe("People and companies Vigor will never email.");
  });
  it("never mentions a footer, an unsubscribe header or opens", () => {
    const all = JSON.stringify({ MESSAGE_STATUS, CAMPAIGN_STATUS, MODE, MAILBOX_STATUS, TEST_MODE, CONTACT_STATUS, GLOSSARY_TOOLTIP, UNKNOWN_ACK });
    expect(all).not.toMatch(/footer|list-unsubscribe|opened|opens|clicked|clicks/i);
  });
});

describe("UNKNOWN_ACK", () => {
  it("names the count in the title", () => {
    expect(UNKNOWN_ACK.title(3)).toBe("Gmail didn't confirm the last email to 3 of the people you picked");
    expect(UNKNOWN_ACK.checkbox).toBe("I checked. Email them again anyway.");
    expect(UNKNOWN_ACK.tag).toBe("Check Gmail first");
  });
  it("reads naturally for one person", () => {
    expect(UNKNOWN_ACK.title(1)).toBe("Gmail didn't confirm the last email to one person you picked");
    expect(UNKNOWN_ACK.title(2)).toBe("Gmail didn't confirm the last email to 2 of the people you picked");
  });
});

describe("warmupDay (Mailboxes: \"Building up · day {n}\")", () => {
  const now = new Date("2026-12-15T06:00:00Z");
  const startedDaysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString().slice(0, 10);
  it("is 1-based: the start day is day 1, nine days in is day 10", () => {
    expect(warmupDay(startedDaysAgo(0), now)).toBe(1);
    expect(warmupDay(startedDaysAgo(9), now)).toBe(10);
    expect(warmupDay(null, now)).toBe(1);
    expect(warmupDay("not a date", now)).toBe(1);
  });
  it("a start date in the future still reads day 1", () => {
    expect(warmupDay(startedDaysAgo(-3), now)).toBe(1);
  });
  it("agrees with warmupWeek: days 1-7 are week 1", () => {
    for (let d = 0; d < 30; d++) {
      const s = startedDaysAgo(d);
      expect(warmupWeek(s, now)).toBe(Math.floor((warmupDay(s, now) - 1) / 7) + 1);
    }
  });
});

describe("WARMUP_HELP follows the engine's ramp", () => {
  it("lists the ramp and this week's cap for weeks 1 to 3", () => {
    const ramp = RAMP.slice(0, -1).map(String).join(", then ") + `, then ${RAMP[RAMP.length - 1]}`;
    for (let week = 1; week < RAMP.length; week++) {
      const text = WARMUP_HELP(RAMP[week - 1], week);
      expect(text).toBe(
        `Your Gmail is new to sending, so the daily limit grows each week: ${ramp}. This week: ${RAMP[week - 1]} a day.`,
      );
    }
  });
  it("says the full limit from week 4 on", () => {
    expect(WARMUP_HELP(RAMP[RAMP.length - 1], RAMP.length)).toBe(`Your daily limit is ${RAMP[RAMP.length - 1]}.`);
    expect(WARMUP_HELP(100, 9)).toBe("Your daily limit is 100.");
  });
});

describe("warmupWeek converts the engine's 0-based whole weeks to WARMUP_HELP's 1-based week", () => {
  const now = new Date("2026-12-15T06:00:00Z");
  const startedDaysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString().slice(0, 10);

  it("pins the conversion: days 0-6 are week 1, day 7 is week 2, day 9 is week 2", () => {
    expect(warmupWeek(startedDaysAgo(0), now)).toBe(1);
    expect(warmupWeek(startedDaysAgo(6), now)).toBe(1);
    expect(warmupWeek(startedDaysAgo(7), now)).toBe(2);
    expect(warmupWeek(startedDaysAgo(9), now)).toBe(2);
    expect(warmupWeek(startedDaysAgo(21), now)).toBe(4);
    expect(warmupWeek(null, now)).toBe(1);
  });

  it("agrees with the engine's dailyCap every day of the ramp, so the help text names today's cap", () => {
    for (let d = 0; d < 40; d++) {
      const started = startedDaysAgo(d);
      const cap = dailyCap({ status: "warming", max_daily: 100, warmup_started_on: started }, now);
      const week = warmupWeek(started, now);
      expect(RAMP[Math.min(week, RAMP.length) - 1]).toBe(cap);
      const text = WARMUP_HELP(cap, week);
      expect(text).toContain(week >= RAMP.length ? `Your daily limit is ${cap}.` : `This week: ${cap} a day.`);
    }
  });
});

describe("Task 3: campaign page copy", () => {
  it("failureReason maps engine codes to plain reasons, never showing the code", () => {
    expect(failureReason("failed", "gmail_400:invalidArgument")).toBe("Gmail rejected this email.");
    expect(failureReason("failed", "gmail_403:forbidden")).toBe("Gmail rejected this email.");
    expect(failureReason("unknown", "gmail_ambiguous:503")).toBe("Gmail didn't confirm it. Check your Sent folder.");
    expect(failureReason("unknown", "gmail_ambiguous:no_status")).toBe("Gmail didn't confirm it. Check your Sent folder.");
    // A stale `sending` row turned `unknown` by the sweeper has no error code: still "check Sent".
    expect(failureReason("unknown", null)).toBe("Gmail didn't confirm it. Check your Sent folder.");
    // Fix round 1: a failed email was never handed over, so it never reads "check Sent". Only
    // 400/403/404-type refusals read "rejected"; rate limits and 5xx read "didn't go out".
    expect(failureReason("failed", "gmail_503:backendError")).toBe("It didn't go out.");
    expect(failureReason("failed", "gmail_429:rateLimitExceeded")).toBe("It didn't go out.");
    expect(failureReason("failed", "gmail_404:notFound")).toBe("Gmail rejected this email.");
    expect(failureReason("failed", "timeout after send")).toBe("It didn't go out.");
    expect(failureReason("failed", "attachment_unavailable")).toBe("A file on the email couldn't be read.");
    expect(failureReason("failed", "gmail_rate_limited")).toBe("It didn't go out.");
    expect(failureReason("failed", null)).toBe("It didn't go out.");
  });

  it("an unconfirmed email is never described as not sent (at-most-once: it may have been delivered)", () => {
    for (const err of [null, "attachment_unavailable", "gmail_400:x", "whatever"]) {
      expect(failureReason("unknown", err)).toBe(FAILURE_REASON.unconfirmed);
    }
  });

  it("attachment failure says nobody received them and how to fix it", () => {
    expect(ATTACHMENT_FAILURE.title).toBe("A file on this email couldn't be read");
    expect(ATTACHMENT_FAILURE.body(3)).toBe(
      "3 emails didn't go out and nobody received them. Make a copy of the email, add the file again, and use the copy for these people.",
    );
    expect(ATTACHMENT_FAILURE.body(1)).toBe(
      "1 email didn't go out and nobody received it. Make a copy of the email, add the file again, and use the copy for this person.",
    );
  });

  it("the Gmail drafts warning keeps the unsubscribe caveat", () => {
    expect(DRAFTS_STAY.title).toBe("Your drafts stay in Gmail");
    expect(DRAFTS_STAY.body).toBe(
      "If someone unsubscribes after their draft was made, the draft is still there. Delete it before you press Send.",
    );
  });

  it("followupLine lists each step's day and email", () => {
    expect(
      followupLine([
        { delayDays: 3, templateName: "Gentle nudge" },
        { delayDays: 7, templateName: "Case study share" },
      ]),
    ).toBe("Follow-ups: day 3 (Gentle nudge) and day 7 (Case study share). They stop when someone replies.");
    expect(followupLine([{ delayDays: 1, templateName: "A" }, { delayDays: 3, templateName: "B" }, { delayDays: 7, templateName: "C" }])).toBe(
      "Follow-ups: day 1 (A), day 3 (B) and day 7 (C). They stop when someone replies.",
    );
    expect(followupLine([{ delayDays: 2, templateName: "A" }])).toBe("Follow-up: day 2 (A). It stops when someone replies.");
    expect(followupLine([])).toBe("No follow-ups. Vigor can email people again in the same thread if they don't reply.");
  });

  it("sendingHours reads the window as a sentence", () => {
    const w = { timezone: "America/New_York", window_start: "09:00", window_end: "17:00", send_days: [1, 2, 3, 4, 5] };
    expect(sendingHours(w)).toBe("Sends 9:00 AM to 5:00 PM (New York), Mon to Fri");
    expect(sendingHours({ ...w, timezone: "Asia/Kolkata", window_start: "09:30", window_end: "24:00" })).toBe(
      "Sends 9:30 AM to midnight (IST), Mon to Fri",
    );
    expect(sendingHours({ timezone: "Asia/Kolkata", window_start: "00:00", window_end: "24:00", send_days: [1, 2, 3, 4, 5, 6, 7] })).toBe(
      "Sends any time, every day",
    );
  });

  it("campaign facts are plain counts", () => {
    expect(CAMPAIGN_FACT.replied(2)).toBe("2 replied");
    expect(CAMPAIGN_FACT.attention(1)).toBe("1 needs a look");
    expect(CAMPAIGN_FACT.attention(3)).toBe("3 need a look");
    expect(CAMPAIGN_FACT.stopped(4)).toBe("4 unsubscribed or bounced");
    expect(CAMPAIGN_FACT.attentionSummary(1)).toBe("1 email needs a look");
    expect(CAMPAIGN_FACT.attentionSummary(2)).toBe("2 emails need a look");
  });
});
