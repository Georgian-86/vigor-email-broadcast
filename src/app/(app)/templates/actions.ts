"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require";
import { TemplateNotFound, TemplateValidationError, saveTemplate } from "@/lib/template/save";
import type { TemplateFieldErrors, TemplateInput } from "@/lib/template/validate";

export type SaveTemplateResult =
  | { ok: true; id: string }
  | { ok: false; errors?: TemplateFieldErrors; error?: string };

/** Validates again on the server (R25 caps, R26 no-tracking html) whatever the editor showed. */
export async function saveTemplateAction(input: TemplateInput & { id?: string }): Promise<SaveTemplateResult> {
  const user = await requireUser();
  try {
    const { id } = await saveTemplate(user.id, {
      id: input.id || undefined,
      name: String(input.name ?? ""),
      subject: String(input.subject ?? ""),
      body_text: String(input.body_text ?? ""),
      body_html: input.body_html == null ? null : String(input.body_html),
    });
    revalidatePath("/templates");
    revalidatePath(`/templates/${id}`);
    return { ok: true, id };
  } catch (e) {
    if (e instanceof TemplateValidationError) return { ok: false, errors: e.errors };
    if (e instanceof TemplateNotFound) return { ok: false, error: e.message };
    console.error("template save failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not save the template. Try again in a moment." };
  }
}
