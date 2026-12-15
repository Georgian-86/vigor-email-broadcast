"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import type { CampaignMode } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { CopyFields, copyErrors, copyValue, type CopyValue } from "@/components/campaigns/copy-fields";
import { saveCopiesAction, saveModeAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

const OPTIONS: { value: CampaignMode; title: string; body: string; Icon: typeof Send }[] = [
  {
    value: "draft",
    title: "Create Gmail drafts",
    body: "Each email is saved to Drafts in your Gmail on the same schedule. You read it, adjust it and press send yourself.",
    Icon: FileText,
  },
  {
    value: "send",
    title: "Send automatically",
    body: "Emails go out from your mailbox inside the sending window, about 25–35 seconds apart, within your daily cap.",
    Icon: Send,
  },
];

export function ModeStep({
  campaignId,
  mode,
  followups = 0,
  copies = { cc: [], bcc: [] },
  senderEmail,
}: {
  campaignId: string;
  mode: CampaignMode;
  /** Follow-up steps already set (Task 20): Gmail drafts drop them. */
  followups?: number;
  /** The saved CC and BCC (owner request 2026-12-15). */
  copies?: { cc: string[]; bcc: string[] };
  /** The campaign's mailbox, which cannot be copied on its own emails. */
  senderEmail?: string;
}) {
  const router = useRouter();
  const [value, setValue] = React.useState<CampaignMode>(mode);
  const [copy, setCopy] = React.useState<CopyValue>(() => copyValue(copies));
  const copyInvalid = Object.keys(copyErrors(copy, senderEmail)).length > 0;
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function next() {
    setBusy(true);
    setError(null);
    try {
      const res = await saveModeAction(campaignId, value);
      const saved = res.ok ? await saveCopiesAction(campaignId, copy.cc, copy.bcc) : res;
      if (!saved.ok) setError(saved.error);
      else router.push(stepHref(campaignId, "schedule"));
    } catch {
      setError("We could not save the mode. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Mode" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <div
        role="radiogroup"
        aria-label="How emails go out"
        className="grid max-w-3xl gap-4 md:grid-cols-2"
        onKeyDown={(e) => {
          // Roving focus: arrow keys move the choice, as in a native radio group.
          if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
          e.preventDefault();
          const i = OPTIONS.findIndex((o) => o.value === value);
          const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
          const nextOption = OPTIONS[(i + step + OPTIONS.length) % OPTIONS.length];
          setValue(nextOption.value);
          e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${nextOption.value}"]`)?.focus();
        }}
      >
        {OPTIONS.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-value={o.value}
              onClick={() => setValue(o.value)}
              className={cn(
                "focus-ring flex cursor-pointer flex-col gap-3 rounded-md border bg-surface-1 p-6 text-left shadow-raised transition-colors hover:bg-surface-2",
                on ? "border-accent-text bg-accent-subtle hover:bg-accent-subtle" : "border-border",
              )}
            >
              <span className="flex items-center gap-2">
                <o.Icon {...ICON} className={on ? "text-accent-text" : "text-muted"} />
                <span className="text-base font-medium text-text">{o.title}</span>
              </span>
              <span className="text-sm text-muted">{o.body}</span>
            </button>
          );
        })}
      </div>
      {value === "draft" && followups > 0 && (
        <Callout tone="warning" title="Gmail drafts have no follow-ups" className="max-w-3xl">
          The {followups === 1 ? "follow-up" : `${followups} follow-ups`} you set will be removed.
        </Callout>
      )}
      <CopyFields value={copy} onChange={setCopy} senderEmail={senderEmail} />
      <WizardFooter back={{ href: stepHref(campaignId, "template"), label: "Template" }}>
        <Button variant="primary" loading={busy} disabled={copyInvalid} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
