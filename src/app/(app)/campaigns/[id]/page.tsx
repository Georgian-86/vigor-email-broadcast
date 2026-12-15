import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { TEST_MODE } from "@/lib/copy/plain";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter, campaignProgressState } from "@/components/ui/meter";
import { Stat, StatGroup } from "@/components/ui/stat";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { progressUnit } from "@/lib/campaign/status-sentence";
import { requireUser } from "@/lib/auth/require";
import { MODE_LABEL, messageNote, queuedNote, windowSummary } from "@/lib/campaign/format";
import { formatDateTimeIST } from "@/lib/time/ist";
import {
  contactProgress,
  followupAccess,
  followupSummaryRows,
  getCampaign,
  myTemplateOptions,
  recentMessages,
} from "@/lib/campaign/queries";
import { followupCounts } from "@/lib/campaign/followup-progress";
import { followupSummary } from "@/lib/campaign/followup-editor";
import { FollowupAccessNotice } from "@/components/campaigns/followups-section";
import { FollowupProgressTable } from "@/components/campaigns/followup-progress-table";
import { FollowupSummary } from "@/components/campaigns/followup-summary";
import { FollowupsPanel } from "./followups-panel";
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
  const withFollowups = camp.mode === "send" && camp.followups.length > 0;
  const [messages, templates, access, progress, summaryRows] = await Promise.all([
    recentMessages(user.id, camp.id),
    // The campaign owner's templates: follow-ups may only use theirs (R28).
    myTemplateOptions(user.id, camp.owner_id),
    followupAccess(user.id, camp.mailbox_id),
    camp.mode === "send" ? contactProgress(user.id, camp.id) : Promise.resolve([]),
    // Task 21: the summary covers every contact, not just the table's latest 50.
    withFollowups ? followupSummaryRows(user.id, camp.id) : Promise.resolve(null),
  ]);
  const canReconnect = camp.owner_id === user.id;
  const delays = camp.followups.map((f) => f.delayDays);
  const savedFollowups = camp.followups.map((f) => ({ delayDays: f.delayDays, templateId: f.templateId }));
  const showProgress = camp.mode === "send" && (camp.followups.length > 0 || progress.some((r) => r.messages.some((m) => m.step_no > 0)));
  // Follow-ups removed after some were sent: the table still shows, so load the summary too.
  const counts = showProgress
    ? followupCounts(summaryRows ?? (await followupSummaryRows(user.id, camp.id)), delays, camp.mode, camp.status)
    : null;
  const now = new Date();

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
        <Callout tone="info" title={TEST_MODE.title}>
          {TEST_MODE.body}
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

      {/* Sending itself is on hold: say so whatever the follow-ups (they show their own notice when set). */}
      {live && camp.followups.length === 0 && (access === "needs_reconnect" || access === "not_connected") && (
        <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
      )}

      <section aria-label="Progress" className="flex flex-col gap-4">
        <StatGroup>
          <Stat
            label={camp.mode === "draft" ? "Drafted" : "Sent"}
            value={String(done)}
            sub={`of ${total} ${total === 1 ? "email" : "emails"}`}
          />
          <Stat label="Queued" value={String(n("queued") + n("sending"))} sub={queuedNote(camp, now)} />
          <Stat label="Needs attention" value={String(attention)} sub={attention ? "Failed or unconfirmed" : "None so far"} />
        </StatGroup>
        {total > 0 && (
          <Meter
            value={done}
            max={total}
            label="Campaign progress"
            tone="progress"
            unit={progressUnit(camp.mode)}
            state={campaignProgressState(camp.status)}
          />
        )}
      </section>

      <FollowupsPanel
        campaignId={camp.id}
        status={camp.status}
        mode={camp.mode}
        saved={savedFollowups}
        templates={templates}
        firstSubject={camp.template?.subject ?? null}
        access={access}
        mailboxEmail={camp.mailbox.email}
        canReconnect={canReconnect}
      />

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
            {camp.mode === "send" && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Follow-ups</dt>
                <dd className="text-right text-text">
                  {followupSummary(camp.followups.map((f) => ({ delayDays: f.delayDays, templateName: f.templateName })))}
                </dd>
              </div>
            )}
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
                    <TableCell className="max-w-56 truncate text-xs text-muted max-lg:hidden">
                      {[m.step_no > 0 ? `Follow-up ${m.step_no}` : "", messageNote(m.error)].filter(Boolean).join(": ")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </section>
      </div>

      {showProgress && counts && <FollowupSummary counts={counts} />}
      {showProgress && (
        <FollowupProgressTable
          rows={progress}
          delays={delays}
          mode={camp.mode}
          // The same total as the summary: the latest round of each contact.
          total={counts?.contacts ?? camp.contacts}
          access={access}
          now={now}
          campaignStatus={camp.status}
        />
      )}
    </>
  );
}
