import Link from "next/link";
import { Send, Upload } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Stat, StatGroup } from "@/components/ui/stat";

export const metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="Today's sending across your mailbox" />
      <StatGroup>
        <Stat label="Sent today" value="—" sub="No sends yet" />
        <Stat label="Replies" value="—" sub="No sends yet" />
        <Stat label="Bounce rate" value="—" sub="No sends yet" />
      </StatGroup>
      <section aria-label="Campaigns" className="rounded-md bg-surface-1 shadow-raised">
        <EmptyState
          icon={<Send {...ICON} />}
          title="No campaigns yet"
          description="Import a contact list and write a template to start your first campaign."
          action={
            <Button asChild variant="primary">
              <Link href="/contacts/import">
                <Upload {...ICON} />
                Import contacts
              </Link>
            </Button>
          }
        />
      </section>
    </>
  );
}
