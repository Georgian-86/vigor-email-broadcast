import { StatusBadge } from "@/components/ui/status-badge";
import type { AttentionRow } from "@/lib/campaign/queries";
import { failureReason } from "@/lib/copy/plain";

/**
 * The campaign page's "Needs a look" list (simple UI Task 3): only emails that did not go out or
 * that Gmail did not confirm. Each row says who, what happened in a word (with its help), and why
 * in plain words. Raw error codes never show here.
 */
export function AttentionList({ rows, total }: { rows: readonly AttentionRow[]; total: number }) {
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col divide-y divide-border rounded-md bg-surface-1 shadow-raised">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="min-w-0 text-sm text-text">
                {r.name && <span className="font-medium">{r.name} </span>}
                <span className="break-all font-mono text-muted">{r.email}</span>
                {r.step_no > 0 && <span className="text-xs text-faint">{` · Follow-up ${r.step_no}`}</span>}
              </span>
              <span className="text-sm text-muted">{failureReason(r.status, r.error)}</span>
            </div>
            <StatusBadge kind="message" status={r.status} className="shrink-0" />
          </li>
        ))}
      </ul>
      {total > rows.length && <p className="text-xs text-muted">{`Showing the latest ${rows.length} of ${total}.`}</p>}
    </div>
  );
}
