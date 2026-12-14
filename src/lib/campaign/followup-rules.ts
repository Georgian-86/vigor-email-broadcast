/**
 * Follow-up rules with no server imports, so client components (the wizard and the live editor)
 * can validate exactly as setFollowupSteps does. followups.ts re-exports all of this.
 */

export const MAX_FOLLOWUPS = 4;
export const FOLLOWUP_MIN_DELAY_DAYS = 1;
export const FOLLOWUP_MAX_DELAY_DAYS = 30;
/** The wizard's defaults when the rep turns follow-ups on (PRD Q7, closed). */
export const DEFAULT_FOLLOWUP_DAYS: readonly number[] = [1, 3, 7, 9];

export interface FollowupStepInput {
  delayDays: number;
  templateId: string;
}
export interface FollowupStep extends FollowupStepInput {
  /** 1..n, contiguous, in the order given. */
  stepNo: number;
}
export type FollowupValidation = { ok: true; steps: FollowupStep[] } | { ok: false; reason: string };

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

/**
 * Shape checks only (no database): at most 4 steps, whole days 1..30, each later than the one
 * before (strictly increasing), template ids well formed. Steps are numbered 1..n in input order,
 * so they are contiguous by construction.
 */
export function validateFollowupSteps(input: unknown): FollowupValidation {
  if (!Array.isArray(input)) return { ok: false, reason: "Follow-ups must be a list." };
  if (input.length > MAX_FOLLOWUPS) return { ok: false, reason: `Add at most ${MAX_FOLLOWUPS} follow-ups.` };
  const steps: FollowupStep[] = [];
  for (const [i, raw] of input.entries()) {
    const s = raw as Partial<FollowupStepInput> | null;
    const days = s?.delayDays;
    if (
      typeof days !== "number" ||
      !Number.isInteger(days) ||
      days < FOLLOWUP_MIN_DELAY_DAYS ||
      days > FOLLOWUP_MAX_DELAY_DAYS
    ) {
      return {
        ok: false,
        reason: `Follow-up days must be whole numbers from ${FOLLOWUP_MIN_DELAY_DAYS} to ${FOLLOWUP_MAX_DELAY_DAYS}.`,
      };
    }
    if (!isId(s?.templateId)) return { ok: false, reason: "Choose a template for every follow-up." };
    if (i > 0 && days <= steps[i - 1].delayDays) {
      return { ok: false, reason: "Each follow-up must come later than the one before it." };
    }
    steps.push({ stepNo: i + 1, delayDays: days, templateId: s.templateId });
  }
  return { ok: true, steps };
}
