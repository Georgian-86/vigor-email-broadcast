import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { FollowupAccess } from "@/lib/campaign/followup-editor";
import { followupProgress } from "@/lib/campaign/followup-progress";
import type { ContactProgressRow } from "@/lib/campaign/queries";
import type { CampaignMode } from "@/lib/db/types";
import { cn } from "@/lib/utils";

const TONE = { neutral: "text-muted", success: "text-success", warning: "text-warning", danger: "text-danger" } as const;

/** Per-contact follow-up progress on the live campaign page, e.g. "Stopped: replied". Times in IST. */
export function FollowupProgressTable({
  rows,
  delays,
  mode,
  total,
  access = "ok",
  now = new Date(),
}: {
  rows: ContactProgressRow[];
  delays: readonly number[];
  mode: CampaignMode;
  /** All contact rows in the campaign, to say when the table shows only the latest. */
  total: number;
  access?: FollowupAccess;
  /** For "next due now"; the page passes the request time. */
  now?: Date;
}) {
  return (
    <section aria-labelledby="contact-progress" className="flex min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="contact-progress" className="text-base font-medium text-text">
          Contact progress
        </h2>
        {total > rows.length && (
          <span className="text-xs text-muted">
            {`Latest ${rows.length} of ${total}. The counts above cover every contact.`}
          </span>
        )}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Contact</TableHead>
            <TableHead>Progress</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={2}>
              <EmptyState icon={<Users {...ICON} />} title="No contacts" description="Add contacts to start this campaign." />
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
              });
              return (
                <TableRow key={r.id}>
                  <TableCell mono className="max-w-64 truncate">
                    {r.email}
                    {r.round > 1 && <span className="ml-2 font-sans text-xs text-muted">round {r.round}</span>}
                  </TableCell>
                  <TableCell className={cn("text-sm", TONE[p.tone])}>{p.text}</TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </section>
  );
}
