"use server";

import { revalidatePath } from "next/cache";
import { ForbiddenError, requireAdmin } from "@/lib/auth/require";
import {
  AdminValidationError,
  addMailbox,
  setMailboxStatus,
  testMailbox,
  type AddMailboxInput,
  type SetStatusInput,
} from "@/lib/admin/mailboxes";

export type AddMailboxResult =
  | { ok: true; id: string }
  | { ok: false; errors?: Record<string, string>; error?: string; status?: 403 };

const FORBIDDEN = { ok: false, error: "Only admins can manage mailboxes.", status: 403 } as const;

/** Server actions re-check admin on every call: a rep who finds the endpoint gets a 403 result. */
export async function addMailboxAction(input: AddMailboxInput): Promise<AddMailboxResult> {
  try {
    const admin = await requireAdmin();
    const { id } = await addMailbox(admin, {
      email: String(input?.email ?? ""),
      ownerId: String(input?.ownerId ?? ""),
      status: input?.status,
      warmupStartedOn: input?.warmupStartedOn ? String(input.warmupStartedOn) : null,
      maxDaily: Number(input?.maxDaily),
      authMode: input?.authMode === undefined ? "dwd" : input.authMode,
    });
    revalidatePath("/admin/mailboxes");
    return { ok: true, id };
  } catch (e) {
    if (e instanceof ForbiddenError) return FORBIDDEN;
    if (e instanceof AdminValidationError) return { ok: false, errors: e.errors };
    console.error("add mailbox failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not add the mailbox. Try again in a moment." };
  }
}

export async function testMailboxAction(id: string): Promise<{ ok: boolean; error?: string; dryRun?: boolean }> {
  try {
    const admin = await requireAdmin();
    return await testMailbox(admin, String(id ?? ""));
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: FORBIDDEN.error };
    return { ok: false, error: "The connection test could not run. Try again in a moment." };
  }
}

export async function setMailboxStatusAction(id: string, input: SetStatusInput): Promise<AddMailboxResult> {
  try {
    const admin = await requireAdmin();
    await setMailboxStatus(admin, String(id ?? ""), { status: input?.status, reason: String(input?.reason ?? "") });
    revalidatePath("/admin/mailboxes");
    return { ok: true, id: String(id) };
  } catch (e) {
    if (e instanceof ForbiddenError) return FORBIDDEN;
    if (e instanceof AdminValidationError) return { ok: false, errors: e.errors };
    console.error("set mailbox status failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not change the status. Try again in a moment." };
  }
}
