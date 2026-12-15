import { CircleCheck, CircleDashed, Inbox, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { TEST_MODE } from "@/lib/copy/plain";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { requireAdminPage } from "@/lib/auth/require";
import { listMailboxes, listOwners } from "@/lib/admin/queries";
import { dailyCap } from "@/lib/engine/pacing";
import { AddMailboxDialog, ChangeAuthModeButton, TestMailboxButton } from "./mailbox-actions";
import { DisconnectGmailButton } from "../../disconnect-gmail-button";
import { liveSendingEnabled } from "@/lib/gmail/client";

export const metadata = { title: "Mailboxes" };

const STATUS = {
  warming: { label: "Warming up", tone: "warning" },
  active: { label: "Active", tone: "success" },
  paused: { label: "Paused", tone: "danger" },
} as const;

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
        description="The Google Workspace mailboxes reps send from, by delegation or connected by their owner. Caps and warm-up keep the main domain safe."
        actions={mailboxes.length > 0 ? add : undefined}
      />
      {!sendingEnabled && (
        <Callout tone="info" title={TEST_MODE.title}>
          {TEST_MODE.body} Connection tests build and check the message but don&apos;t reach Gmail.
        </Callout>
      )}
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Mailbox</TableHead>
            <TableHead className="max-md:hidden">Owner</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="max-md:hidden">Auth</TableHead>
            <TableHead numeric>Today</TableHead>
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
                title="No mailboxes yet"
                description="Add a mailbox on your Workspace domain so a rep can start sending."
                action={add}
              />
            </TableEmpty>
          ) : (
            mailboxes.map((m) => {
              const s = STATUS[m.status];
              return (
                <TableRow key={m.id}>
                  <TableCell mono className="max-w-64 truncate">
                    {m.email}
                  </TableCell>
                  <TableCell label="Owner" className="max-w-56 truncate text-muted max-md:hidden">
                    {m.owner_email}
                  </TableCell>
                  <TableCell label="Status">
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </TableCell>
                  <TableCell label="Auth" className="max-md:hidden">
                    {m.auth_mode === "dwd" ? (
                      <span className="text-muted">Delegation</span>
                    ) : m.oauth_status === "connected" ? (
                      <Badge tone="success" icon={<CircleCheck {...ICON} />}>Gmail connected</Badge>
                    ) : m.oauth_status === "needs_reconnect" ? (
                      <Badge tone="warning" icon={<TriangleAlert {...ICON} />}>Needs reconnect</Badge>
                    ) : (
                      <Badge tone="neutral" icon={<CircleDashed {...ICON} />}>Not connected</Badge>
                    )}
                  </TableCell>
                  <TableCell label="Today" numeric className="whitespace-nowrap">
                    {m.sent} <span className="text-faint">/ {dailyCap(m, now)}</span>
                  </TableCell>
                  <TableCell actions className="text-right whitespace-nowrap">
                    {m.auth_mode === "oauth" && m.oauth_status && <DisconnectGmailButton id={m.id} email={m.email} size="sm" />}
                    <ChangeAuthModeButton id={m.id} email={m.email} mode={m.auth_mode} activeCampaigns={m.active_campaigns} />
                    <TestMailboxButton id={m.id} />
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
