"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FollowupsSection } from "@/components/campaigns/followups-section";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { followupInput, initialFollowupDraft, type FollowupAccess } from "@/lib/campaign/followup-editor";
import type { FollowupStepInput } from "@/lib/campaign/followup-rules";
import type { TemplateOption } from "@/lib/campaign/queries";
import { GLOSSARY_TOOLTIP } from "@/lib/copy/plain";
import type { CampaignMode } from "@/lib/db/types";
import type { UnresolvedRow } from "@/lib/campaign/schedule";
import { saveFollowupsAction } from "../actions";
import { saveTemplateAction } from "../../templates/actions";
import { Unresolved } from "./unresolved";
import { WizardFooter, stepHref } from "./wizard-footer";

/** Step 3: optional follow-ups, sent in the same thread only to people who haven't replied. */
export function FollowupsStep({
  campaignId,
  mode,
  saved,
  templates,
  firstSubject,
  access,
  mailboxEmail,
  canReconnect,
}: {
  campaignId: string;
  mode: CampaignMode;
  saved: FollowupStepInput[];
  templates: TemplateOption[];
  firstSubject: string | null;
  access: FollowupAccess;
  mailboxEmail: string;
  canReconnect: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = React.useState(() => initialFollowupDraft(saved, templates));
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [unresolved, setUnresolved] = React.useState<{ rows: UnresolvedRow[]; total: number; step: number } | null>(null);

  async function next() {
    // Untouched and never set: nothing to save.
    if (mode !== "send" || (!draft.enabled && saved.length === 0)) {
      router.push(stepHref(campaignId, "review"));
      return;
    }
    const input = followupInput(draft);
    if (!input.ok) {
      setError(input.reason);
      return;
    }
    setBusy(true);
    setError(null);
    setUnresolved(null);
    try {
      const res = await saveFollowupsAction(campaignId, input.steps);
      if (res.ok) {
        router.push(stepHref(campaignId, "review"));
        return;
      }
      if ("unresolved" in res) setUnresolved(res.unresolved);
      setError(res.error);
    } catch {
      setError("We couldn't save your follow-ups. Nothing changed. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Follow-ups" className="flex flex-col gap-6">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          {unresolved && (
            <Unresolved rows={unresolved.rows} total={unresolved.total} step={unresolved.step} verb="Nothing was saved." />
          )}
          <FollowupsSection
            templates={templates}
            value={draft}
            onChange={(d) => {
              setDraft(d);
              setError(null);
            }}
            firstSubject={firstSubject}
            mode={mode}
            access={access}
            mailboxEmail={mailboxEmail}
            canReconnect={canReconnect}
            // Follow-ups use the campaign owner's templates (R28), so only the owner writes one here.
            onCreateTemplate={canReconnect ? saveTemplateAction : undefined}
            error={error}
            draftReason="This campaign saves Gmail drafts, and drafts can't have follow-ups. To use them, choose Send for me under More options on the next step."
          />
          {mode === "draft" && error && (
            <Callout tone="danger" title="Not saved">
              {error}
            </Callout>
          )}
        </div>
        <aside aria-label="About follow-ups" className="flex flex-col gap-3 text-sm text-muted lg:pt-1">
          <h3 className="text-base font-medium text-text">How follow-ups work</h3>
          <p>{GLOSSARY_TOOLTIP.followup}</p>
          <p>They go out in the same email thread, so the person sees your first email right above.</p>
          <p>As soon as someone replies, Vigor stops following up with them.</p>
          <p>This step is optional. You can skip it and add follow-ups later from the campaign page.</p>
        </aside>
      </div>
      <WizardFooter back={{ href: stepHref(campaignId, "people"), label: "People" }}>
        <Button variant="primary" loading={busy} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
