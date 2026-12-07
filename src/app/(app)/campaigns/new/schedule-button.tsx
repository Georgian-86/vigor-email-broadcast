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
import { WizardFooter } from "./wizard-footer";

/** The Review step's primary action; server-side failures show above the footer. */
export function ScheduleButton({
  campaignId,
  label,
  disabled,
  attachments = 0,
  back,
  startsNow = false,
}: {
  campaignId: string;
  label: string;
  /** Send now: the queue starts at once (still paced), so say "Started", not "Scheduled". */
  startsNow?: boolean;
  disabled: boolean;
  /** Number of attached files; scheduling then needs the rep's explicit acknowledgement (R7). */
  attachments?: number;
  back: { href: string; label: string };
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [unresolved, setUnresolved] = React.useState<{ rows: UnresolvedRow[]; total: number } | null>(null);
  const [acknowledged, setAcknowledged] = React.useState(false);
  const ackId = React.useId();
  const [serverAsksAck, setServerAsksAck] = React.useState(false);
  const needsAck = attachments > 0 || serverAsksAck;

  async function schedule() {
    setBusy(true);
    setError(null);
    setUnresolved(null);
    try {
      const res = await scheduleAction(campaignId, { attachmentsAcknowledged: needsAck && acknowledged });
      if (res.ok) {
        const what = `${res.queued} ${res.queued === 1 ? "email" : "emails"}`;
        toast({ title: startsNow ? `Started ${what}` : `Scheduled ${what}`, tone: "success" });
        router.push(`/campaigns/${campaignId}`);
        return;
      }
      if ("unresolved" in res) setUnresolved(res.unresolved);
      else if ("needsAck" in res) setServerAsksAck(true);
      else setError(res.error);
    } catch {
      setError("We could not schedule the campaign. Nothing was queued. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {needsAck && (
        <Callout className="max-w-3xl" tone="warning" title={
            attachments > 1 ? `This campaign sends ${attachments} attachments` : "This campaign sends attachments"
          }>
          <div className="flex flex-col gap-3">
            <p>
              Cold emails with files are more likely to be filtered as spam, which can hurt every email sent from
              your mailbox. Consider linking to the file instead, or sending it once the prospect replies.
            </p>
            <label htmlFor={ackId} className="flex cursor-pointer items-start gap-2 text-sm text-text">
              <input
                id={ackId}
                type="checkbox"
                className="focus-ring mt-0.5 size-4 cursor-pointer rounded-sm accent-accent"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
              />
              I understand the deliverability risk and want to send these attachments.
            </label>
          </div>
        </Callout>
      )}
      {unresolved && <Unresolved rows={unresolved.rows} total={unresolved.total} />}
      {error && (
        <Callout tone="danger" title="Not scheduled">
          {error}
        </Callout>
      )}
      <WizardFooter back={back}>
        <Button
          variant="primary"
          icon={startsNow ? <Send {...ICON} /> : <CalendarClock {...ICON} />}
          disabled={disabled || (needsAck && !acknowledged)}
          loading={busy}
          onClick={schedule}
        >
          {label}
        </Button>
      </WizardFooter>
    </>
  );
}
