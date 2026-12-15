"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { CopyFields, copyErrors, copyValue, type CopyValue } from "@/components/campaigns/copy-fields";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { Stepper, type Step } from "@/components/ui/stepper";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { MAX_IMPORT_BYTES } from "@/lib/import/limits";
import type { ColumnMapping, ImportPreview } from "@/lib/import/preview";
import { confirmImport, parseUpload, previewImport, type ConfirmResult, type UploadInfo } from "./actions";
import { PreviewTabs } from "./preview-tabs";

type Upload = { base64: string; filename: string; info: UploadInfo };
type Stage = "upload" | "map" | "review" | "done";
const NONE = "__none__"; // Radix Select forbids an empty-string item value
const FIELDS = [
  { key: "email", label: "Email", hint: "Required. The column that holds each prospect's address." },
  { key: "first_name", label: "First name", hint: "Used for {{first_name}} in templates." },
  { key: "last_name", label: "Last name", hint: "Used for {{last_name}} in templates." },
  { key: "company", label: "Company", hint: "Used for {{company}} in templates." },
] as const;

function readFile(file: File, onProgress: (pct: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result).split(",", 2)[1] ?? "");
    reader.readAsDataURL(file);
  });
}

export function ImportFlow({
  campaignId,
  copies,
}: {
  campaignId?: string;
  /** Importing into a live campaign: this batch's CC and BCC start from the campaign's last. */
  copies?: { cc: string[]; bcc: string[]; senderEmail?: string };
}) {
  const toast = useToast();
  const [stage, setStage] = React.useState<Stage>("upload");
  const [drop, setDrop] = React.useState<DropzoneState>({ status: "idle" });
  const [upload, setUpload] = React.useState<Upload | null>(null);
  const [mapping, setMapping] = React.useState<Partial<Record<(typeof FIELDS)[number]["key"], string>>>({});
  const [preview, setPreview] = React.useState<ImportPreview | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState<ConfirmResult | null>(null);
  const [copy, setCopy] = React.useState<CopyValue>(() => copyValue(copies ?? { cc: [], bcc: [] }));
  const copyInvalid = copies !== undefined && Object.keys(copyErrors(copy, copies.senderEmail)).length > 0;

  const steps: Step[] = (["Upload", "Map columns", "Review"] as const).map((label, i) => {
    const at = { upload: 0, map: 1, review: 2, done: 3 }[stage];
    return { label, state: i < at ? "complete" : i === at ? "current" : "upcoming" };
  });

  async function onFile(file: File) {
    setError(null);
    setDrop({ status: "uploading", fileName: file.name, progress: 0 });
    try {
      const base64 = await readFile(file, (progress) => setDrop({ status: "uploading", fileName: file.name, progress }));
      const info = await parseUpload(base64, file.name);
      if (!info.ok) {
        setDrop({ status: "error", message: info.error });
        return;
      }
      setUpload({ base64, filename: file.name, info });
      setMapping(info.suggested);
      setDrop({ status: "done", fileName: file.name, detail: `${info.rowCount} rows, ${info.headers.length} columns` });
      setStage("map");
    } catch {
      setDrop({ status: "error", message: "We could not read that file. Check that it is a .csv or .xlsx and try again." });
    }
  }

  const fullMapping = (): ColumnMapping => ({ email: mapping.email ?? "", ...mapping });

  async function check() {
    if (!upload || !mapping.email) return;
    setBusy(true);
    setError(null);
    try {
      const res = await previewImport(upload.base64, upload.filename, fullMapping());
      if (!res.ok) setError(res.error);
      else {
        setPreview(res.preview);
        setStage("review");
      }
    } catch {
      setError("We could not check the contacts. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!upload) return;
    setBusy(true);
    setError(null);
    try {
      const res = await confirmImport(
        upload.base64,
        upload.filename,
        fullMapping(),
        campaignId,
        copies ? copy : undefined,
      );
      if (!res.ok) setError(res.error);
      else {
        setSaved(res);
        setStage("done");
        toast({ title: `Saved ${res.saved} ${res.saved === 1 ? "contact" : "contacts"}`, tone: "success" });
      }
    } catch {
      setError("We could not save the contacts, so nothing was imported. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setStage("upload");
    setDrop({ status: "idle" });
    setUpload(null);
    setPreview(null);
    setSaved(null);
    setError(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <Stepper steps={steps} className="max-w-xl" />
      {error && stage !== "upload" && (
        <Callout tone="danger" title={stage === "review" ? "Could not save" : "Could not check contacts"}>
          {error}
        </Callout>
      )}

      {stage === "upload" && (
        <Dropzone
          state={drop}
          onFile={onFile}
          accept=".csv,.xlsx"
          acceptLabel="CSV or XLSX"
          maxBytes={MAX_IMPORT_BYTES}
          className="max-w-xl"
        />
      )}

      {stage === "map" && upload && (
        <section aria-label="Map columns" className="flex flex-col gap-6">
          <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <Field key={f.key} label={f.label} hint={f.hint} optional={f.key !== "email"}>
                <Select
                  placeholder={f.key === "email" ? "Choose a column" : "Not in this file"}
                  value={mapping[f.key] ?? (f.key === "email" ? undefined : NONE)}
                  onValueChange={(v) =>
                    setMapping((m) => {
                      const next = { ...m };
                      if (v === NONE) delete next[f.key];
                      else next[f.key] = v;
                      return next;
                    })
                  }
                  options={[
                    ...(f.key === "email" ? [] : [{ value: NONE, label: "Not in this file" }]),
                    ...upload.info.headers.map((h) => ({ value: h, label: h })),
                  ]}
                />
              </Field>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-base text-text">First {upload.info.sample.length} rows of {upload.filename}</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  {upload.info.headers.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {upload.info.sample.map((r, i) => (
                  <TableRow key={i}>
                    {upload.info.headers.map((h) => (
                      <TableCell key={h} className="max-w-64 truncate">
                        {r[h]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" icon={<ArrowLeft {...ICON} />} onClick={restart}>
              Choose another file
            </Button>
            <Button variant="primary" disabled={!mapping.email} loading={busy} onClick={check}>
              Check {upload.info.rowCount} {upload.info.rowCount === 1 ? "row" : "rows"}
            </Button>
          </div>
        </section>
      )}

      {stage === "review" && preview && (
        <section aria-label="Review" className="flex flex-col gap-6">
          <p className="text-sm text-muted">
            <span className="tabular font-mono text-text">{preview.new.length}</span> of{" "}
            <span className="tabular font-mono text-text">
              {preview.new.length + preview.suppressed.length + preview.invalid.length}
            </span>{" "}
            rows can be saved. The rest are held back and will not be saved.
            {preview.recentlyContacted > 0 &&
              ` ${preview.recentlyContacted} of them ${preview.recentlyContacted === 1 ? "was" : "were"} emailed by the team in the last 14 days: check the badges before you send.`}
          </p>
          <PreviewTabs preview={preview} />
          {copies && (
            <CopyFields
              value={copy}
              onChange={setCopy}
              senderEmail={copies.senderEmail}
              description="Copied on every email to the contacts you add from this file, follow-ups included. They start as this campaign's last CC and BCC: keep, change or clear them. Contacts already in the campaign keep theirs."
            />
          )}
          <div className="flex items-center gap-2">
            <Button variant="ghost" icon={<ArrowLeft {...ICON} />} onClick={() => setStage("map")}>
              Back to columns
            </Button>
            <Button variant="primary" disabled={preview.new.length === 0 || copyInvalid} loading={busy} onClick={save}>
              Save {preview.new.length} {preview.new.length === 1 ? "contact" : "contacts"}
            </Button>
          </div>
        </section>
      )}

      {stage === "done" && saved && (
        <section aria-label="Imported" className="rounded-md bg-surface-1 shadow-raised">
          <EmptyState
            icon={<CircleCheck {...ICON} />}
            title={`${saved.saved} ${saved.saved === 1 ? "contact" : "contacts"} saved`}
            description={
              campaignId
                ? saved.addError
                  ? `None were added to the campaign: ${saved.addError}`
                  : `${saved.linked} added to the campaign.${
                      saved.refused?.length
                        ? ` ${saved.refused.length} could not be added; see below.`
                        : " Contacts already in a draft are not duplicated."
                    }`
                : "They are ready to add to a campaign. Held-back rows were not saved."
            }
            action={
              <div className="flex items-center gap-2">
                <Button onClick={restart}>Import another file</Button>
                <Button asChild variant="ghost">
                  <Link href={campaignId ? `/campaigns/${campaignId}` : "/"}>
                    {campaignId ? "Back to campaign" : "Back to overview"}
                  </Link>
                </Button>
              </div>
            }
          />
          {!!saved.refused?.length && (
            <ul aria-label="Not added" className="flex flex-col gap-1 px-6 pb-6 text-sm">
              {saved.refused.map((r) => (
                <li key={r.contactId}>
                  <span className="font-mono text-text">{r.email}</span>{" "}
                  <span className="text-muted">{r.message}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
