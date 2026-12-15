"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { UnresolvedRow } from "@/lib/campaign/schedule";
import { scheduleAction } from "../actions";
import { Unresolved } from "./unresolved";
import { useReviewPending } from "./review-client";
import { WizardFooter } from "./wizard-footer";

/** The Review step's primary action; server-side failures show above the footer. */
export function ScheduleButton({
  campaignId,
  label,
  disabled,
  back,
  startsNow = false,
}: {
  campaignId: string;
  label: string;
  /** Send now: the queue starts at once (still paced), so say "Started", not "Scheduled". */
  startsNow?: boolean;
  disabled: boolean;
  back: { href: string; label: string };
}) {
  const router = useRouter();
  const toast = useToast();
  const pending = useReviewPending();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [unresolved, setUnresolved] = React.useState<{ rows: UnresolvedRow[]; total: number; step: number } | null>(null);

  async function schedule() {
    setBusy(true);
    setError(null);
    setUnresolved(null);
    try {
      const res = await scheduleAction(campaignId);
      if (res.ok) {
        const what = `${res.queued} ${res.queued === 1 ? "email" : "emails"}`;
        toast({
          title: startsNow ? `Started ${what}` : `Scheduled ${what}`,
          // Re-checked at schedule time (suppressed, queued elsewhere, unconfirmed delivery): marked skipped.
          description: res.skipped
            ? `${res.skipped} ${res.skipped === 1 ? "person was" : "people were"} skipped: on the do-not-email list, already being emailed in another campaign, or Gmail didn't confirm their last email.`
            : undefined,
          tone: "success",
        });
        router.push(`/campaigns/${campaignId}`);
        return;
      }
      if ("unresolved" in res) setUnresolved(res.unresolved);
      else setError(res.error);
    } catch {
      setError("We couldn't start the campaign. Nothing was sent. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {unresolved && <Unresolved rows={unresolved.rows} total={unresolved.total} step={unresolved.step} />}
      {error && (
        <Callout tone="danger" title="Not started">
          {error}
        </Callout>
      )}
      <WizardFooter back={back}>
        <Button
          variant="primary"
          icon={startsNow ? <Send {...ICON} /> : <CalendarClock {...ICON} />}
          disabled={disabled || pending}
          loading={busy}
          onClick={schedule}
        >
          {label}
        </Button>
      </WizardFooter>
    </>
  );
}
