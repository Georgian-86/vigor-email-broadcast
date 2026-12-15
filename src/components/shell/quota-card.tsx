import { Meter } from "@/components/ui/meter";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tooltip } from "@/components/ui/tooltip";
import type { MailboxStatus } from "@/lib/db/types";

/** `help` is the build-up explainer (WARMUP_HELP / DAILY_LIMIT_TOTAL), set while building up. */
export type Quota = {
  sent: number;
  cap: number;
  status: MailboxStatus;
  help?: string;
} | null;

/** Today's sending quota for the signed-in rep's Gmail (sidebar footer). */
export function QuotaCard({ quota }: { quota: Quota }) {
  if (!quota)
    return (
      <section aria-label="Sending quota" className="flex flex-col gap-1 rounded-md bg-surface-2 p-3">
        <p className="text-sm font-medium text-text">No Gmail connected</p>
        <p className="text-xs font-normal text-muted">An admin adds it in Mailboxes.</p>
      </section>
    );

  const { sent, cap, status, help } = quota;
  const badge = status === "active" ? null : <StatusBadge kind="mailbox" status={status} />;
  return (
    <section aria-label="Sending quota" className="flex flex-col gap-3 rounded-md bg-surface-2 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="tabular text-sm text-text">{`Today: ${sent} of ${cap} sent`}</p>
        {badge && help ? (
          // Focusable so keyboard and screen-reader users reach the help too (as StatusBadge does).
          <Tooltip content={help}>
            <span tabIndex={0} className="focus-ring inline-flex cursor-help rounded-sm">
              {badge}
            </span>
          </Tooltip>
        ) : (
          badge
        )}
      </div>
      <Meter value={sent} max={cap} label="Sent today" paused={status === "paused"} />
    </section>
  );
}
