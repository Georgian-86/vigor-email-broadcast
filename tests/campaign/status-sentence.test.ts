import { describe, expect, it } from "vitest";
import { campaignStatusSentence, sendGapSeconds, type StatusSentenceCampaign } from "@/lib/campaign/status-sentence";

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
    expect(campaignStatusSentence(base, counts, "ok", INSIDE)).toEqual({
      text: "Sending now. 3 of 6 emails sent. The rest go out about 1 every 30 seconds.",
      tone: "info",
    });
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

  it("completed in draft mode", () => {
    const c = { ...base, status: "completed" as const, mode: "draft" as const };
    expect(campaignStatusSentence(c, { drafted: 4 }, "ok", INSIDE)).toEqual({
      text: "Finished. 4 drafts are waiting in your Gmail. Send them from Gmail.",
      tone: "success",
    });
  });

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
