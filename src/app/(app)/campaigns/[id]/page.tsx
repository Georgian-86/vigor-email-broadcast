import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import { Stat, StatGroup } from "@/components/ui/stat";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { MODE_LABEL, messageNote, queuedNote, windowSummary } from "@/lib/campaign/format";
import { formatDateTimeIST } from "@/lib/time/ist";
import { getCampaign, recentMessages } from "@/lib/campaign/queries";
import type { MessageStatus } from "@/lib/db/types";
import { CampaignControls } from "./campaign-controls";
import { liveSendingEnabled } from "@/lib/gmail/client";

export const metadata = { title: "Campaign" };

const STATUS_ORDER: MessageStatus[] = ["queued", "sending", "sent", "drafted", "unknown", "failed", "cancelled"];

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status === "draft") redirect(`/campaigns/new?id=${camp.id}`);
  const messages = await recentMessages(user.id, camp.id);

  const n = (s: MessageStatus) => camp.counts[s] ?? 0;
  const total = STATUS_ORDER.reduce((sum, s) => sum + n(s), 0);
  const done = n("sent") + n("drafted");
  const attention = n("failed") + n("unknown");
  const live = camp.status === "scheduled" || camp.status === "running" || camp.status === "paused";
  const sendingEnabled = liveSendingEnabled();

  return (
    <>
      <PageHeader
        title={camp.name}
        badge={<StatusBadge kind="campaign" status={camp.status} />}
        description={`${MODE_LABEL[camp.mode]} from ${camp.mailbox.email || "the owner's mailbox"}, ${windowSummary(camp)}.`}
        actions={<CampaignControls id={camp.id} status={camp.status} queued={n("queued")} />}
      />

      {live && !sendingEnabled && (
        <Callout tone="info" title="Sending is off in this environment">
          Messages are recorded as {camp.mode === "draft" ? "drafted" : "sent"} on schedule, but nothing reaches Gmail.
          Only production delivers.
        </Callout>
      )}
      {camp.attachmentFailures > 0 && (
        <Callout tone="warning" title="An attachment could not be read">
          {camp.attachmentFailures === 1 ? "1 email was" : `${camp.attachmentFailures} emails were`} not sent because a
          file on the template is missing or damaged. Nothing reached those contacts. Duplicate the template, upload the
          file again and use the copy for them.
        </Callout>
      )}
      {camp.mode === "draft" && (
        <Callout tone="warning" title="Drafts live in your Gmail, and stay there">
          Send them from your Gmail Drafts folder. If a contact unsubscribes after their draft was created, the draft
          is not removed: delete it by hand before you send, or they will be emailed after opting out.
        </Callout>
      )}

      <section aria-label="Progress" className="flex flex-col gap-4">
        <StatGroup>
          <Stat
            label={camp.mode === "draft" ? "Drafted" : "Sent"}
            value={String(done)}
            sub={`of ${total} ${total === 1 ? "email" : "emails"}`}
          />
          <Stat label="Queued" value={String(n("queued") + n("sending"))} sub={queuedNote(camp, new Date())} />
          <Stat label="Needs attention" value={String(attention)} sub={attention ? "Failed or unconfirmed" : "None so far"} />
        </StatGroup>
        {total > 0 && <Meter value={done} max={total} label="Campaign progress" />}
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        <section aria-labelledby="by-status" className="flex flex-col gap-3">
          <h2 id="by-status" className="text-base font-medium text-text">
            Messages by status
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead numeric>Messages</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {STATUS_ORDER.map((s) => (
                <TableRow key={s}>
                  <TableCell>
                    <StatusBadge kind="message" status={s} />
                  </TableCell>
                  <TableCell numeric className={n(s) === 0 ? "text-faint" : undefined}>
                    {n(s)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <dl className="flex flex-col gap-2 pt-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Template</dt>
              <dd className="truncate text-text">
                {camp.template ? (
                  <Link className="focus-ring rounded-sm hover:text-accent-text" href={`/templates/${camp.template.id}`}>
                    {camp.template.name}
                  </Link>
                ) : (
                  "None"
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Contacts</dt>
              <dd className="tabular font-mono text-text">{camp.contacts}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Starts</dt>
              <dd className="tabular font-mono text-text">
                {camp.start_at ? formatDateTimeIST(camp.start_at) : "On scheduling"}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="recent" className="flex min-w-0 flex-col gap-3 lg:col-span-2">
          <h2 id="recent" className="text-base font-medium text-text">
            Latest messages
          </h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="max-md:hidden">When</TableHead>
                <TableHead className="max-lg:hidden">Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.length === 0 ? (
                <TableEmpty columns={4}>
                  <EmptyState
                    icon={<Inbox {...ICON} />}
                    title="No messages"
                    description="Messages appear here once the campaign is scheduled."
                  />
                </TableEmpty>
              ) : (
                messages.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell mono className="max-w-64 truncate">
                      {m.email}
                    </TableCell>
                    <TableCell>
                      <StatusBadge kind="message" status={m.status} />
                    </TableCell>
                    <TableCell mono className="text-xs whitespace-nowrap text-muted max-md:hidden">
                      {formatDateTimeIST(m.sent_at ?? m.due_at)}
                    </TableCell>
                    <TableCell className="max-w-56 truncate text-xs text-muted max-lg:hidden">{messageNote(m.error)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </section>
      </div>
    </>
  );
}
