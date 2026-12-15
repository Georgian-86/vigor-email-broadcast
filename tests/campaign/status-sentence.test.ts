import { describe, expect, it } from "vitest";
import { campaignStatusSentence, progressTotal, progressUnit, sendGapSeconds, type StatusSentenceCampaign } from "@/lib/campaign/status-sentence";

// Tue 15 Dec 2026, 11:30 IST: inside a 09:00-17:00 IST, Mon-Fri window.
const INSIDE = new Date("2026-12-15T06:00:00Z");
// Tue 15 Dec 2026, 18:30 IST: after the window closed.
const OUTSIDE = new Date("2026-12-15T13:00:00Z");

const base: StatusSentenceCampaign = {
  status: "running",
  mode: "send",
  start_at: new Date("2026-12-14T03:30:00Z"),
  timezone: "Asia/Kolkata",
  window_start: "09:00",
  window_end: "17:00",
  send_days: [1, 2, 3, 4, 5],
  mailbox: { min_gap_s: 25, max_gap_s: 30 },
};
const counts = { sent: 3, failed: 1, queued: 2 };

describe("campaignStatusSentence", () => {
  it("gap: the midpoint of the mailbox's 25-30 s gap plus up to 5 s tick latency reads 30 seconds", () => {
    expect(sendGapSeconds({ min_gap_s: 25, max_gap_s: 30 })).toBe(30);
    expect(sendGapSeconds({ min_gap_s: 55, max_gap_s: 60 })).toBe(60);
  });

  it("running inside sending hours", () => {
    expect(campaignStatusSentence(base, { sent: 3, queued: 3 }, "ok", INSIDE)).toEqual({
      text: "Sending now. 3 of 6 emails sent. The rest go out about 1 every 30 seconds.",
      tone: "info",
    });
  });

  it("fix round 1: a failed email is never 'the rest'; only the waiting ones are", () => {
    expect(campaignStatusSentence(base, counts, "ok", INSIDE).text).toBe(
      "Sending now. 3 of 6 emails sent. The other 2 go out about 1 every 30 seconds.",
    );
    expect(campaignStatusSentence(base, { sent: 3, sending: 1, queued: 1 }, "ok", INSIDE).text).toBe(
      "Sending now. 3 of 5 emails sent. The rest go out about 1 every 30 seconds.",
    );
  });

  it("fix round 1: running with failed and cancelled: cancelled leaves the total, nothing waiting means no pace", () => {
    expect(campaignStatusSentence(base, { sent: 3, failed: 1, cancelled: 2, queued: 1 }, "ok", INSIDE).text).toBe(
      "Sending now. 3 of 5 emails sent. The other 1 goes out about 1 every 30 seconds.",
    );
    expect(campaignStatusSentence(base, { sent: 3, failed: 1, cancelled: 2 }, "ok", INSIDE).text).toBe(
      "Sending now. 3 of 4 emails sent.",
    );
    expect(campaignStatusSentence(base, { sent: 3, cancelled: 1, queued: 2 }, "ok", OUTSIDE).text).toBe(
      "Taking a break until tomorrow at 9:00 AM. 3 of 5 emails sent so far.",
    );
    expect(campaignStatusSentence({ ...base, status: "paused" }, { sent: 3, cancelled: 1, queued: 2 }, "ok", INSIDE).text).toBe(
      "Paused. 3 of 5 emails sent. Press Resume sending to carry on.",
    );
    expect(campaignStatusSentence({ ...base, status: "completed" }, { sent: 3, cancelled: 1 }, "ok", INSIDE).text).toBe(
      "Finished. All 3 emails were sent.",
    );
  });

  it("fix round 1: draft mode leaves cancelled out the same way", () => {
    const d = { ...base, mode: "draft" as const };
    expect(campaignStatusSentence(d, { drafted: 2, cancelled: 1, queued: 1 }, "ok", INSIDE).text).toBe(
      "Making Gmail drafts. 2 of 3 drafts made.",
    );
    expect(campaignStatusSentence({ ...d, status: "completed" }, { drafted: 2, cancelled: 1 }, "ok", INSIDE).text).toBe(
      "Finished. All 2 drafts are in your Gmail Drafts folder.",
    );
  });

  it("fix round 1: stopped counts only waiting and cancelled as won't be sent, and flags unconfirmed", () => {
    const c = { ...base, status: "cancelled" as const };
    expect(campaignStatusSentence(c, { sent: 3, failed: 1, unknown: 2, cancelled: 2, queued: 1 }, "ok", INSIDE).text).toBe(
      "Stopped. 3 of 9 emails were sent. 3 won't be sent. 2 weren't confirmed. Check your Sent folder.",
    );
    expect(campaignStatusSentence(c, { sent: 3, unknown: 1, cancelled: 2 }, "ok", INSIDE).text).toBe(
      "Stopped. 3 of 6 emails were sent. 2 won't be sent. 1 wasn't confirmed. Check your Sent folder.",
    );
    expect(campaignStatusSentence(c, { sent: 3, failed: 1 }, "ok", INSIDE).text).toBe("Stopped. 3 of 4 emails were sent.");
  });

  it("fix round 2: a sending email was not cancelled, so it may still go out, never 'won't be sent'", () => {
    const c = { ...base, status: "cancelled" as const };
    expect(campaignStatusSentence(c, { sent: 3, sending: 1, cancelled: 2 }, "ok", INSIDE).text).toBe(
      "Stopped. 3 of 6 emails were sent. 2 won't be sent. 1 may still go out. Check your Sent folder.",
    );
    expect(campaignStatusSentence(c, { sent: 1, sending: 2, cancelled: 1, queued: 1 }, "ok", INSIDE).text).toBe(
      "Stopped. 1 of 5 emails were sent. 2 won't be sent. 2 may still go out. Check your Sent folder.",
    );
    // Sending and unconfirmed together: one clause.
    expect(campaignStatusSentence(c, { sent: 3, sending: 1, unknown: 1, cancelled: 2 }, "ok", INSIDE).text).toBe(
      "Stopped. 3 of 7 emails were sent. 2 won't be sent. 2 weren't confirmed. Check your Sent folder.",
    );
  });

  it("fix round 2: every email cancelled but not stopped falls back to the people count, never 0 of 0", () => {
    const c = { ...base, contacts: 4 };
    const all = { cancelled: 4 };
    expect(campaignStatusSentence({ ...c, status: "scheduled", start_at: new Date("2026-12-16T04:30:00Z") }, all, "ok", INSIDE).text).toBe(
      "Starts tomorrow at 10:00 AM. 4 emails are ready to go.",
    );
    expect(campaignStatusSentence({ ...c, status: "paused" }, all, "ok", INSIDE).text).toBe(
      "Paused. 0 of 4 emails sent. Press Resume sending to carry on.",
    );
    for (const status of ["scheduled", "running", "paused", "completed"] as const) {
      const text = campaignStatusSentence({ ...c, status }, all, "ok", INSIDE).text;
      expect(text).not.toMatch(/\b0 of 0\b|\b0 emails are ready/);
    }
  });

  it("the gap comes from the mailbox, not a constant", () => {
    const slow = { ...base, mailbox: { min_gap_s: 55, max_gap_s: 60 } };
    expect(campaignStatusSentence(slow, counts, "ok", INSIDE).text).toContain("about 1 every 60 seconds");
  });

  it("running outside sending hours names the next start in IST", () => {
    expect(campaignStatusSentence(base, counts, "ok", OUTSIDE)).toEqual({
      text: "Taking a break until tomorrow at 9:00 AM. 3 of 6 emails sent so far.",
      tone: "info",
    });
  });

  it("without the mailbox's gap (a teammate's mailbox the viewer cannot see) it names no pace", () => {
    const hidden = { ...base, mailbox: { min_gap_s: 0, max_gap_s: 0 } };
    expect(campaignStatusSentence(hidden, counts, "ok", INSIDE).text).toBe("Sending now. 3 of 6 emails sent.");
  });

  it("running but at the daily limit", () => {
    expect(campaignStatusSentence(base, counts, "ok", INSIDE, { sent: 40, cap: 40 })).toEqual({
      text: "Today's limit is reached (40 emails). Sending carries on tomorrow at 9:00 AM.",
      tone: "info",
    });
    // Under the limit it is still sending.
    expect(campaignStatusSentence(base, counts, "ok", INSIDE, { sent: 39, cap: 40 }).text).toMatch(/^Sending now\./);
  });

  it("scheduled", () => {
    const c = { ...base, status: "scheduled" as const, start_at: new Date("2026-12-16T04:30:00Z") };
    expect(campaignStatusSentence(c, { queued: 6 }, "ok", INSIDE)).toEqual({
      text: "Starts tomorrow at 10:00 AM. 6 emails are ready to go.",
      tone: "info",
    });
  });

  it("paused", () => {
    expect(campaignStatusSentence({ ...base, status: "paused" }, counts, "ok", INSIDE)).toEqual({
      text: "Paused. 3 of 6 emails sent. Press Resume sending to carry on.",
      tone: "neutral",
    });
  });

  it("completed in send mode: all sent, or some not", () => {
    const done = { ...base, status: "completed" as const };
    expect(campaignStatusSentence(done, { sent: 6 }, "ok", INSIDE)).toEqual({
      text: "Finished. All 6 emails were sent.",
      tone: "success",
    });
    expect(campaignStatusSentence(done, { sent: 5, failed: 1 }, "ok", INSIDE).text).toBe(
      "Finished. 5 of 6 emails were sent.",
    );
  });

  it("completed in send mode with one email reads singular", () => {
    const done = { ...base, status: "completed" as const };
    expect(campaignStatusSentence(done, { sent: 1 }, "ok", INSIDE).text).toBe("Finished. Your 1 email was sent.");
    expect(campaignStatusSentence(done, { sent: 0, failed: 1 }, "ok", INSIDE).text).toBe(
      "Finished. 0 of 1 email was sent.",
    );
  });

  it("singular counts elsewhere", () => {
    const c = { ...base, status: "cancelled" as const };
    expect(campaignStatusSentence(c, { sent: 0, cancelled: 1 }, "ok", INSIDE).text).toBe(
      "Stopped. 0 of 1 email was sent. The other 1 won't be sent.",
    );
    expect(campaignStatusSentence(base, { sent: 0, queued: 1 }, "not_connected", INSIDE).text).toBe(
      "On hold. Connect your Gmail so the 1 waiting email can go out.",
    );
    expect(campaignStatusSentence({ ...base, status: "scheduled" }, { queued: 1 }, "ok", INSIDE).text).toMatch(
      /1 email is ready to go\.$/,
    );
  });

});

