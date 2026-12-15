"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { SuppressionKind, SuppressionReason } from "@/lib/db/types";
import { addSuppressionAction, removeSuppressionAction, uploadSuppressionsAction } from "./actions";

const REASON_OPTIONS: { value: SuppressionReason; label: string }[] = [
  { value: "manual", label: "Manual" },
  { value: "client", label: "Existing client" },
  { value: "competitor", label: "Competitor" },
  { value: "bounce", label: "Bounced" },
  { value: "complaint", label: "Complaint" },
];
const KIND_OPTIONS = [
  { value: "email", label: "Email address" },
  { value: "domain", label: "Whole domain" },
];

export function AddSuppressionDialog() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [kind, setKind] = React.useState<SuppressionKind>("domain");
  const [value, setValue] = React.useState("");
  const [reason, setReason] = React.useState<SuppressionReason>("manual");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const res = await addSuppressionAction({ kind, value, reason });
      if (res.ok) {
        toast({
          title: res.added ? "Added to the do-not-email list" : "Already on the list",
          tone: res.added ? "success" : "neutral",
        });
        setOpen(false);
        setValue("");
        router.refresh();
      } else {
        setErrors(res.errors ?? {});
        if (!res.errors) setError(res.error ?? "Could not add it.");
      }
    } catch {
      setError("We could not add it. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" icon={<Plus {...ICON} />}>
          Add to the list
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Add to the do-not-email list</DialogTitle>
            <DialogDescription>Nobody on this list is ever emailed, whoever imports them.</DialogDescription>
          </DialogHeader>
          {error && (
            <Callout tone="danger" title="Not added">
              {error}
            </Callout>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type" error={errors.kind}>
              <Select value={kind} onValueChange={(v) => setKind(v as SuppressionKind)} options={KIND_OPTIONS} />
            </Field>
            <Field label="Why" error={errors.reason}>
              <Select value={reason} onValueChange={(v) => setReason(v as SuppressionReason)} options={REASON_OPTIONS} />
            </Field>
          </div>
          <Field
            label={kind === "email" ? "Email address" : "Domain"}
            hint={
              kind === "domain"
                ? "Covers everyone at that company, including subdomains: example.com also blocks anyone@eu.example.com."
                : undefined
            }
            error={errors.value}
          >
            <Input value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoFocus />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button">Cancel</Button>
            </DialogClose>
            <Button type="submit" variant="primary" loading={busy}>
              Add
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const MAX_BYTES = 1024 * 1024;

export function UploadSuppressionsDialog() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState<SuppressionReason>("manual");
  const [state, setState] = React.useState<DropzoneState>({ status: "idle" });

  async function onFile(file: File) {
    setState({ status: "uploading", fileName: file.name, progress: 50 });
    const body = new FormData();
    body.set("file", file);
    body.set("reason", reason);
    try {
      const res = await uploadSuppressionsAction(body);
      if (res.ok) {
        const parts = [`${res.added} added`, `${res.skipped} skipped as duplicates`];
        if (res.invalid) parts.push(`${res.invalid} ${res.invalid === 1 ? "line" : "lines"} not an email or domain`);
        setState({ status: "done", fileName: file.name, detail: parts.join(", ") });
        router.refresh();
      } else {
        setState({ status: "error", message: res.errors?.file ?? res.errors?.reason ?? res.error ?? "Upload failed." });
      }
    } catch {
      setState({ status: "error", message: "We could not read that file. Try again in a moment." });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setState({ status: "idle" });
      }}
    >
      <DialogTrigger asChild>
        <Button icon={<Upload {...ICON} />}>Upload a list</Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Upload a do-not-email list</DialogTitle>
            <DialogDescription>
              A CSV or text file with one email or domain per line. A header row is fine. Anyone already on the list is skipped.
            </DialogDescription>
          </DialogHeader>
          <Field label="Why (for everyone in the file)">
            <Select value={reason} onValueChange={(v) => setReason(v as SuppressionReason)} options={REASON_OPTIONS} />
          </Field>
          <Dropzone
            state={state}
            onFile={onFile}
            accept=".csv,.txt,text/csv"
            acceptLabel="CSV"
            maxBytes={MAX_BYTES}
            tooLargeHint="Split it into smaller files."
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function RemoveSuppressionButton({ id, value }: { id: string; value: string }) {
  const router = useRouter();
  const toast = useToast();
  async function remove() {
    try {
      const res = await removeSuppressionAction(id);
      if (!res.ok) {
        toast({ title: "Nothing changed", description: res.error, tone: "danger" });
        return;
      }
      toast({ title: "Removed from the list", tone: "success" });
      router.refresh();
    } catch {
      toast({ title: "Nothing changed", description: "Try again in a moment.", tone: "danger" });
    }
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Remove ${value}`}>
          <Trash2 {...ICON} />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        title={`Remove ${value} from the list?`}
        description="They could be emailed again by any campaign that includes them. Do this only if they were added by mistake."
        confirmLabel="Remove"
        cancelLabel="Keep on the list"
        onConfirm={remove}
      />
    </AlertDialog>
  );
}
