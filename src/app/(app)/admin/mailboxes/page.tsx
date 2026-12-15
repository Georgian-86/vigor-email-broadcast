import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { TEST_MODE, warmupDay } from "@/lib/copy/plain";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { GmailConnectionShort } from "@/components/gmail/gmail-status-line";
import { requireAdminPage } from "@/lib/auth/require";
import { listMailboxes, listOwners } from "@/lib/admin/queries";
import { dailyCap } from "@/lib/engine/pacing";
import { AddMailboxDialog, ChangeAuthModeButton, TestMailboxButton } from "./mailbox-actions";
import { DisconnectGmailButton } from "../../disconnect-gmail-button";
import { liveSendingEnabled } from "@/lib/gmail/client";

export const metadata = { title: "Mailboxes" };

export default async function MailboxesPage() {
  await requireAdminPage();
  const [mailboxes, owners] = await Promise.all([listMailboxes(), listOwners()]);
  const allowedDomain = (process.env.ALLOWED_DOMAIN ?? "").trim().toLowerCase();
  const sendingEnabled = liveSendingEnabled();
  const now = new Date();
  const add = <AddMailboxDialog owners={owners} allowedDomain={allowedDomain} />;

  return (
    <>
      <PageHeader
        title="Mailboxes"
        description="The Gmail accounts your team sends from. Daily limits and the build-up period keep them out of spam."
        actions={mailboxes.length > 0 ? add : undefined}
      />
      {!sendingEnabled && (
        <Callout tone="info" title={TEST_MODE.title}>
          Connection tests check the message but don&apos;t send it.
        </Callout>
      )}
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Gmail</TableHead>
            <TableHead>Person</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Connection</TableHead>
            <TableHead numeric className="whitespace-nowrap">Sent today</TableHead>
            <TableHead className="w-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mailboxes.length === 0 ? (
            <TableEmpty columns={6}>
              <EmptyState
                icon={<Inbox {...ICON} />}
                title="No Gmail accounts yet"
                description="Add a team member's Gmail so they can start sending."
                action={add}
              />
            </TableEmpty>
          ) : (
            mailboxes.map((m) => (
              <TableRow key={m.id}>
                <TableCell mono className="max-w-52 truncate" title={m.email}>
                  {m.email}
                </TableCell>
                <TableCell label="Person" className="max-w-44 truncate text-muted" title={m.owner_email}>
                  {m.owner_email}
                </TableCell>
                <TableCell label="Status" className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5">
                    <StatusBadge kind="mailbox" status={m.status} />
                    {m.status === "warming" && (
                      <span className="text-xs text-muted">· day {warmupDay(m.warmup_started_on, now)}</span>
                    )}
                  </span>
                </TableCell>
                <TableCell label="Connection">
                  <GmailConnectionShort authMode={m.auth_mode} oauthStatus={m.oauth_status} />
                </TableCell>
                <TableCell label="Sent today" numeric className="tabular whitespace-nowrap">
                  {m.sent} <span className="text-muted">of {dailyCap(m, now)}</span>
                </TableCell>
                <TableCell actions>
                  {/* Stacked on desktop so the row's three actions fit beside the columns without a sideways scroll. */}
                  <div className="flex flex-wrap gap-2 py-2 md:flex-col md:items-end md:gap-1">
                    <TestMailboxButton id={m.id} />
                    <ChangeAuthModeButton id={m.id} email={m.email} mode={m.auth_mode} activeCampaigns={m.active_campaigns} />
                    {m.auth_mode === "oauth" && m.oauth_status && <DisconnectGmailButton id={m.id} email={m.email} size="sm" />}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  );
}
