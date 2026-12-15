import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter, campaignProgressState } from "@/components/ui/meter";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { progressTotal, progressUnit } from "@/lib/campaign/status-sentence";
import { requireUser } from "@/lib/auth/require";
import { MODE_LABEL } from "@/lib/campaign/format";
import { formatDateTimeIST } from "@/lib/time/ist";
import { listCampaigns } from "@/lib/campaign/queries";

export const metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const user = await requireUser();
  const campaigns = await listCampaigns(user.id);
  const newButton = (
    <Button asChild variant="primary">
      <Link href="/campaigns/new">
        <Plus {...ICON} />
        New campaign
      </Link>
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Campaigns"
        description="Each campaign sends one template to a list of contacts from your own mailbox, inside a sending window."
        actions={campaigns.length > 0 ? newButton : undefined}
      />
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Campaign</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="max-md:hidden">Mode</TableHead>
            <TableHead className="max-sm:hidden">Progress</TableHead>
            <TableHead className="max-lg:hidden">Starts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.length === 0 ? (
            <TableEmpty columns={5}>
              <EmptyState
                icon={<Send {...ICON} />}
                title="No campaigns yet"
                description="Pick contacts and a template, set a sending window, and the engine paces the emails from your mailbox."
                action={newButton}
              />
            </TableEmpty>
          ) : (
            campaigns.map((c) => {
              const href = c.status === "draft" ? `/campaigns/new?id=${c.id}` : `/campaigns/${c.id}`;
              const total = c.messages || c.contacts;
              return (
                <TableRow key={c.id}>
                  <TableCell className="max-w-72 py-2">
                    <Link
                      href={href}
                      className="focus-ring block truncate rounded-sm font-medium text-text hover:text-accent-text max-md:flex max-md:min-h-11 max-md:items-center max-md:whitespace-normal"
                    >
                      {c.name}
                    </Link>
                    <span className="block truncate font-mono text-xs text-faint">{c.mailbox_email}</span>
                  </TableCell>
                  <TableCell label="Status">
                    <StatusBadge kind="campaign" status={c.status} />
                  </TableCell>
                  <TableCell label="Mode" hideOnMobile className="text-muted max-md:hidden">
                    {MODE_LABEL[c.mode]}
                  </TableCell>
                  <TableCell label="Progress" className="w-56 max-sm:hidden">
                    {c.messages > 0 ? (
                      <div className="flex items-center gap-3">
                        <Meter
                          value={c.done}
                          max={progressTotal(c)}
                          label={`${c.name} progress`}
                          tone="progress"
                          unit={progressUnit(c.mode)}
                          state={campaignProgressState(c.status)}
                          className="w-24"
                        />
                        <span className="tabular font-mono text-xs text-muted">
                          {c.done} / {progressTotal(c)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-faint">
                        {total} {total === 1 ? "contact" : "contacts"}, not scheduled
                      </span>
                    )}
                  </TableCell>
                  <TableCell label="Starts" mono className="text-xs text-muted max-lg:hidden">
                    {c.start_at ? formatDateTimeIST(c.start_at) : c.send_now ? "Send now" : "Not set"}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </>
  );
}
