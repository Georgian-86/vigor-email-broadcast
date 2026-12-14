"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { TemplateEditor } from "@/components/ui/template-editor";
import { followupTemplateInput, reSubject } from "@/lib/campaign/followup-editor";
import { utf8Bytes, validateTemplate, type TemplateFieldErrors, type TemplateInput } from "@/lib/template/validate";

/** The Templates page's save action result (saveTemplateAction), passed in by the page. */
export type CreateTemplateResult = { ok: true; id: string } | { ok: false; errors?: TemplateFieldErrors; error?: string };
export type CreateTemplate = (input: TemplateInput) => Promise<CreateTemplateResult>;

const kb = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

export interface NewFollowupTemplateFormProps {
  /** Step 0's subject as stored; null while no first template is chosen. */
  firstSubject: string | null;
  /** The Templates page's create path (saveTemplateAction): same validation and policy checks. */
  onCreate: CreateTemplate;
  onCreated: (template: { id: string; name: string }) => void;
  onCancel: () => void;
}

/**
 * Task 21 Part B: a compact template editor for a follow-up. Name and body only: the subject is
 * the first email's with "Re:" (FOLLOWUP_TEMPLATE_SUBJECT is stored), and follow-ups take no files.
 * Nothing is saved unless the server accepts it.
 */
export function NewFollowupTemplateForm({ firstSubject, onCreate, onCreated, onCancel }: NewFollowupTemplateFormProps) {
  const [name, setName] = React.useState("");
  const [body, setBody] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState<TemplateFieldErrors>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const input = followupTemplateInput(name, body);
  const v = validateTemplate(input);
  const clientErrors: TemplateFieldErrors = v.ok ? {} : v.errors;
  const errorFor = (f: "name" | "body_text") => (submitted ? clientErrors[f] : undefined) ?? serverErrors[f];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation(); // the wizard may sit inside another form
    setSubmitted(true);
    setServerErrors({});
    setError(null);
    if (!v.ok) return;
    setBusy(true);
    try {
      const res = await onCreate(v.value);
      if (!res.ok) {
        if (res.errors) setServerErrors(res.errors);
        // The subject is ours, not the rep's: say so if the server ever refuses it.
        const subjectError = res.errors?.subject ? ` Subject: ${res.errors.subject}` : "";
        setError((res.error ?? "Some fields need attention. Fix them and save again.") + subjectError);
        return;
      }
      onCreated({ id: res.id, name: v.value.name });
    } catch {
      setError("We could not save the template. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4" aria-label="New follow-up template">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <Field label="Name" hint="Shown in the template pickers and on the Templates page." error={errorFor("name")}>
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={200} autoFocus />
      </Field>
      <p className="text-sm text-muted">
        Subject: <span className="font-mono text-text">{firstSubject ? reSubject(firstSubject) : "Re: the first email's subject"}</span>{" "}
        <span className="text-xs text-faint">(automatic)</span>
      </p>
      <Field
        label="Body"
        hint={`${kb(utf8Bytes(body))} of 20 KB. Placeholders like {{first_name}} or {{company|your team}} and {spintax|variants} work as in Templates.`}
        error={errorFor("body_text")}
      >
        <TemplateEditor value={body} onValueChange={setBody} rows={8} />
      </Field>
      <DialogFooter>
        <Button variant="ghost" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={busy}>
          Save template
        </Button>
      </DialogFooter>
    </form>
  );
}

/** The dialog around NewFollowupTemplateForm: focus stays inside, Esc closes, nothing is kept. */
export function NewFollowupTemplateDialog({
  open,
  onOpenChange,
  ...form
}: Omit<NewFollowupTemplateFormProps, "onCancel"> & { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>New follow-up template</DialogTitle>
          <DialogDescription>Saved to your templates like any other, and picked here.</DialogDescription>
        </DialogHeader>
        {open && <NewFollowupTemplateForm {...form} onCancel={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
