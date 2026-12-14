import type { TemplateInput } from "@/lib/template/validate";
import {
  DEFAULT_FOLLOWUP_DAYS,
  FOLLOWUP_MAX_DELAY_DAYS,
  FOLLOWUP_MIN_DELAY_DAYS,
  MAX_FOLLOWUPS,
  validateFollowupSteps,
  type FollowupStepInput,
} from "./followup-rules";

/**
 * State for the follow-ups editor (wizard Template step and the live campaign page). Pure and
 * client-safe; what it produces goes to setFollowupSteps, which re-validates on the server.
 */

/** Whether follow-ups can go out from a campaign's mailbox (see followupAccess in queries.ts). */
export type FollowupAccess = "ok" | "needs_reconnect" | "not_connected" | "no_readonly";

export interface FollowupTemplate {
  id: string;
  name: string;
  attachments: readonly unknown[];
}
export interface FollowupDraftRow {
  /** As typed, so a half-typed number is not lost; parsed by followupInput. */
  delayDays: string;
  templateId: string;
}
export interface FollowupDraft {
  enabled: boolean;
  /** One template for every follow-up (the "apply to all" shortcut). */
  sameTemplate: boolean;
  rows: FollowupDraftRow[];
}

const usable = (t: FollowupTemplate) => t.attachments.length === 0;

/** Follow-ups carry no attachments (0013 guard), so templates with files are offered but disabled. */
export function followupTemplateOptions(templates: readonly FollowupTemplate[]) {
  return templates.map((t) =>
    usable(t)
      ? { value: t.id, label: t.name }
      : { value: t.id, label: `${t.name} (has files, not allowed in follow-ups)`, disabled: true },
  );
}

/** Saved steps as they are (on), or the defaults 1, 3, 7, 9 with the first template without files (off). */
export function initialFollowupDraft(
  saved: readonly FollowupStepInput[],
  templates: readonly FollowupTemplate[],
): FollowupDraft {
  if (saved.length) {
    return {
      enabled: true,
      sameTemplate: saved.every((s) => s.templateId === saved[0].templateId),
      rows: saved.map((s) => ({ delayDays: String(s.delayDays), templateId: s.templateId })),
    };
  }
  const first = templates.find(usable)?.id ?? "";
  return {
    enabled: false,
    sameTemplate: true,
    rows: DEFAULT_FOLLOWUP_DAYS.map((d) => ({ delayDays: String(d), templateId: first })),
  };
}

export function applyTemplateToAll(draft: FollowupDraft, templateId: string): FollowupDraft {
  return { ...draft, sameTemplate: true, rows: draft.rows.map((r) => ({ ...r, templateId })) };
}

export function setRowDays(draft: FollowupDraft, i: number, delayDays: string): FollowupDraft {
  return { ...draft, rows: draft.rows.map((r, j) => (j === i ? { ...r, delayDays } : r)) };
}

export function setRowTemplate(draft: FollowupDraft, i: number, templateId: string): FollowupDraft {
  return { ...draft, rows: draft.rows.map((r, j) => (j === i ? { ...r, templateId } : r)) };
}

/** A new last step, two days after the one before (never past day 30); at most 4. */
export function addFollowupRow(draft: FollowupDraft): FollowupDraft {
  if (draft.rows.length >= MAX_FOLLOWUPS) return draft;
  const last = draft.rows[draft.rows.length - 1];
  const prev = last ? Number.parseInt(last.delayDays, 10) : 0;
  const day = Math.min(FOLLOWUP_MAX_DELAY_DAYS, Number.isFinite(prev) ? prev + 2 : 1);
  const templateId = last?.templateId ?? "";
  return { ...draft, enabled: true, rows: [...draft.rows, { delayDays: String(Math.max(day, 1)), templateId }] };
}

export function removeFollowupRow(draft: FollowupDraft, i: number): FollowupDraft {
  const rows = draft.rows.filter((_, j) => j !== i);
  return { ...draft, rows, enabled: rows.length > 0 && draft.enabled };
}

/** What to save: [] when off; otherwise the parsed steps, checked as setFollowupSteps checks them. */
export function followupInput(
  draft: FollowupDraft,
): { ok: true; steps: FollowupStepInput[] } | { ok: false; reason: string } {
  if (!draft.enabled) return { ok: true, steps: [] };
  const shared = draft.rows[0]?.templateId ?? "";
  const steps: FollowupStepInput[] = [];
  for (const r of draft.rows) {
    const text = r.delayDays.trim();
    if (!/^\d+$/.test(text)) {
      return {
        ok: false,
        reason: `Follow-up days must be whole numbers from ${FOLLOWUP_MIN_DELAY_DAYS} to ${FOLLOWUP_MAX_DELAY_DAYS}.`,
      };
    }
    const templateId = draft.sameTemplate ? shared : r.templateId;
    if (!templateId) return { ok: false, reason: "Choose a template for every follow-up." };
    steps.push({ delayDays: Number(text), templateId });
  }
  const v = validateFollowupSteps(steps);
  return v.ok ? { ok: true, steps } : { ok: false, reason: v.reason };
}

const list = (xs: readonly string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** "Days 1, 3, 7 and 9, using Nudge" / "None". */
export function followupSummary(steps: readonly { delayDays: number; templateName: string }[]): string {
  if (!steps.length) return "None";
  const days = steps.map((s) => String(s.delayDays));
  const names = [...new Set(steps.map((s) => s.templateName))];
  return `${steps.length === 1 ? "Day" : "Days"} ${list(days)}, using ${list(names)}`;
}

/** A follow-up's subject, as the engine builds it: "Re: " + the first email's, never twice. */
export function reSubject(subject: string): string {
  return /^re\s*(\[\d+\])?:/i.test(subject) ? subject : `Re: ${subject}`;
}

/**
 * Task 21 Part B: the subject stored on a template written from the follow-ups editor. The
 * templates table needs a subject (validateTemplate: "Add a subject line."), but a follow-up never
 * sends its own: it goes out as "Re: <first email's subject>". "Following up" is plain and safe if
 * the template is later picked as a first email; the Templates page shows and edits it as usual.
 */
export const FOLLOWUP_TEMPLATE_SUBJECT = "Following up";

/** The Templates page's input for a body-only follow-up template (no HTML version, no files). */
export function followupTemplateInput(name: string, body: string): TemplateInput {
  return { name, subject: FOLLOWUP_TEMPLATE_SUBJECT, body_text: body, body_html: null };
}

/** The picker's options plus templates created in place, newest first, each once. */
export function withCreatedTemplates<T extends FollowupTemplate>(templates: readonly T[], created: readonly T[]): T[] {
  const known = new Set(templates.map((t) => t.id));
  return [...created.filter((t) => !known.has(t.id)).reverse(), ...templates];
}

/** Selects a just-created template in the picker it was opened from: "all" or a step's index. */
export function pickCreatedTemplate(draft: FollowupDraft, target: "all" | number, templateId: string): FollowupDraft {
  return target === "all" ? applyTemplateToAll(draft, templateId) : setRowTemplate(draft, target, templateId);
}
