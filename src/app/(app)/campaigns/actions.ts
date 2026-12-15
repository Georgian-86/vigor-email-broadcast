"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require";
import {
  createDraftCampaign,
  setCampaignContacts,
  setCampaignMode,
  setCampaignSchedule,
  type ScheduleInput,
} from "@/lib/campaign/draft";
import {
  CampaignError,
  UnresolvedPlaceholders,
  cancelCampaign,
  pauseCampaign,
  resumeCampaign,
  scheduleCampaign,
  type UnresolvedRow,
} from "@/lib/campaign/schedule";
import type { CampaignMode } from "@/lib/db/types";
import { saveTemplateStep, setFollowupSteps, type FollowupStepInput } from "@/lib/campaign/followups";
import { addContactsToCampaign, type AddContactsResult } from "@/lib/campaign/add-contacts";
import type { Refusal } from "@/lib/campaign/candidates";
import { recentContacts } from "@/lib/campaign/recent";
import { setDraftCopies } from "@/lib/campaign/copies";
import { toRecentView, type RecentView } from "@/lib/campaign/recent-view";

/** One panel lookup covers at most this many selected contacts (looked up in batches). */
const RECENT_ACTION_MAX = 10_000;

type Failure = { ok: false; error: string };
type Done<T = object> = ({ ok: true } & T) | Failure;

const GENERIC = "Something went wrong on our side, so nothing changed. Try again in a moment.";

/** CampaignError carries rep-facing copy; RLS and other database errors do not. */
async function run<T extends object>(label: string, fn: () => Promise<T>): Promise<Done<T>> {
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    if (e instanceof CampaignError) return { ok: false, error: e.message };
    const code = (e as { code?: string })?.code;
    if (code === "42501") {
      return { ok: false, error: "You can only use your own mailbox and your own campaigns." };
    }
    console.error(`${label} failed`, e instanceof Error ? e.name : "unknown", code ?? "");
    return { ok: false, error: GENERIC };
  }
}

function refresh(id?: string) {
  revalidatePath("/campaigns");
  if (id) revalidatePath(`/campaigns/${id}`);
}

export async function createDraftAction(name: string, mailboxId: string): Promise<Done<{ id: string }>> {
  const user = await requireUser();
  if (!String(name ?? "").trim()) return { ok: false, error: "Give the campaign a name." };
  return run("create campaign", async () => {
    const id = await createDraftCampaign(user.id, { name, mailboxId });
    refresh();
    return { id };
  });
}

export async function saveContactsAction(
  id: string,
  contactIds: string[],
  ackUnknown = false,
): Promise<Done<{ count: number; refused: Refusal[] }>> {
  const user = await requireUser();
  return run("save contacts", () => setCampaignContacts(user.id, id, contactIds, { ackUnknown: ackUnknown === true }));
}

/**
 * The wizard's Template step: the first email's template, then (Task 20) the follow-ups when the
 * step offers them. `followups` null leaves the follow-ups as they are (draft mode hides them);
 * [] removes them. setFollowupSteps re-validates everything on the server.
 */
export async function saveTemplateStepAction(
  id: string,
  templateId: string,
  followups: FollowupStepInput[] | null = null,
): Promise<Done> {
  const user = await requireUser();
  // One transaction (Task 20 fix 1): refused follow-ups leave the template choice unsaved too.
  return run("save template step", async () => {
    await saveTemplateStep(user.id, id, templateId, followups);
    return {};
  });
}

/** Task 20: add, change or remove follow-ups, on a draft or a live campaign. */
export type SaveFollowupsResult =
  | { ok: true; cancelled: number }
  | Failure
  | { ok: false; error: string; unresolved: { rows: UnresolvedRow[]; total: number; step: number } };

export async function saveFollowupsAction(id: string, followups: FollowupStepInput[]): Promise<SaveFollowupsResult> {
  const user = await requireUser();
  try {
    const res = await setFollowupSteps(user.id, id, followups);
    refresh(id);
    return { ok: true, cancelled: res.cancelled };
  } catch (e) {
    // A live campaign's contacts must render with every follow-up (R5): show which ones do not.
    if (e instanceof UnresolvedPlaceholders) {
      return { ok: false, error: e.message, unresolved: { rows: e.rows, total: e.total, step: e.step } };
    }
    return (await run("save follow-ups", () => Promise.reject(e))) as Failure;
  }
}

