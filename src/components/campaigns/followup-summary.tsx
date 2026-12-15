import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip } from "@/components/ui/tooltip";
import type { FollowupCounts } from "@/lib/campaign/followup-progress";

/** The explanation that used to sit under the table, now the "Stopped" header's help. */
const STOPPED_HELP =
  "People whose follow-ups ended before this step: they bounced, unsubscribed, or an email couldn't go out. " +
  "Waiting includes follow-ups not queued yet. Someone added again counts once, by their latest round.";

/**
 * Task 21 Part A: who has been followed up, across every contact of the campaign (the latest round
 * of each), above the per-person table that shows only the latest rows. Counts come from
 * followupCounts, which classifies each contact exactly as its row label does. Simple UI Task 3:
 * one flat header, Step · Sent · Waiting · Replied · Stopped (bounced or unsubscribed + other).
 */
export function FollowupSummary({ counts }: { counts: FollowupCounts }) {
  const n = (label: string, v: number) => (
    <TableCell label={label} numeric className={v === 0 ? "text-faint" : undefined}>
      {v}
    </TableCell>
  );
  return (
    <section aria-labelledby="followup-summary" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id="followup-summary" className="text-sm font-medium text-text">
          Follow-up progress
        </h3>
        <span className="text-sm text-muted">
          {`First email sent to ${counts.firstSent} of ${counts.contacts} ${counts.contacts === 1 ? "person" : "people"}`}
        </span>
      </div>
      {counts.steps.length > 0 && (
        <Table stack>
          <TableHeader>
            <TableRow>
              <TableHead>Step</TableHead>
              <TableHead numeric>Sent</TableHead>
              <TableHead numeric>Waiting</TableHead>
              <TableHead numeric>Replied</TableHead>
              <TableHead numeric>
                {/* Stacked on phones the header is visually hidden, so the help is a line under the table. */}
                <span className="max-md:hidden">
                  <Tooltip content={STOPPED_HELP}>
                    <span tabIndex={0} className="focus-ring cursor-help rounded-sm underline decoration-dotted underline-offset-4">
                      Stopped
                    </span>
                  </Tooltip>
                </span>
                <span className="md:hidden">Stopped</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {counts.steps.map((s) => (
              <TableRow key={s.step}>
                <TableCell>{`Follow-up ${s.step}`}</TableCell>
                {n("Sent", s.sent)}
                {n("Waiting", s.waiting)}
                {n("Replied", s.replied)}
                {n("Stopped", s.bouncedUnsubscribed + s.other)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {counts.steps.length > 0 && <p className="text-xs text-muted md:hidden">Stopped: {STOPPED_HELP}</p>}
    </section>
  );
}
