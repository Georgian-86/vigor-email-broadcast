import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { requireAdminPage } from "@/lib/auth/require";
import { listMailboxes, listOwners } from "@/lib/admin/queries";
import { dailyCap } from "@/lib/engine/pacing";
import { AddMailboxDialog, TestMailboxButton } from "./mailbox-actions";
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
        description="The Google Workspace mailboxes reps send from. Caps and warm-up keep the main domain safe."
        actions={mailboxes.length > 0 ? add : undefined}
      />
      {!sendingEnabled && (
        <Callout tone="info" title="Sending is off in this environment">
          Connection tests build and check the message but do not reach Gmail. Only production delivers.
        </Callout>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mailbox</TableHead>
            <TableHead className="max-md:hidden">Owner</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Today</TableHead>
            <TableHead className="w-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {mailboxes.length === 0 ? (
            <TableEmpty columns={5}>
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
                  <TableCell className="max-w-56 truncate text-muted max-md:hidden">{m.owner_email}</TableCell>
                  <TableCell>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </TableCell>
                  <TableCell numeric>
                    {m.sent} <span className="text-faint">/ {dailyCap(m, now)}</span>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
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
