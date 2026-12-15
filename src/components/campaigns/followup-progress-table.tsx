import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { FollowupAccess } from "@/lib/campaign/followup-editor";
import { followupProgress } from "@/lib/campaign/followup-progress";
import type { ContactProgressRow } from "@/lib/campaign/queries";
import type { CampaignMode, CampaignStatus } from "@/lib/db/types";
import { cn } from "@/lib/utils";

const TONE = { neutral: "text-muted", success: "text-success", warning: "text-warning", danger: "text-danger" } as const;

/**
 * Per-person follow-up progress on the live campaign page, e.g. "Stopped: replied" or "First email
 * sent today at 2:05 PM" (IST sentences, simple UI Task 3). Shown inside the page's "Show details".
 */
export function FollowupProgressTable({
  rows,
  delays,
  mode,
  total,
  access = "ok",
  now = new Date(),
  campaignStatus,
}: {
  rows: ContactProgressRow[];
  delays: readonly number[];
  mode: CampaignMode;
  /** Contacts in the campaign (latest round of each, as the summary counts), to say when the table shows only the latest. */
  total: number;
  access?: FollowupAccess;
  /** For "next due now"; the page passes the request time. */
  now?: Date;
  /** Task 21 fix 2: a cancelled or completed campaign ends what was waiting. */
  campaignStatus?: CampaignStatus;
}) {
  return (
    <section aria-labelledby="contact-progress" className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id="contact-progress" className="text-sm font-medium text-text">
          Each person
        </h3>
        {total > rows.length && (
          <span className="text-xs text-muted">
            {`Showing the latest ${rows.length} of ${total} people. The counts above cover everyone.`}
          </span>
        )}
      </div>
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Person</TableHead>
            <TableHead>Progress</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={2}>
              <EmptyState icon={<Users {...ICON} />} title="No one yet" description="Add people to start this campaign." />
            </TableEmpty>
          ) : (
            rows.map((r) => {
              const p = followupProgress({
                ccStatus: r.status,
                messages: r.messages,
                delays,
                mode,
                access,
                replacedBy: r.replacedBy,
                now,
                campaignStatus,
                plainTimes: true,
              });
              return (
                <TableRow key={r.id}>
                  <TableCell mono className="max-w-64 truncate">
                    {r.email}
                    {r.round > 1 && <span className="ml-2 font-sans text-xs text-muted">round {r.round}</span>}
                  </TableCell>
                  <TableCell label="Progress" className={cn("text-sm", TONE[p.tone])}>
                    {p.text}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </section>
  );
}