describe("draft mode (Save as Gmail drafts) counts drafts, never sends", () => {
  const drafts = { ...base, mode: "draft" as const };
  const dcounts = { drafted: 2, queued: 3 };

  it("running inside hours", () => {
    expect(campaignStatusSentence(drafts, dcounts, "ok", INSIDE)).toEqual({
      text: "Making Gmail drafts. 2 of 5 drafts made.",
      tone: "info",
    });
  });

  it("running outside hours", () => {
    expect(campaignStatusSentence(drafts, dcounts, "ok", OUTSIDE).text).toBe(
      "Taking a break until tomorrow at 9:00 AM. 2 of 5 drafts made so far.",
    );
  });

  it("running at the daily limit", () => {
    expect(campaignStatusSentence(drafts, dcounts, "ok", INSIDE, { sent: 40, cap: 40 }).text).toBe(
      "Today's limit is reached (40 drafts). Drafts carry on tomorrow at 9:00 AM.",
    );
  });

  it("scheduled keeps its wording (it does not mention sending)", () => {
    const c = { ...drafts, status: "scheduled" as const, start_at: new Date("2026-12-16T04:30:00Z") };
    expect(campaignStatusSentence(c, { queued: 5 }, "ok", INSIDE).text).toBe(
      "Starts tomorrow at 10:00 AM. 5 emails are ready to go.",
    );
  });

  it("paused", () => {
    expect(campaignStatusSentence({ ...drafts, status: "paused" }, dcounts, "ok", INSIDE)).toEqual({
      text: "Paused. 2 of 5 drafts made. No more will be made until you resume.",
      tone: "neutral",
    });
  });

  it("cancelled", () => {
    expect(campaignStatusSentence({ ...drafts, status: "cancelled" }, { drafted: 2, cancelled: 3 }, "ok", INSIDE)).toEqual({
      text: "Stopped. 2 of 5 drafts were made.",
      tone: "neutral",
    });
  });

  it("completed: all, or the one draft", () => {
    const c = { ...drafts, status: "completed" as const };
    expect(campaignStatusSentence(c, { drafted: 4 }, "ok", INSIDE)).toEqual({
      text: "Finished. All 4 drafts are in your Gmail Drafts folder.",
      tone: "success",
    });
    expect(campaignStatusSentence(c, { drafted: 1 }, "ok", INSIDE).text).toBe(
      "Finished. Your draft is in your Gmail Drafts folder.",
    );
    expect(campaignStatusSentence(c, { drafted: 3, failed: 1 }, "ok", INSIDE).text).toBe(
      "Finished. 3 of 4 drafts are in your Gmail Drafts folder.",
    );
  });

  it("on hold while Gmail is not connected", () => {
    expect(campaignStatusSentence(drafts, dcounts, "needs_reconnect", INSIDE)).toEqual({
      text: "On hold. Connect your Gmail so the 3 waiting drafts can be made.",
      tone: "warning",
    });
  });

  it("progressUnit names what the meter counts", () => {
    expect(progressUnit("draft")).toBe("drafts made");
    expect(progressUnit("send")).toBe("sent");
  });
});

