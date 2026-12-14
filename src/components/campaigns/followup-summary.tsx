import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { FollowupCounts } from "@/lib/campaign/followup-progress";

/**
 * Task 21 Part A: who has been followed up, across every contact of the campaign (the latest round
 * of each), above the per-contact table that shows only the latest rows. Counts come from
 * followupCounts, which classifies each contact exactly as its row label does.
 */
export function FollowupSummary({ counts }: { counts: FollowupCounts }) {
  const n = (v: number) => (
    <TableCell numeric className={v === 0 ? "text-faint" : undefined}>
      {v}
    </TableCell>
  );
  return (
    <section aria-labelledby="followup-summary" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="followup-summary" className="text-base font-medium text-text">
          Follow-up summary
        </h2>
        <span className="text-sm text-muted">
          {`First email sent to ${counts.firstSent} of ${counts.contacts} ${counts.contacts === 1 ? "contact" : "contacts"}`}
        </span>
      </div>
      {counts.steps.length > 0 && (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead rowSpan={2}>Step</TableHead>
                <TableHead rowSpan={2} numeric>
                  Sent
                </TableHead>
                <TableHead rowSpan={2} numeric>
                  Waiting
                </TableHead>
                <TableHead colSpan={3} className="text-center">
                  Stopped
                </TableHead>
              </TableRow>
              <TableRow>
                <TableHead numeric>Replied</TableHead>
                <TableHead numeric>Bounced or unsubscribed</TableHead>
                <TableHead numeric>Other</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {counts.steps.map((s) => (
                <TableRow key={s.step}>
                  <TableCell>{`Follow-up ${s.step}`}</TableCell>
                  {n(s.sent)}
                  {n(s.waiting)}
                  {n(s.replied)}
                  {n(s.bouncedUnsubscribed)}
                  {n(s.other)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="text-xs text-faint">
            Waiting includes follow-ups not queued yet. Stopped counts contacts whose follow-ups ended before that step. Other
            covers failed, cancelled, skipped and removed. A contact added again counts once, by its latest round.
          </p>
        </>
      )}
    </section>
  );
}