export async function saveModeAction(id: string, mode: CampaignMode): Promise<Done> {
  const user = await requireUser();
  return run("save mode", async () => {
    await setCampaignMode(user.id, id, mode);
    return {};
  });
}

/** The wizard's CC and BCC for a draft (owner request 2026-12-15). Validated again on the server. */
export async function saveCopiesAction(id: string, cc: string, bcc: string): Promise<Done> {
  const user = await requireUser();
  return run("save copies", async () => {
    await setDraftCopies(user.id, id, { cc: String(cc ?? ""), bcc: String(bcc ?? "") });
    return {};
  });
}

export async function saveScheduleAction(id: string, input: ScheduleInput): Promise<Done> {
  const user = await requireUser();
  return run("save schedule", async () => {
    await setCampaignSchedule(user.id, id, input);
    return {};
  });
}

export type ScheduleResult =
  | { ok: true; queued: number; skipped: number }
  | Failure
  | { ok: false; error: string; unresolved: { rows: UnresolvedRow[]; total: number; step: number } };

export async function scheduleAction(id: string): Promise<ScheduleResult> {
  const user = await requireUser();
  try {
    const res = await scheduleCampaign(id, user.id);
    refresh(id);
    return { ok: true, queued: res.queued, skipped: res.refused.length };
  } catch (e) {
    if (e instanceof UnresolvedPlaceholders) {
      return { ok: false, error: e.message, unresolved: { rows: e.rows, total: e.total, step: e.step } };
    }
    const r = await run("schedule", () => Promise.reject(e));
    return r as Failure;
  }
}

export async function pauseAction(id: string): Promise<Done> {
  const user = await requireUser();
  return run("pause", async () => {
    await pauseCampaign(id, user.id);
    refresh(id);
    return {};
  });
}

export async function resumeAction(id: string): Promise<Done> {
  const user = await requireUser();
  return run("resume", async () => {
    await resumeCampaign(id, user.id);
    refresh(id);
    return {};
  });
}

export async function cancelAction(id: string): Promise<Done<{ cancelled: number }>> {
  const user = await requireUser();
  return run("cancel", async () => {
    const res = await cancelCampaign(id, user.id);
    refresh(id);
    return res;
  });
}

export type { RecentView };

/** The shared 14-day lookup for the wizard and add-contacts warning panels. Read-only. */
export async function recentContactsAction(contactIds: string[]): Promise<Done<{ recent: RecentView[] }>> {
  const user = await requireUser();
  const ids = Array.isArray(contactIds) ? contactIds.slice(0, RECENT_ACTION_MAX) : [];
  return run("recent contacts", async () => ({ recent: toRecentView(await recentContacts(ids), user) }));
}

export type AddContactsActionResult =
  | ({ ok: true } & AddContactsResult)
  | Failure
  | { ok: false; error: string; unresolved: { rows: UnresolvedRow[]; total: number; step: number } };

/** Task 13: add contacts to an existing campaign (see addContactsToCampaign). */
export async function addContactsAction(
  id: string,
  contactIds: string[],
  ackUnknown: boolean,
  /** This batch's CC and BCC (kept, edited or cleared); omitted keeps the campaign's latest. */
  copies?: { cc: string; bcc: string },
): Promise<AddContactsActionResult> {
  const user = await requireUser();
  try {
    const res = await addContactsToCampaign(user.id, id, contactIds, {
      ackUnknown: ackUnknown === true,
      ...(copies ? { copies: { cc: String(copies.cc ?? ""), bcc: String(copies.bcc ?? "") } } : {}),
    });
    refresh(id);
    return { ok: true, ...res };
  } catch (e) {
    if (e instanceof UnresolvedPlaceholders) {
      return { ok: false, error: e.message, unresolved: { rows: e.rows, total: e.total, step: e.step } };
    }
    const r = await run("add contacts", () => Promise.reject(e));
    return r as Failure;
  }
}
