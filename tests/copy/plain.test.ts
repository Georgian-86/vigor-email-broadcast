import { describe, expect, it } from "vitest";
import { CAMPAIGN_STATUS, FAILURE_REASON, MESSAGE_STATUS, MODE, WARMUP_HELP } from "@/lib/copy/plain";
import { RAMP } from "@/lib/engine/pacing";

describe("plain words", () => {
  it("labels every message, campaign and mode value without internal names", () => {
    const labels = [
      ...Object.values(MESSAGE_STATUS).map((s) => s.label),
      ...Object.values(CAMPAIGN_STATUS),
      ...Object.values(MODE).map((m) => m.label),
    ];
    expect(Object.keys(MESSAGE_STATUS).sort()).toEqual(["cancelled", "drafted", "failed", "queued", "sending", "sent", "unknown"]);
    expect(Object.keys(CAMPAIGN_STATUS).sort()).toEqual(["cancelled", "completed", "draft", "paused", "running", "scheduled"]);
    for (const l of labels) expect(l).not.toMatch(/unknown|drafted|claimed|step_no|queued/i);
  });

  it("explains the warm-up with the engine's own ramp", () => {
    expect(WARMUP_HELP(RAMP[1], 2)).toBe(
      `Your Gmail is new to sending, so the daily limit grows each week: ${RAMP[0]}, then ${RAMP[1]}, then ${RAMP[2]}, then ${RAMP[3]}. This week: ${RAMP[1]} a day.`,
    );
    expect(WARMUP_HELP(100, 5)).toBe(`Your daily limit is ${RAMP[3]}.`);
  });

  it("turns error codes into plain reasons", () => {
    expect(FAILURE_REASON("gmail_400:invalidArgument")).toBe("Gmail rejected this email.");
    expect(FAILURE_REASON("gmail_ambiguous:timeout")).toBe("Gmail didn't confirm it. Check your Sent folder.");
    expect(FAILURE_REASON("attachment_unavailable")).toBe("A file on the email couldn't be read.");
    expect(FAILURE_REASON("something_else")).toBe("It didn't go out.");
  });
});
