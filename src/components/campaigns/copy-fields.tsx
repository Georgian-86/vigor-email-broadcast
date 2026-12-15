"use client";

import * as React from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  MAX_COPY_ADDRESSES,
  copyProblemText,
  parseCopyRecipients,
  type CopyField,
} from "@/lib/campaign/copy-recipients";

export type CopyValue = { cc: string; bcc: string };

/** The typed lists as the inputs show them. */
export const copyValue = (v: { cc: readonly string[]; bcc: readonly string[] }): CopyValue => ({
  cc: v.cc.join(", "),
  bcc: v.bcc.join(", "),
});

/** Per-field problems in plain words; empty when both fields are fine. */
export function copyErrors(value: CopyValue, senderEmail?: string): Partial<Record<CopyField, string>> {
  const res = parseCopyRecipients(value, senderEmail);
  if (res.ok) return {};
  const out: Partial<Record<CopyField, string>> = {};
  for (const p of res.problems) out[p.field] = out[p.field] ? `${out[p.field]} ${copyProblemText(p)}` : copyProblemText(p);
  return out;
}

/**
 * CC and BCC for a batch of contacts (owner request 2026-12-15). Both optional. Every email to
 * the batch carries them, follow-ups included. Errors show once the rep leaves a field.
 */
export function CopyFields({
  value,
  onChange,
  senderEmail,
  description,
  bare = false,
}: {
  value: CopyValue;
  onChange: (v: CopyValue) => void;
  senderEmail?: string;
  /** One line under the heading; defaults to the wizard's wording. */
  description?: string;
  /** Inside a Disclosure that already names the section: no card and no heading of its own. */
  bare?: boolean;
}) {
  const [touched, setTouched] = React.useState<Partial<Record<CopyField, boolean>>>({});
  const errors = copyErrors(value, senderEmail);
  const field = (name: CopyField, label: string, hint: string) => (
    <Field label={label} hint={hint} optional error={touched[name] ? errors[name] : undefined}>
      <Input
        name={name}
        type="text"
        inputMode="email"
        autoComplete="off"
        spellCheck={false}
        placeholder="name@example.com, another@example.com"
        value={value[name]}
        onChange={(e) => onChange({ ...value, [name]: e.target.value })}
        onBlur={() => setTouched((t) => ({ ...t, [name]: true }))}
      />
    </Field>
  );
  return (
    <fieldset
      className={
        bare
          ? "flex flex-col gap-4"
          : "flex max-w-3xl flex-col gap-4 rounded-md border border-border bg-surface-1 p-6 shadow-raised"
      }
    >
      <legend className="sr-only">CC and BCC</legend>
      <div className="flex flex-col gap-1">
        {!bare && <h3 className="text-base font-medium text-text">CC and BCC</h3>}
        <p className="text-sm text-muted">
          {description ??
            "Copy teammates on every email in this campaign, follow-ups included. Leave both empty to send to the contact only."}
        </p>
      </div>
      {field("cc", "CC", `The contact sees these addresses. Separate them with commas, up to ${MAX_COPY_ADDRESSES}.`)}
      {field("bcc", "BCC", `Hidden from the contact. Separate them with commas, up to ${MAX_COPY_ADDRESSES}.`)}
    </fieldset>
  );
}
