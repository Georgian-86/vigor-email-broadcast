import Link from "next/link";
import { Send, Upload } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Stat, StatGroup } from "@/components/ui/stat";
import { requireUser } from "@/lib/auth/require";
import { myOauthMailboxes } from "@/lib/gmail/my-gmail";
import { gmailNotice } from "@/lib/gmail/result-copy";
import { repQuota } from "@/lib/quota";
import { MyGmailCard } from "./my-gmail-card";
import { NoMailboxCard } from "./no-mailbox-card";

export const metadata = { title: "Overview" };

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ gmail?: string | string[] }> }) {
  const user = await requireUser();
  // repQuota is null when the user owns no mailbox of any kind (DWD or OAuth).
  const [mailboxes, quota] = await Promise.all([myOauthMailboxes(user.id), repQuota(user.id)]);
  const { gmail } = await searchParams;
  // Fixed vocabulary only; unknown values render nothing. The mailbox shown is the user's own.
  const notice = gmailNotice(gmail, mailboxes[0]?.email);
  return (
    <>
      <PageHeader title="Overview" description="Today's sending across your mailbox" />
      {notice && (
        <Callout tone={notice.tone === "success" ? "info" : notice.tone} title={notice.title}>
          {notice.body}
        </Callout>
      )}
      {quota === null ? (
        <NoMailboxCard email={user.email} isAdmin={user.role === "admin"} />
      ) : (
        <MyGmailCard mailboxes={mailboxes} />
      )}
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
