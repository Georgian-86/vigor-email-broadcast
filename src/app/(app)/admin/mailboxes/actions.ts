"use server";

import { revalidatePath } from "next/cache";
import { ForbiddenError, requireAdmin } from "@/lib/auth/require";
import {
  AdminValidationError,
  addMailbox,
  changeMailboxAuthMode,
  testMailbox,
  type AddMailboxInput,
} from "@/lib/admin/mailboxes";
import type { MailboxAuthMode } from "@/lib/db/types";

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
      // Undefined falls to the library default: oauth (Task 11).
      authMode: input?.authMode,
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

export async function changeAuthModeAction(
  id: string,
  mode: MailboxAuthMode,
): Promise<{ ok: true; changed: boolean } | { ok: false; error: string }> {
  try {
    const admin = await requireAdmin();
    const res = await changeMailboxAuthMode(admin, String(id ?? ""), mode);
    if (res === "not_found") return { ok: false, error: "That mailbox no longer exists." };
    revalidatePath("/admin/mailboxes");
    return { ok: true, changed: res === "changed" };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: FORBIDDEN.error };
    if (e instanceof AdminValidationError) return { ok: false, error: e.message };
    console.error("change auth mode failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not change the connection method. Try again in a moment." };
  }
}
