import { describe, expect, it } from "vitest";
import { followupProgress, type ProgressMessage } from "@/lib/campaign/followup-progress";

// Mon 14 Dec 2026 08:35 UTC = 14:05 IST.
const S0 = new Date("2026-12-14T08:35:00Z");
const H = 3_600_000;
const sent = (step_no: number, at: Date): ProgressMessage => ({ step_no, status: "sent", sent_at: at, due_at: at, error: null });
const msg = (step_no: number, status: ProgressMessage["status"], error: string | null = null, due = S0): ProgressMessage => ({
  step_no,
  status,
  sent_at: null,
  due_at: due,
  error,
});
const DELAYS = [1, 3, 7, 9];
const base = { ccStatus: "active" as const, delays: DELAYS, mode: "send" as const };

describe("followupProgress", () => {
  it("first email queued, sent, and sent with no follow-ups", () => {
    expect(followupProgress({ ...base, messages: [msg(0, "queued")] })).toEqual({
      text: "First email queued for Mon 14 Dec 2026, 14:05 IST",
      tone: "neutral",
    });
    expect(followupProgress({ ...base, delays: [], messages: [sent(0, S0)] }).text).toBe(
      "First email sent Mon 14 Dec 2026, 14:05 IST",
    );
  });

  it("shows the next follow-up day before it is queued (step 0 + delay)", () => {
    expect(followupProgress({ ...base, messages: [sent(0, S0)] })).toEqual({
      text: "First email sent Mon 14 Dec 2026, 14:05 IST, next not before 15 Dec 2026",
      tone: "neutral",
    });
  });

  it("'Follow-up 2 of 4 sent …, next …', with the 24 h floor and the queued row's own due time", () => {
    const f1 = new Date(S0.getTime() + 24 * H);
    const f2 = new Date(S0.getTime() + 72 * H);
    expect(followupProgress({ ...base, messages: [sent(0, S0), sent(1, f1), sent(2, f2)] }).text).toBe(
      "Follow-up 2 of 4 sent Thu 17 Dec 2026, 14:05 IST, next not before 21 Dec 2026",
    );
    // Late steps: the previous follow-up + 24 h wins over step 0 + delay.
    const lateF1 = new Date(S0.getTime() + 100 * H);
    expect(followupProgress({ ...base, messages: [sent(0, S0), sent(1, lateF1)] }).text).toMatch(/, next not before 19 Dec 2026$/);
    // A queued row: its due time.
    const due = new Date("2026-12-22T04:00:00Z");
    expect(
      followupProgress({ ...base, messages: [sent(0, S0), sent(1, f1), sent(2, f2), msg(3, "queued", null, due)] }).text,
    ).toMatch(/, next not before 22 Dec 2026$/);
  });

  it("all follow-ups sent", () => {
    const at = (h: number) => new Date(S0.getTime() + h * H);
    const r = followupProgress({
      ...base,
      ccStatus: "active",
      messages: [sent(0, S0), sent(1, at(24)), sent(2, at(72)), sent(3, at(168)), sent(4, at(216))],
    });
    expect(r.text).toBe("Follow-up 4 of 4 sent Wed 23 Dec 2026, 14:05 IST. All follow-ups sent");
    expect(r.tone).toBe("success");
  });

  it("'Stopped: replied' from the reply check and from the contact's status", () => {
    expect(followupProgress({ ...base, ccStatus: "replied", messages: [sent(0, S0), msg(1, "cancelled", "replied")] })).toEqual({
      text: "Stopped: replied",
      tone: "success",
    });
    expect(followupProgress({ ...base, ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe("Stopped: replied");
  });

  it.each([
    ["bounced", "Stopped: bounced"],
    ["suppressed:email", "Stopped: unsubscribed or suppressed"],
    ["contact_status:unsubscribed", "Stopped: unsubscribed or suppressed"],
    ["thread_missing", "Stopped: the thread was deleted in Gmail"],
    ["step_removed", "Stopped: follow-up removed"],
    ["thread_mailbox_changed", "Stopped: the first email went from another mailbox"],
    ["followup_attachments", "Stopped: the follow-up template has files"],
    ["followup_draft_mode", "Stopped: the campaign makes Gmail drafts"],
    ["race_newer_touch", "Stopped: contacted again since"],
    ["predecessor_status:unknown", "Stopped: an earlier email was not confirmed"],
    ["campaign_cancelled", "Stopped: campaign cancelled"],
    ["campaign_status:cancelled", "Stopped: campaign cancelled"],
    ["campaign_status:completed", "Stopped: campaign completed"],
    ["campaign_contact_status:replied", "Stopped: contact replied"],
    ["campaign_contact_status:skipped", "Stopped: contact skipped"],
  ])("names the engine's stop reason %s in plain words", (code, text) => {
    const status = code === "followup_attachments" ? "failed" : "cancelled";
    expect(followupProgress({ ...base, messages: [sent(0, S0), msg(1, status, code)] }).text).toBe(text);
  });

  it("covers an unsubscribed or bounced contact row and an unconfirmed follow-up", () => {
    expect(followupProgress({ ...base, ccStatus: "unsubscribed", messages: [sent(0, S0)] }).text).toBe(
      "Stopped: unsubscribed or suppressed",
    );
    expect(followupProgress({ ...base, ccStatus: "bounced", messages: [sent(0, S0)] }).text).toBe("Stopped: bounced");
    expect(followupProgress({ ...base, messages: [sent(0, S0), msg(1, "unknown")] })).toEqual({
      text: "Stopped: follow-up 1 was not confirmed",
      tone: "warning",
    });
  });

  it("first email problems and draft mode", () => {
    expect(followupProgress({ ...base, messages: [msg(0, "failed", "gmail_400:x")] })).toEqual({
      text: "Not sent: Gmail refused the message",
      tone: "danger",
    });
    expect(followupProgress({ ...base, messages: [msg(0, "unknown")] }).text).toBe("First email not confirmed");
    expect(
      followupProgress({ ...base, mode: "draft", delays: [], messages: [{ ...sent(0, S0), status: "drafted" }] }).text,
    ).toBe("Drafted in Gmail Mon 14 Dec 2026, 14:05 IST");
    expect(followupProgress({ ...base, ccStatus: "skipped", messages: [] }).text).toBe("Skipped");
  });

  it("waits for Gmail access instead of showing a next date (fix round 1, M2)", () => {
    expect(followupProgress({ ...base, access: "no_readonly", messages: [sent(0, S0)] })).toEqual({
      text: "First email sent Mon 14 Dec 2026, 14:05 IST, waiting for Gmail read access",
      tone: "warning",
    });
    const due = new Date("2026-12-22T04:00:00Z");
    expect(
      followupProgress({ ...base, access: "needs_reconnect", messages: [sent(0, S0), msg(1, "queued", null, due)] }).text,
    ).toBe("First email sent Mon 14 Dec 2026, 14:05 IST, waiting for Gmail to be reconnected");
    // A stop still reads as a stop.
    expect(followupProgress({ ...base, access: "no_readonly", ccStatus: "replied", messages: [sent(0, S0)] }).text).toBe(
      "Stopped: replied",
    );
  });
});
