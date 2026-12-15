"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, FileText, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { UnresolvedRow } from "@/lib/campaign/schedule";
import { scheduleAction } from "../actions";
import { Unresolved } from "./unresolved";
import { WizardFooter } from "./wizard-footer";

/** The toast line for contacts scheduleCampaign re-checked and skipped (suppressed, queued elsewhere, unconfirmed). */
export function skippedLine(k: number): string {
  return `${k} ${k === 1 ? "person was" : "people were"} skipped: on the do-not-email list, already being emailed in another campaign, or Gmail didn't confirm their last email.`;
}

/** Review & start's one primary action; server-side failures show above the footer. */
export function ScheduleButton({
  campaignId,
  label,
  disabled,
  back,
  startsNow = false,
  drafts = false,
  prepare,
}: {
  campaignId: string;
  label: string;
  /** Start now: the queue starts at once (still paced), so say "Started", not "Scheduled". */
  startsNow?: boolean;
  drafts?: boolean;
  disabled: boolean;
  back: { href: string; label: string };
  /** Runs first (saves the shown When choice); false stops without scheduling. */
  prepare?: () => Promise<boolean>;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [unresolved, setUnresolved] = React.useState<{ rows: UnresolvedRow[]; total: number; step: number } | null>(null);

  async function schedule() {
    setBusy(true);
    setError(null);
    setUnresolved(null);
    try {
      if (prepare && !(await prepare())) return;
      const res = await scheduleAction(campaignId);
      if (res.ok) {
        const what = `${res.queued} ${drafts ? (res.queued === 1 ? "draft" : "drafts") : res.queued === 1 ? "email" : "emails"}`;
        toast({
          title: startsNow ? `Started ${what}` : `Scheduled ${what}`,
          // Re-checked at schedule time (suppressed, queued elsewhere, unconfirmed delivery): marked skipped.
          description: res.skipped ? skippedLine(res.skipped) : undefined,
          tone: "success",
        });
        router.push(`/campaigns/${campaignId}`);
        return;
      }
      if ("unresolved" in res) setUnresolved(res.unresolved);
      else setError(res.error);
    } catch {
      setError("We could not start the campaign. Nothing was queued. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const icon = drafts ? <FileText {...ICON} /> : startsNow ? <Send {...ICON} /> : <CalendarClock {...ICON} />;
  return (
    <>
      {unresolved && <Unresolved rows={unresolved.rows} total={unresolved.total} step={unresolved.step} />}
      {error && (
        <Callout tone="danger" title="Not started">
          {error}
        </Callout>
      )}
      <WizardFooter back={back}>
        <Button variant="primary" icon={icon} disabled={disabled} loading={busy} onClick={schedule}>
          {label}
        </Button>
      </WizardFooter>
    </>
  );
}
