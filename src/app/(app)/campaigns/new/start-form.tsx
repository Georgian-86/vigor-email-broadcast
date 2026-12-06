"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Callout } from "@/components/ui/callout";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { MailboxOption } from "@/lib/campaign/queries";
import { createDraftAction } from "../actions";
import { stepHref } from "./wizard-footer";

/** Name the campaign and pick the sending mailbox; creates the draft the wizard then fills in. */
export function StartForm({ mailboxes }: { mailboxes: MailboxOption[] }) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [mailboxId, setMailboxId] = React.useState(mailboxes[0]?.id ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [nameError, setNameError] = React.useState<string | undefined>();
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Give the campaign a name, for example the list or the offer.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await createDraftAction(name, mailboxId);
      if (!res.ok) setError(res.error);
      else router.push(stepHref(res.id, "contacts"));
    } catch {
      setError("We could not create the campaign. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-6 rounded-md bg-surface-1 p-6 shadow-raised">
      {error && (
        <Callout tone="danger" title="Not created">
          {error}
        </Callout>
      )}
      <Field label="Campaign name" hint="Only your team sees this." error={nameError}>
        <Input
          value={name}
          maxLength={120}
          onChange={(e) => {
            setName(e.target.value);
            setNameError(undefined);
          }}
          autoFocus
        />
      </Field>
      {mailboxes.length > 1 ? (
        <Field label="Send from" hint="One of your own mailboxes.">
          <Select
            value={mailboxId}
            onValueChange={setMailboxId}
            options={mailboxes.map((m) => ({ value: m.id, label: m.email }))}
          />
        </Field>
      ) : (
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-text">Send from</p>
          <p className="font-mono text-sm text-muted">{mailboxes[0]?.email}</p>
        </div>
      )}
      <div>
        <Button type="submit" variant="primary" loading={busy}>
          Start with contacts
        </Button>
      </div>
    </form>
  );
}
