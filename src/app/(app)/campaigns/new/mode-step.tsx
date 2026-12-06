"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import type { CampaignMode } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { saveModeAction } from "../actions";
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
    body: "Emails go out from your mailbox inside the sending window, 90 to 300 seconds apart, within your daily cap.",
    Icon: Send,
  },
];

/** Shown on the draft option for OAuth mailboxes (same sentence the server rejects with). */
export const DRAFT_OAUTH_COPY = "Draft mode needs domain-wide delegation; this mailbox is connected with send-only access.";

export function ModeStep({
  campaignId,
  mode,
  sendOnly = false,
}: {
  campaignId: string;
  mode: CampaignMode;
  /** The campaign's mailbox is connected with per-user OAuth (gmail.send only): no Gmail drafts. */
  sendOnly?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = React.useState<CampaignMode>(sendOnly ? "send" : mode);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function next() {
    setBusy(true);
    setError(null);
    try {
      const res = await saveModeAction(campaignId, value);
      if (!res.ok) setError(res.error);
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
          const choices = OPTIONS.filter((o) => !(sendOnly && o.value === "draft"));
          const i = choices.findIndex((o) => o.value === value);
          const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
          const nextOption = choices[(i + step + choices.length) % choices.length];
          setValue(nextOption.value);
          e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${nextOption.value}"]`)?.focus();
        }}
      >
        {OPTIONS.map((o) => {
          const on = value === o.value;
          const blocked = sendOnly && o.value === "draft";
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={blocked || undefined}
              aria-describedby={blocked ? "draft-oauth-note" : undefined}
              tabIndex={on ? 0 : -1}
              data-value={o.value}
              onClick={() => !blocked && setValue(o.value)}
              className={cn(
                "focus-ring flex flex-col gap-3 rounded-md border bg-surface-1 p-6 text-left shadow-raised transition-colors",
                blocked ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-surface-2",
                on ? "border-accent-text bg-accent-subtle hover:bg-accent-subtle" : "border-border",
              )}
            >
              <span className="flex items-center gap-2">
                <o.Icon {...ICON} className={on ? "text-accent-text" : "text-muted"} />
                <span className="text-base font-medium text-text">{o.title}</span>
              </span>
              <span className="text-sm text-muted">{o.body}</span>
              {blocked && (
                <span id="draft-oauth-note" className="text-sm text-warning">
                  {DRAFT_OAUTH_COPY}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <WizardFooter back={{ href: stepHref(campaignId, "template"), label: "Template" }}>
        <Button variant="primary" loading={busy} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
