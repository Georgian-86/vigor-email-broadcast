"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Paperclip, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_LIMITS,
  ATTACHMENT_WARNING,
  checkAttachmentLimits,
  formatMB,
  formatSize,
  mimeForFilename,
} from "@/lib/attachments/limits";
import { signedUploadRequest } from "@/lib/attachments/signed-upload";
import type { TemplateAttachment } from "@/lib/attachments/upload";
import { createAttachmentUploadAction, finalizeAttachmentAction, removeAttachmentAction } from "@/app/(app)/templates/actions";


/** PUTs the file straight to the signed Storage URL (never through Vercel), reporting progress. */
function putFile(url: string, file: File, mime: string, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const req = signedUploadRequest(mime);
    xhr.open(req.method, url);
    for (const [name, value] of Object.entries(req.headers)) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`upload ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("upload network error"));
    xhr.send(file);
  });
}

/**
 * Task 14: the template's attachments (3 files, 15 MB each, 17 MB in total). Upload goes browser ->
 * Storage through a signed URL; the server then checks the bytes and attaches the file. Read-only
 * while the template is locked (R28).
 */
export function AttachmentsSection({
  templateId,
  initial,
  locked,
}: {
  /** Null for a template that is not saved yet. */
  templateId: string | null;
  initial: TemplateAttachment[];
  locked: boolean;
}) {
  const router = useRouter();
  const input = React.useRef<HTMLInputElement>(null);
  const [list, setList] = React.useState(initial);
  const [upload, setUpload] = React.useState<{ name: string; progress: number; phase: "upload" | "check" } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [removing, setRemoving] = React.useState<string | null>(null);

  React.useEffect(() => setList(initial), [initial]);

  const used = list.reduce((a, f) => a + f.size_bytes, 0);
  const full = list.length >= ATTACHMENT_LIMITS.maxFiles;
  const canAdd = !!templateId && !locked && !full && !upload;

  async function onFile(file: File | undefined) {
    if (!file || !templateId) return;
    setError(null);
    const mime = mimeForFilename(file.name);
    if (!mime) {
      setError("Only PDF, PNG, JPEG and Word (.docx) files can be attached.");
      return;
    }
    const check = checkAttachmentLimits(list.map((f) => f.size_bytes), file.size);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setUpload({ name: file.name, progress: 0, phase: "upload" });
    try {
      const signed = await createAttachmentUploadAction(templateId, file.name, file.size);
      if (!signed.ok) {
        setError(signed.error);
        return;
      }
      await putFile(signed.value.uploadUrl, file, signed.value.mime, (progress) =>
        setUpload({ name: file.name, progress, phase: "upload" }),
      );
      setUpload({ name: file.name, progress: 100, phase: "check" });
      const done = await finalizeAttachmentAction(templateId, signed.value.pendingPath, file.name);
      if (!done.ok) {
        setError(done.error);
        return;
      }
      setList((l) => (l.some((f) => f.id === done.value.id) ? l : [...l, done.value]));
      router.refresh();
    } catch {
      setError("The upload did not finish. Check your connection and try again.");
    } finally {
      setUpload(null);
      if (input.current) input.current.value = "";
    }
  }

  async function remove(id: string) {
    if (!templateId) return;
    setError(null);
    setRemoving(id);
    try {
      const res = await removeAttachmentAction(templateId, id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setList((l) => l.filter((f) => f.id !== id));
      router.refresh();
    } catch {
      setError("We could not remove the attachment. Try again in a moment.");
    } finally {
      setRemoving(null);
    }
  }

  return (
    <section aria-labelledby="attachments-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="attachments-heading" className="flex items-baseline gap-2 text-sm font-medium text-text">
          Attachments <span className="text-xs font-normal text-faint">Optional</span>
        </h2>
        <p className="tabular text-xs text-muted" aria-live="polite">
          {formatMB(used)} of {formatMB(ATTACHMENT_LIMITS.maxTotalBytes)}
        </p>
      </div>
      <Meter value={used} max={ATTACHMENT_LIMITS.maxTotalBytes} label="Attachment budget used" />
      <p className="text-xs text-faint">
        Up to {ATTACHMENT_LIMITS.maxFiles} files (PDF, PNG, JPEG or Word .docx), {formatMB(ATTACHMENT_LIMITS.maxFileBytes)} each,{" "}
        {formatMB(ATTACHMENT_LIMITS.maxTotalBytes)} in total. Every email sent with this template carries them.
      </p>

      {list.length > 0 && (
        <ul aria-label="Attached files" className="flex flex-col divide-y divide-border rounded-md bg-surface-1 shadow-raised">
          {list.map((f) => (
            <li key={f.id} className="flex items-center gap-3 px-4 py-2">
              <Paperclip {...ICON} className="shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 flex-1 truncate text-sm text-text" title={f.filename}>
                {f.filename}
              </span>
              <span className="tabular shrink-0 text-xs text-muted">{formatSize(f.size_bytes)}</span>
              <Button
                variant="ghost"
                size="sm"
                icon={<Trash2 {...ICON} />}
                loading={removing === f.id}
                disabled={locked || !!upload}
                aria-label={`Remove ${f.filename}`}
                onClick={() => remove(f.id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}

      {upload && (
        <div className="flex flex-col gap-1" aria-live="polite">
          <div
            role="progressbar"
            aria-label={`Uploading ${upload.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={upload.progress}
            className="h-1 w-full overflow-hidden rounded-sm bg-surface-3"
          >
            <div className="h-full rounded-sm bg-accent transition-all duration-base" style={{ width: `${upload.progress}%` }} />
          </div>
          <p className="truncate text-xs text-muted">
            {upload.phase === "upload" ? `Uploading ${upload.name}, ${upload.progress}%` : `Checking ${upload.name}`}
          </p>
        </div>
      )}

      {error && (
        <Callout tone="danger" title="Attachment not added">
          {error}
        </Callout>
      )}
      {list.length > 0 && (
        <Callout tone="warning" title="Attachments can hurt deliverability">
          {ATTACHMENT_WARNING}
        </Callout>
      )}

      {!templateId ? (
        <p className="text-xs text-faint">Save the template first, then add attachments.</p>
      ) : locked ? null : (
        <div>
          <input
            ref={input}
            type="file"
            accept={ATTACHMENT_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-label="Attachment file"
            data-testid="attachment-input"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <Button variant="ghost" icon={<Plus {...ICON} />} disabled={!canAdd} onClick={() => input.current?.click()}>
            {full ? `${ATTACHMENT_LIMITS.maxFiles} of ${ATTACHMENT_LIMITS.maxFiles} files attached` : "Add attachment"}
          </Button>
        </div>
      )}
    </section>
  );
}
