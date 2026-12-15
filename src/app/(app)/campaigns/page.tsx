import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import { shownCampaignStatus } from "@/lib/campaign/status-sentence";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { MODE } from "@/lib/copy/plain";
import { formatWhenIST } from "@/lib/time/ist";
import { progressState } from "@/components/campaigns/campaign-row";
import { listCampaigns } from "@/lib/campaign/queries";

export const metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const user = await requireUser();
  const campaigns = await listCampaigns(user.id);
  const now = new Date();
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
        description="Each campaign sends one email to a group of people from your Gmail, a few at a time."
        actions={campaigns.length > 0 ? newButton : undefined}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Campaign</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="max-md:hidden">How</TableHead>
            <TableHead className="max-sm:hidden">Progress</TableHead>
            <TableHead className="max-lg:hidden">Start</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.length === 0 ? (
            <TableEmpty columns={5}>
              <EmptyState
                icon={<Send {...ICON} />}
                title="No campaigns yet"
                description="A campaign sends one email to the people you choose, a few at a time, from your Gmail."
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
                      className="focus-ring block truncate rounded-sm font-medium text-text hover:text-accent-text"
                    >
                      {c.name}
                    </Link>
                    <span className="block truncate font-mono text-xs text-faint">{c.mailbox_email}</span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge kind="campaign" status={shownCampaignStatus(c.status, c.start_at, now)} />
                  </TableCell>
                  <TableCell className="text-muted max-md:hidden">{MODE[c.mode].label}</TableCell>
                  <TableCell className="w-56 max-sm:hidden">
                    {c.messages > 0 ? (
                      <div className="flex items-center gap-3">
                        <Meter
                          value={c.done}
                          max={c.messages}
                          label={`${c.name} progress`}
                          tone="progress"
                          state={progressState(c.status)}
                          unit={c.mode === "draft" ? "drafted" : "sent"}
                          className="w-24"
                        />
                        <span className="tabular font-mono text-xs text-muted">
                          {c.done} of {c.messages}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-faint">
                        {total} {total === 1 ? "person" : "people"}, not started
                      </span>
                    )}
                  </TableCell>
                  <TableCell mono className="text-xs text-muted max-lg:hidden">
                    {c.start_at ? formatWhenIST(c.start_at, now) : c.send_now ? "When started" : "Not set"}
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
