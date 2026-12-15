import { describe, expect, it } from "vitest";
import {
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
