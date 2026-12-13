import { describe, expect, it } from "vitest";
import {
  DEFAULT_FOLLOWUP_DAYS,
  FOLLOWUP_MAX_DELAY_DAYS,
  MAX_FOLLOWUPS,
  validateFollowupSteps,
} from "@/lib/campaign/followups";

const T = "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11";
const steps = (...days: number[]) => days.map((d) => ({ delayDays: d, templateId: T }));

describe("validateFollowupSteps", () => {
  it("accepts 0..4 steps with strictly increasing whole days in 1..30", () => {
    expect(validateFollowupSteps([])).toEqual({ ok: true, steps: [] });
    expect(validateFollowupSteps(steps(...DEFAULT_FOLLOWUP_DAYS))).toEqual({
      ok: true,
      steps: [
        { stepNo: 1, delayDays: 1, templateId: T },
        { stepNo: 2, delayDays: 3, templateId: T },
        { stepNo: 3, delayDays: 7, templateId: T },
        { stepNo: 4, delayDays: 9, templateId: T },
      ],
    });
    expect(validateFollowupSteps(steps(1, FOLLOWUP_MAX_DELAY_DAYS)).ok).toBe(true);
  });

  it("numbers steps contiguously from 1 in the order given", () => {
    const r = validateFollowupSteps(steps(2, 4, 6));
    expect(r.ok && r.steps.map((s) => s.stepNo)).toEqual([1, 2, 3]);
  });

  it("refuses too many steps, bad days, repeats and decreases, and bad template ids", () => {
    expect(MAX_FOLLOWUPS).toBe(4);
    for (const bad of [
      steps(1, 2, 3, 4, 5),
      steps(0),
      steps(31),
      steps(-1),
      steps(1.5),
      steps(Number.NaN),
      steps(3, 3),
      steps(5, 2),
      [{ delayDays: 1, templateId: "nope" }],
      [{ delayDays: "1", templateId: T }],
      [null],
      "x",
      undefined,
    ]) {
      expect(validateFollowupSteps(bad as never).ok).toBe(false);
    }
  });

  it("says why", () => {
    expect(validateFollowupSteps(steps(5, 2))).toEqual({ ok: false, reason: "Each follow-up must come later than the one before it." });
    expect(validateFollowupSteps(steps(1, 2, 3, 4, 5))).toEqual({ ok: false, reason: "Add at most 4 follow-ups." });
    expect(validateFollowupSteps(steps(31))).toEqual({
      ok: false,
      reason: "Follow-up days must be whole numbers from 1 to 30.",
    });
  });
});
