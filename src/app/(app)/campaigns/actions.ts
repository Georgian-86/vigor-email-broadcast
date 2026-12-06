"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require";
import {
  createDraftCampaign,
  setCampaignContacts,
  setCampaignMode,
  setCampaignSchedule,
  setCampaignTemplate,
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

export async function saveContactsAction(id: string, contactIds: string[]): Promise<Done<{ count: number }>> {
  const user = await requireUser();
  return run("save contacts", () => setCampaignContacts(user.id, id, contactIds));
}

export async function saveTemplateStepAction(id: string, templateId: string): Promise<Done> {
  const user = await requireUser();
  return run("save template step", async () => {
    await setCampaignTemplate(user.id, id, templateId);
    return {};
  });
}

export async function saveModeAction(id: string, mode: CampaignMode): Promise<Done> {
  const user = await requireUser();
  return run("save mode", async () => {
    await setCampaignMode(user.id, id, mode);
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
  | { ok: true; queued: number }
  | Failure
  | { ok: false; error: string; unresolved: { rows: UnresolvedRow[]; total: number } };

export async function scheduleAction(id: string): Promise<ScheduleResult> {
  const user = await requireUser();
  try {
    const res = await scheduleCampaign(id, user.id);
    refresh(id);
    return { ok: true, queued: res.queued };
  } catch (e) {
    if (e instanceof UnresolvedPlaceholders) {
      return { ok: false, error: e.message, unresolved: { rows: e.rows, total: e.total } };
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
