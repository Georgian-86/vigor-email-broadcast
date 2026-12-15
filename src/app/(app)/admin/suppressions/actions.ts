"use server";

import { revalidatePath } from "next/cache";
import { ForbiddenError, requireAdmin } from "@/lib/auth/require";
import { AdminValidationError } from "@/lib/admin/errors";
import {
  MAX_CSV_BYTES,
  addSuppression,
  bulkAddSuppressions,
  removeSuppression,
  type BulkResult,
  type SuppressionInput,
} from "@/lib/admin/suppressions";
import type { SuppressionReason } from "@/lib/db/types";

type Fail = { ok: false; errors?: Record<string, string>; error?: string; status?: 403 };
const FORBIDDEN: Fail = { ok: false, error: "Only admins can change the do-not-email list.", status: 403 };

function fail(e: unknown, what: string): Fail {
  if (e instanceof ForbiddenError) return FORBIDDEN;
  if (e instanceof AdminValidationError) return { ok: false, errors: e.errors };
  console.error(`${what} failed`, e instanceof Error ? e.name : "unknown");
  return { ok: false, error: "That did not work. Try again in a moment." };
}

export async function addSuppressionAction(input: SuppressionInput): Promise<{ ok: true; added: boolean } | Fail> {
  try {
    const admin = await requireAdmin();
    const { added } = await addSuppression(admin, {
      kind: input?.kind,
      value: String(input?.value ?? ""),
      reason: input?.reason,
    });
    revalidatePath("/admin/suppressions");
    return { ok: true, added };
  } catch (e) {
    return fail(e, "add suppression");
  }
}

export async function uploadSuppressionsAction(formData: FormData): Promise<({ ok: true } & BulkResult) | Fail> {
  try {
    const admin = await requireAdmin();
    const file = formData.get("file");
    if (!(file instanceof File)) throw new AdminValidationError({ file: "Choose a CSV file." });
    // Checked before reading the body into memory.
    if (file.size > MAX_CSV_BYTES)
      throw new AdminValidationError({ file: "That file is larger than 1 MB. Split it into smaller files." });
    const reason = String(formData.get("reason") ?? "manual") as SuppressionReason;
    const result = await bulkAddSuppressions(admin, await file.text(), reason);
    revalidatePath("/admin/suppressions");
    return { ok: true, ...result };
  } catch (e) {
    return fail(e, "suppression upload");
  }
}

export async function removeSuppressionAction(id: string): Promise<{ ok: true } | Fail> {
  try {
    const admin = await requireAdmin();
    await removeSuppression(admin, String(id ?? ""));
    revalidatePath("/admin/suppressions");
    return { ok: true };
  } catch (e) {
    return fail(e, "remove suppression");
  }
}
