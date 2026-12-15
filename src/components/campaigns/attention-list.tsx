import { StatusBadge } from "@/components/ui/status-badge";
import { FAILURE_REASON, MESSAGE_STATUS } from "@/lib/copy/plain";
import type { AttentionRow } from "@/lib/campaign/queries";

/** Only the emails that need a look, each with a plain reason (the raw code is in "Show details"). */
export function AttentionList({ rows, total }: { rows: AttentionRow[]; total: number }) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border" aria-label="Emails that need a look">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm text-text">{r.name ?? r.email}</span>
              {r.name && <span className="truncate font-mono text-xs text-muted">{r.email}</span>}
            </div>
            <div className="flex flex-col items-start gap-1 sm:items-end">
              <StatusBadge kind="message" status={r.status} />
              <span className="text-xs text-muted">
                {r.step_no > 0 ? `Follow-up ${r.step_no}: ` : ""}
                {r.status === "unknown" ? MESSAGE_STATUS.unknown.help : FAILURE_REASON(r.error)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {total > rows.length && <p className="text-xs text-muted">Showing {rows.length} of {total}.</p>}
    </div>
  );
}
