"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FollowupsSection } from "@/components/campaigns/followups-section";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  followupInput,
  initialFollowupDraft,
  type FollowupAccess,
  type FollowupTemplate,
} from "@/lib/campaign/followup-editor";
import type { FollowupStepInput } from "@/lib/campaign/followup-rules";
import type { CampaignMode, CampaignStatus } from "@/lib/db/types";
import type { UnresolvedRow } from "@/lib/campaign/schedule";
import { saveFollowupsAction } from "../actions";
import { saveTemplateAction } from "../../templates/actions";
import { Unresolved } from "../new/unresolved";

/** Task 20: add or change follow-ups after launch. Saving applies to follow-ups not yet sent. */
export function FollowupsPanel({
  campaignId,
  status,
  mode,
  saved,
  templates,
  firstSubject,
  access,
  mailboxEmail,
  canReconnect,
}: {
  campaignId: string;
  status: CampaignStatus;
  mode: CampaignMode;
  saved: FollowupStepInput[];
  templates: FollowupTemplate[];
  firstSubject: string | null;
  access: FollowupAccess;
  mailboxEmail: string;
  canReconnect: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const savedJson = JSON.stringify(saved);
  const initial = () => initialFollowupDraft(saved, templates);
  const [draft, setDraft] = React.useState(initial);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [unresolved, setUnresolved] = React.useState<{
    rows: UnresolvedRow[];
    total: number;
    step: number;
  } | null>(null);
  // Reset to the saved steps when they change (after Save). Only then: a refresh that merely
  // brings a new template list (Task 21: one written in place) must not drop unsaved edits.
  const [syncedJson, setSyncedJson] = React.useState(savedJson);
  if (syncedJson !== savedJson) {
    setSyncedJson(savedJson);
    setDraft(initial());
  }

  const current = followupInput(draft);
  const dirty = !current.ok || JSON.stringify(current.steps) !== savedJson;

  async function save() {
    const input = followupInput(draft);
    if (!input.ok) {
      setError(input.reason);
      return;
    }
    setError(null);
    setUnresolved(null);
    setBusy(true);
    try {
      const res = await saveFollowupsAction(campaignId, input.steps);
      if (!res.ok) {
        if ("unresolved" in res) setUnresolved(res.unresolved);
        else setError(res.error);
        return;
      }
      const n = input.steps.length;
      toast({
        tone: "success",
        title: n
          ? `Follow-ups saved: ${n} ${n === 1 ? "step" : "steps"}`
          : "Follow-ups turned off",
        description: res.cancelled
          ? `${res.cancelled} queued ${res.cancelled === 1 ? "follow-up was" : "follow-ups were"} cancelled.`
          : undefined,
      });
      router.refresh();
    } catch {
      setError("We could not save the follow-ups. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <FollowupsSection
      templates={templates}
      value={draft}
      onChange={(d) => {
        setDraft(d);
        setError(null);
        setUnresolved(null);
      }}
      firstSubject={firstSubject}
      mode={mode}
      access={access}
      mailboxEmail={mailboxEmail}
      canReconnect={canReconnect}
      // Follow-ups use the campaign owner's templates (R28), so only the owner writes one here.
      onCreateTemplate={canReconnect ? saveTemplateAction : undefined}
      embedded
      // Unreachable from the campaign page, which shows no follow-ups card once a campaign is
      // stopped (simple UI Task 3). Kept so the panel stays read-only wherever it is rendered.
      locked={status === "cancelled" ? "This campaign was cancelled, so its follow-ups cannot change." : null}
      error={error}
      footer={
        mode === "send" &&
        status !== "cancelled" &&
        (dirty || error || unresolved) ? (
          <div className="flex flex-col gap-4">
            {unresolved && (
              <Unresolved
                rows={unresolved.rows}
                total={unresolved.total}
                step={unresolved.step}
                verb="Nothing was saved."
              />
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" loading={busy} onClick={save}>
                Save follow-ups
              </Button>
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => setDraft(initial())}
              >
                Discard changes
              </Button>
              <span className="text-sm text-muted">
                Changes apply to follow-ups not sent yet.
              </span>
            </div>
          </div>
        ) : null
      }
    />
  );
}
