"use server";

import { revalidatePath } from "next/cache";
import { ForbiddenError, requireUser } from "@/lib/auth/require";
import { isUuid } from "@/lib/gmail/connect";
import { refreshSignature, setSignatureEnabled, type SignatureResult } from "@/lib/gmail/signature";

/** "Import signature" / "Refresh signature". Owner or admin only (checked in refreshSignature). */
export async function refreshSignatureAction(mailboxId: string): Promise<{ result: SignatureResult | "forbidden" }> {
  const user = await requireUser();
  const id = String(mailboxId ?? "");
  if (!isUuid(id)) return { result: "not_found" };
  try {
    const result = await refreshSignature(user, id);
    revalidatePath("/");
    return { result };
  } catch (e) {
    if (e instanceof ForbiddenError) return { result: "forbidden" };
    console.error("gmail.signature_refresh_failed", e instanceof Error ? e.name : "unknown");
    return { result: "gmail_error" };
  }
}

/** "Add to my emails". Writes signature_enabled only. */
export async function setSignatureEnabledAction(
  mailboxId: string,
  enabled: boolean,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireUser();
  const id = String(mailboxId ?? "");
  if (!isUuid(id)) return { ok: false, error: "Mailbox not found." };
  try {
    const r = await setSignatureEnabled(user, id, enabled === true);
    if (r === "no_signature") return { ok: false, error: "Import your signature first." };
    if (r === "not_found") return { ok: false, error: "Mailbox not found." };
    revalidatePath("/");
    revalidatePath("/templates", "layout");
    revalidatePath("/campaigns", "layout");
    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: "You can only change your own mailbox." };
    console.error("gmail.signature_toggle_failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not save that. Try again in a moment." };
  }
}
