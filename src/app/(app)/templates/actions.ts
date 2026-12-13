"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require";
import { storeFromEnv } from "@/lib/attachments/store";
import {
  AttachmentError,
  createAttachmentUpload,
  finalizeAttachment,
  removeAttachment,
  type TemplateAttachment,
} from "@/lib/attachments/upload";
import { TemplateLocked, TemplateNotFound, TemplateValidationError, duplicateTemplate, saveTemplate } from "@/lib/template/save";
import type { TemplateFieldErrors, TemplateInput } from "@/lib/template/validate";

export type SaveTemplateResult =
  | { ok: true; id: string }
  | { ok: false; errors?: TemplateFieldErrors; error?: string };

/** Validates again on the server (R25 caps, R27 HTML allow-list) whatever the editor showed. */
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
    if (e instanceof TemplateNotFound || e instanceof TemplateLocked) return { ok: false, error: e.message };
    console.error("template save failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not save the template. Try again in a moment." };
  }
}

/** R28: the way to change a locked template is to edit a copy. */
export async function duplicateTemplateAction(id: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const user = await requireUser();
  try {
    const copy = await duplicateTemplate(user.id, String(id ?? ""));
    revalidatePath("/templates");
    return { ok: true, id: copy.id };
  } catch (e) {
    if (e instanceof TemplateNotFound) return { ok: false, error: e.message };
    console.error("template duplicate failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: "We could not duplicate the template. Try again in a moment." };
  }
}

export type AttachmentActionResult<T> = { ok: true; value: T } | { ok: false; error: string };

function attachmentFailure(e: unknown, what: string): { ok: false; error: string } {
  if (e instanceof AttachmentError) return { ok: false, error: e.message };
  console.error(`attachment ${what} failed`, e instanceof Error ? e.name : "unknown");
  return { ok: false, error: "Something went wrong with the attachment. Try again in a moment." };
}

/**
 * Task 14 step 1: checks ownership, the lock and the limits, then returns a signed URL the browser
 * PUTs the file to directly (Storage, never through Vercel).
 */
export async function createAttachmentUploadAction(
  templateId: string,
  filename: string,
  size: number,
): Promise<AttachmentActionResult<{ pendingPath: string; uploadUrl: string; mime: string }>> {
  const user = await requireUser();
  try {
    const value = await createAttachmentUpload(user.id, String(templateId ?? ""), String(filename ?? ""), Number(size), storeFromEnv());
    return { ok: true, value };
  } catch (e) {
    return attachmentFailure(e, "upload");
  }
}

/** Task 14 step 3: verifies the uploaded bytes and attaches them. */
export async function finalizeAttachmentAction(
  templateId: string,
  pendingPath: string,
  filename: string,
): Promise<AttachmentActionResult<TemplateAttachment>> {
  const user = await requireUser();
  try {
    const value = await finalizeAttachment(user.id, String(templateId ?? ""), String(pendingPath ?? ""), String(filename ?? ""), storeFromEnv());
    revalidatePath(`/templates/${templateId}`);
    return { ok: true, value };
  } catch (e) {
    return attachmentFailure(e, "finalize");
  }
}

export async function removeAttachmentAction(templateId: string, attachmentId: string): Promise<AttachmentActionResult<null>> {
  const user = await requireUser();
  try {
    await removeAttachment(user.id, String(templateId ?? ""), String(attachmentId ?? ""));
    revalidatePath(`/templates/${templateId}`);
    return { ok: true, value: null };
  } catch (e) {
    return attachmentFailure(e, "remove");
  }
}