describe("campaignStatusSentence (continued)", () => {

  it("cancelled", () => {
    const c = { ...base, status: "cancelled" as const };
    expect(campaignStatusSentence(c, { sent: 3, cancelled: 3 }, "ok", INSIDE)).toEqual({
      text: "Stopped. 3 of 6 emails were sent. The other 3 won't be sent.",
      tone: "neutral",
    });
  });

  it("Gmail blocks sending: on hold, for not connected and signed out", () => {
    for (const access of ["not_connected", "needs_reconnect"] as const) {
      expect(campaignStatusSentence(base, counts, access, INSIDE)).toEqual({
        text: "On hold. Connect your Gmail so the 2 waiting emails can go out.",
        tone: "warning",
      });
    }
    // Missing read access only stops follow-ups, not the first emails.
    expect(campaignStatusSentence(base, counts, "no_readonly", INSIDE).text).toMatch(/^Sending now\./);
  });

  it("falls back to the contact count before any email exists", () => {
    const c = { ...base, status: "scheduled" as const, start_at: new Date("2026-12-16T04:30:00Z"), contacts: 5 };
    expect(campaignStatusSentence(c, {}, "ok", INSIDE).text).toBe("Starts tomorrow at 10:00 AM. 5 emails are ready to go.");
  });
});

describe("progressTotal: the bar's total matches the sentence's", () => {
  it("leaves cancelled out, except on a stopped campaign", () => {
    expect(progressTotal({ status: "running", messages: 6, cancelled: 2 })).toBe(4);
    expect(progressTotal({ status: "completed", messages: 4, cancelled: 1 })).toBe(3);
    expect(progressTotal({ status: "cancelled", messages: 6, cancelled: 2 })).toBe(6);
  });

  it("agrees with the sentence's 'of N'", () => {
    const counts = { sent: 3, failed: 1, cancelled: 2, queued: 1 };
    const total = progressTotal({ status: "running", messages: 7, cancelled: 2 });
    expect(campaignStatusSentence(base, counts, "ok", INSIDE).text).toContain(`3 of ${total} emails sent`);
  });
});
