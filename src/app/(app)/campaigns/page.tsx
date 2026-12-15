import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { CampaignRow } from "@/components/campaigns/campaign-row";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { requireUser } from "@/lib/auth/require";
import { listCampaignRows } from "@/lib/campaign/queries";
import { IST_NOTE } from "@/lib/copy/plain";

export const metadata = { title: "Campaigns" };

/**
 * Every campaign of the user's (simple UI Task 6): one row each, with its name, status word, one
 * sentence on how it is going (mode and start time fold into it) and a progress bar. The list only
 * holds the user's own campaigns, so the mailbox address is never needed to tell them apart.
 */
export default async function CampaignsPage() {
  const user = await requireUser();
  const now = new Date();
  const campaigns = await listCampaignRows(user.id, now);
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
        description="Each campaign sends one email to a group of people from your Gmail."
        actions={campaigns.length > 0 ? newButton : undefined}
      />
      <div className="rounded-md bg-surface-1 shadow-raised">
        {campaigns.length === 0 ? (
          <EmptyState
            icon={<Send {...ICON} />}
            title="No campaigns yet"
            description="A campaign sends one email to the people you choose, a few at a time, from your Gmail."
            action={newButton}
          />
        ) : (
          <ul aria-label="Your campaigns" className="flex flex-col divide-y divide-border p-2">
            {campaigns.map((c) => (
              <CampaignRow key={c.id} campaign={c} now={now} />
            ))}
          </ul>
        )}
      </div>
      {campaigns.length > 0 && <p className="text-xs text-faint">{IST_NOTE}</p>}
    </>
  );
}
