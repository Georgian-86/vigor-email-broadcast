import { describe, expect, it } from "vitest";
import { campaignStatusSentence, shownCampaignStatus, type StatusSentenceInput } from "@/lib/campaign/status-sentence";

// Tue 15 Dec 2026, 14:43 IST.
const now = new Date("2026-12-15T09:13:00Z");
const base: StatusSentenceInput = {
  status: "running",
  mode: "send",
  start_at: null,
  timezone: "Asia/Kolkata",
  window_start: "00:00",
  window_end: "24:00",
  send_days: [1, 2, 3, 4, 5, 6, 7],
  counts: { sent: 3, queued: 14 },
  mailbox: { min_gap_s: 25, max_gap_s: 30 },
};
const say = (over: Partial<StatusSentenceInput>, access: "ok" | "not_connected" = "ok") =>
  campaignStatusSentence({ ...base, ...over }, access, now).text;

describe("campaignStatusSentence", () => {
  it("running inside sending hours, with the mailbox's real spacing", () => {
    expect(say({})).toBe("Sending now. 3 of 17 emails sent, 14 still to go, about 1 every 30 seconds.");
  });
  it("running outside sending hours says when it carries on", () => {
    expect(say({ window_start: "09:00", window_end: "12:00", send_days: [1, 2, 3, 4, 5] })).toBe(
      "Taking a break until tomorrow at 9:00 AM. 3 of 17 emails sent so far.",
    );
  });
  it("scheduled for later", () => {
    expect(say({ status: "scheduled", start_at: new Date("2026-12-16T04:30:00Z"), counts: { queued: 12 } })).toBe(
      "Starts tomorrow at 10:00 AM. 12 emails ready to go.",
    );
  });
  it("paused", () => {
    expect(say({ status: "paused" })).toBe("Paused. 3 of 17 emails sent. Press Resume sending to carry on.");
  });
  it("finished: all sent, some not sent, and drafts", () => {
    expect(say({ status: "completed", counts: { sent: 5 } })).toBe("Finished. All 5 emails were sent.");
    expect(say({ status: "completed", counts: { sent: 4, failed: 1 } })).toBe("Finished. 4 of 5 emails were sent.");
    expect(say({ status: "completed", mode: "draft", counts: { drafted: 2 } })).toBe(
      "Finished. 2 drafts are waiting in your Gmail. Send them from Gmail.",
    );
    const done = campaignStatusSentence({ ...base, status: "completed", counts: { sent: 5 } }, "ok", now);
    expect(done.tone).toBe("success");
  });
  it("stopped", () => {
    expect(say({ status: "cancelled", counts: { sent: 3, cancelled: 4 } })).toBe(
      "Stopped. 3 of 7 emails sent. The other 4 won't be sent.",
    );
  });
  it("on hold when Gmail is not connected", () => {
    expect(say({}, "not_connected")).toBe("On hold. Connect your Gmail so the 14 emails waiting can go out.");
  });
});

describe("shownCampaignStatus", () => {
  const now = new Date("2027-01-04T10:00:00Z");
  it("shows Sending once a scheduled campaign's start has passed", () => {
    expect(shownCampaignStatus("scheduled", new Date("2027-01-04T09:59:00Z"), now)).toBe("running");
    expect(shownCampaignStatus("scheduled", null, now)).toBe("running");
  });
  it("keeps Scheduled for a future start and leaves other statuses alone", () => {
    expect(shownCampaignStatus("scheduled", new Date("2027-01-05T09:00:00Z"), now)).toBe("scheduled");
    expect(shownCampaignStatus("paused", null, now)).toBe("paused");
  });
});
