import { Badge } from "@/components/ui/badge";
import { Meter } from "@/components/ui/meter";
import type { MailboxStatus } from "@/lib/db/types";

export type Quota = { sent: number; cap: number; status: MailboxStatus } | null;

/** Today's sending quota for the signed-in rep's mailbox (sidebar footer). */
export function QuotaCard({ quota }: { quota: Quota }) {
  if (!quota)
    return (
      <section aria-label="Sending quota" className="flex flex-col gap-1 rounded-md bg-surface-2 p-3">
        <p className="text-sm font-medium text-text">No mailbox connected</p>
        <p className="text-xs font-normal text-muted">An admin connects mailboxes in Admin → Mailboxes</p>
      </section>
    );

  const { sent, cap, status } = quota;
  return (
    <section aria-label="Sending quota" className="flex flex-col gap-3 rounded-md bg-surface-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">Sent today</p>
        {status === "warming" && <Badge tone="warning">Warming up</Badge>}
        {status === "paused" && <Badge tone="danger">Paused</Badge>}
      </div>
      <p className="tabular font-mono text-sm text-text">
        {sent} <span className="text-faint">/ {cap}</span>
      </p>
      <Meter value={sent} max={cap} label="Sent today" paused={status === "paused"} />
    </section>
  );
}
