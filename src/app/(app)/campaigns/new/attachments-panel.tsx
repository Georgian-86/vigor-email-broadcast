"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Paperclip, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { ICON } from "@/components/ui/icon";
import { ATTACHMENT_TYPES, MAX_ATTACHMENTS, MAX_ATTACHMENT_TOTAL_BYTES } from "@/lib/attachments/limits";
import type { AttachmentRow } from "@/lib/attachments/attachments";
import { confirmAttachmentAction, removeAttachmentAction, requestAttachmentUploadAction } from "../actions";

const BUCKET = "attachments";
const ACCEPT = Object.values(ATTACHMENT_TYPES).flat().join(",");

/** Browsers often leave File.type empty for .docx: fall back to the extension. */
function mimeOf(file: File): string {
  const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  const byExt = Object.entries(ATTACHMENT_TYPES).find(([, exts]) => (exts as readonly string[]).includes(ext))?.[0];
  return byExt ?? file.type;
}

function size(n: number): string {
  return n >= 1024 * 1024 ? `${(n / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/**
 * Campaign attachments (PRD R7). Bytes go straight from the browser to private Storage through a
 * one-time signed URL; the server then re-reads them and checks size and content before keeping them.
 */
export function AttachmentsPanel({ campaignId, attachments }: { campaignId: string; attachments: AttachmentRow[] }) {
  const router = useRouter();
  const [state, setState] = React.useState<DropzoneState>({ status: "idle" });
  const [removing, setRemoving] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const used = attachments.reduce((t, a) => t + a.size_bytes, 0);
  const left = MAX_ATTACHMENT_TOTAL_BYTES - used;
  const full = attachments.length >= MAX_ATTACHMENTS || left <= 0;

  async function upload(file: File) {
    setError(null);
    setState({ status: "uploading", fileName: file.name, progress: 10 });
    try {
      const mime = mimeOf(file);
      const req = await requestAttachmentUploadAction(campaignId, { filename: file.name, mime, size: file.size });
      if (!req.ok) {
        setState({ status: "error", message: req.error });
        return;
      }
      setState({ status: "uploading", fileName: file.name, progress: 40 });
      const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const { error: upErr } = await supabase.storage.from(BUCKET).uploadToSignedUrl(req.path, req.token, file, { contentType: mime });
      if (upErr) {
        setState({ status: "error", message: "The upload did not finish. Check your connection and try again." });
        return;
      }
      setState({ status: "uploading", fileName: file.name, progress: 80 });
      const res = await confirmAttachmentAction(campaignId, { path: req.path, filename: file.name, mime });
      if (!res.ok) {
        setState({ status: "error", message: res.error });
        return;
      }
      setState({ status: "done", fileName: file.name, detail: size(res.attachment.size_bytes) });
      router.refresh();
    } catch {
      setState({ status: "error", message: "We could not attach the file. Try again in a moment." });
    }
  }

  async function remove(id: string) {
    setRemoving(id);
    setError(null);
    try {
      const res = await removeAttachmentAction(campaignId, id);
      if (!res.ok) setError(res.error);
      else router.refresh();
    } catch {
      setError("We could not remove the attachment. Try again in a moment.");
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-base font-medium text-text">Attachments</h2>
      <Callout tone="warning" title="Attachments hurt deliverability">
        Cold emails with files are more likely to land in spam. Attach only what the prospect needs in the first
        email. You will be asked to confirm this before scheduling.
      </Callout>
      {error && (
        <Callout tone="danger" title="Not removed">
          {error}
        </Callout>
      )}
      {attachments.length > 0 && (
        <ul className="flex flex-col divide-y divide-border rounded-md bg-surface-1 shadow-raised" aria-label="Attached files">
          {attachments.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-text">
                <Paperclip {...ICON} aria-hidden />
                <span className="truncate">{a.filename}</span>
                <span className="shrink-0 text-muted tabular">{size(a.size_bytes)}</span>
              </span>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${a.filename}`}
                loading={removing === a.id}
                disabled={removing !== null}
                onClick={() => remove(a.id)}
              >
                <Trash2 {...ICON} />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {full ? (
        <p className="text-sm text-muted">
          This campaign has reached the limit of {MAX_ATTACHMENTS} files or 10 MB. Remove one to attach another.
        </p>
      ) : (
        <Dropzone
          state={state}
          onFile={upload}
          accept={ACCEPT}
          acceptLabel="PDF, PNG, JPG or DOCX"
          maxBytes={left}
          tooLargeHint={`Attachments can total at most 10 MB per campaign; ${size(left)} is left.`}
        />
      )}
    </div>
  );
}
