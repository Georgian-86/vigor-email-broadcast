import { describe, expect, it } from "vitest";
import { messageNote, queuedNote, recentLabel, windowSummary } from "@/lib/campaign/format";

const KOL_SEND_NOW = {
  timezone: "Asia/Kolkata",
  window_start: "00:00",
  window_end: "24:00",
  send_days: [1, 2, 3, 4, 5, 6, 7],
};
const NY_WORK = {
  timezone: "America/New_York",
  window_start: "09:00",
  window_end: "17:00",
  send_days: [1, 2, 3, 4, 5],
};

describe("windowSummary", () => {
  it("reads 'any time' for the Send now window", () => {
    expect(windowSummary(KOL_SEND_NOW)).toBe("any time");
    expect(windowSummary({ ...KOL_SEND_NOW, window_start: "00:00:00", window_end: "24:00:00" })).toBe("any time");
  });
  it("spells out a working-hours window", () => {
    expect(windowSummary(NY_WORK)).toBe("09:00 to 17:00 (New York), Mon to Fri");
    expect(windowSummary({ ...KOL_SEND_NOW, window_start: "05:00", window_end: "17:00" })).toBe(
      "05:00 to 17:00 (IST), every day",
    );
  });
});

describe("queuedNote", () => {
  // Mon 7 Dec 2026, 15:00 UTC = 10:00 New York.
  const now = new Date("2026-12-07T15:00:00Z");
  const base = { ...NY_WORK, status: "running", start_at: null as Date | null };

  it("paused waits for resume, whatever the window", () => {
    expect(queuedNote({ ...base, status: "paused" }, now)).toBe("Waiting for resume");
  });
  it("closed window waits for the window", () => {
    expect(queuedNote(base, new Date("2026-12-07T23:00:00Z"))).toBe("Waiting for the window");
    expect(queuedNote(base, new Date("2026-12-12T15:00:00Z"))).toBe("Waiting for the window"); // Saturday
  });
  it("open window sends about 25–35 seconds apart", () => {
    expect(queuedNote(base, now)).toBe("Sending about 25–35 seconds apart");
    expect(queuedNote({ ...base, status: "scheduled" }, now)).toBe("Sending about 25–35 seconds apart");
  });
  it("Send now is always sending, at any hour", () => {
    expect(queuedNote({ ...KOL_SEND_NOW, status: "running", start_at: null }, new Date("2026-12-06T18:30:00Z"))).toBe(
      "Sending about 25–35 seconds apart",
    );
  });
  it("a future start waits for the start", () => {
    expect(queuedNote({ ...base, status: "scheduled", start_at: new Date("2026-12-08T15:00:00Z") }, now)).toBe(
      "Waiting for the start",
    );
  });
  it("finished campaigns have nothing waiting", () => {
    expect(queuedNote({ ...base, status: "completed" }, now)).toBe("Nothing left to send");
    expect(queuedNote({ ...base, status: "cancelled" }, now)).toBe("Nothing left to send");
    expect(queuedNote({ ...base, status: "draft" }, now)).toBe("Not scheduled yet");
  });
  it("an unreadable window reads as waiting for the window", () => {
    expect(queuedNote({ ...base, timezone: "Mars/Olympus" }, now)).toBe("Waiting for the window");
  });
});

describe("Task 13 copy", () => {
  it("recentLabel says when and who, in whole days", () => {
    expect(recentLabel(0.2, "Maya Chen")).toBe("Contacted today by Maya Chen");
    expect(recentLabel(1.1, "You")).toBe("Contacted 1 day ago by You");
    expect(recentLabel(9.6, "Bob")).toBe("Contacted 10 days ago by Bob");
  });

  it("recentLabel names drafted and unknown messages for what they are (M3)", () => {
    expect(recentLabel(2, "Bob", "sent")).toBe("Contacted 2 days ago by Bob");
    expect(recentLabel(2, "Bob", "drafted")).toBe("Drafted in Gmail 2 days ago by Bob");
    expect(recentLabel(0, "You", "unknown")).toBe("May have been delivered today by You");
  });

  it("messageNote explains an attachment that could not be read (Task 14 review I2)", () => {
    expect(messageNote("attachment_unavailable")).toBe(
      "Not sent: an attachment is missing or damaged. Duplicate the template and upload the file again",
    );
  });

  it("messageNote explains the race guard", () => {
    expect(messageNote("race_duplicate")).toBe("This contact was emailed by another campaign after this message was queued");
    expect(messageNote("unknown_unacked")).toContain("may already have been delivered");
  });

  it("messageNote explains follow-up stops (Task 20)", () => {
    expect(messageNote("replied")).toBe("Contact replied");
    expect(messageNote("bounced")).toBe("Bounced");
    expect(messageNote("thread_missing")).toBe("The thread was deleted in Gmail");
    expect(messageNote("step_removed")).toBe("Follow-up removed");
    expect(messageNote("thread_mailbox_changed")).toBe("The first email went from another mailbox");
    expect(messageNote("followup_attachments")).toBe("The follow-up template has files");
    expect(messageNote("followup_draft_mode")).toBe("The campaign makes Gmail drafts");
    expect(messageNote("followup_message_id_unverified")).toBe("An earlier email is missing from the Gmail thread");
    expect(messageNote("race_newer_touch")).toBe("Emailed again by another campaign or round");
    expect(messageNote("predecessor_status:failed")).toBe("An earlier email was not sent");
    expect(messageNote("predecessor_status:unknown")).toBe("An earlier email was not confirmed");
    expect(messageNote("campaign_status:completed")).toBe("Campaign completed");
    expect(messageNote("campaign_contact_status:replied")).toBe("Contact replied");
  });
});
