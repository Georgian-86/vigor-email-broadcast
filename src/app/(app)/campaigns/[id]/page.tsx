import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import { CopySummary } from "@/components/campaigns/copy-summary";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { messageNote, sendingHours } from "@/lib/campaign/format";
import { campaignStatusSentence, shownCampaignStatus } from "@/lib/campaign/status-sentence";
import { IST_NOTE, MODE, TEST_MODE } from "@/lib/copy/plain";
import { Disclosure } from "@/components/ui/disclosure";
import { AttentionList } from "@/components/campaigns/attention-list";
import { progressState } from "@/components/campaigns/campaign-row";
import { formatDateTimeIST, formatWhenIST } from "@/lib/time/ist";
import {
  attentionMessages,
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
  const [messages, templates, access, progress, summaryRows, attentionRows] = await Promise.all([
    recentMessages(user.id, camp.id),
    // The campaign owner's templates: follow-ups may only use theirs (R28).
    myTemplateOptions(user.id, camp.owner_id),
    followupAccess(user.id, camp.mailbox_id),
    camp.mode === "send" ? contactProgress(user.id, camp.id) : Promise.resolve([]),
    // Task 21: the summary covers every contact, not just the table's latest 50.
    withFollowups ? followupSummaryRows(user.id, camp.id) : Promise.resolve(null),
    (camp.counts.failed ?? 0) + (camp.counts.unknown ?? 0) > 0
      ? attentionMessages(user.id, camp.id)
      : Promise.resolve([]),
  ]);
  const canReconnect = camp.owner_id === user.id;
  const delays = camp.followups.map((f) => f.delayDays);
  const savedFollowups = camp.followups.map((f) => ({
    delayDays: f.delayDays,
    templateId: f.templateId,
  }));
  const showProgress =
    camp.mode === "send" && (camp.followups.length > 0 || progress.some((r) => r.messages.some((m) => m.step_no > 0)));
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

  const sentence = campaignStatusSentence(camp, access, now);
  const replied = progress.filter((r) => r.status === "replied").length;
  const facts = [
    replied > 0 && camp.followups.length > 0 ? `${replied} replied` : null,
    attention > 0 ? `${attention} ${attention === 1 ? "needs" : "need"} a look` : null,
  ].filter(Boolean) as string[];
  const hours = sendingHours(camp);

  return (
    <>
      <PageHeader
        title={camp.name}
        badge={<StatusBadge kind="campaign" status={shownCampaignStatus(camp.status, camp.start_at, now)} />}
        description={`${camp.mode === "draft" ? "Drafts saved to" : camp.status === "completed" || camp.status === "cancelled" ? "Sent" : "Sends"} from ${camp.mailbox.email || "the owner's Gmail"}, ${hours === "any time" ? "at any time of day" : hours}.`}
        actions={<CampaignControls id={camp.id} status={camp.status} queued={n("queued")} />}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <section
            aria-label="Status"
            className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised"
            aria-live="off"
          >
            <p className="max-w-prose text-lg wrap-break-word text-text">{sentence.text}</p>
            {total > 0 && (
              <Meter
                value={done}
                max={total}
                label="Campaign progress"
                tone="progress"
                state={progressState(camp.status)}
                unit={camp.mode === "draft" ? "drafted" : "sent"}
              />
            )}
            {facts.length > 0 && <p className="text-sm text-muted">{facts.join(" · ")}</p>}
          </section>

          {live && !sendingEnabled && (
            <Callout tone="info" title={TEST_MODE.title}>
              {TEST_MODE.body}
            </Callout>
          )}
          {camp.attachmentFailures > 0 && (
            <Callout tone="warning" title="A file on this email couldn't be read">
              {camp.attachmentFailures === 1 ? "1 email didn't" : `${camp.attachmentFailures} emails didn't`} go out and
              nobody received {camp.attachmentFailures === 1 ? "it" : "them"}. Make a copy of the email, add the file
              again, and use the copy for these people.
            </Callout>
          )}
          {camp.mode === "draft" && (
            <Callout tone="warning" title="Your drafts stay in Gmail">
              Send them from your Gmail Drafts folder. If someone unsubscribes after their draft was made, the draft is
              still there: delete it before you press Send, or they will be emailed after opting out.
            </Callout>
          )}

          {/* Sending itself is on hold: say so whatever the follow-ups (they show their own notice when set). */}
          {live && camp.followups.length === 0 && (access === "needs_reconnect" || access === "not_connected") && (
            <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
          )}

          {attention > 0 && (
            <Disclosure summary={`${attention} ${attention === 1 ? "email needs" : "emails need"} a look`} defaultOpen>
              <AttentionList rows={attentionRows} total={attention} />
            </Disclosure>
          )}

          {camp.mode === "draft" ? (
            <p className="text-sm text-muted">Follow-ups only work when Vigor sends for you.</p>
          ) : (
            <Disclosure
              summary={
                <span>
                  Follow-ups:{" "}
                  <span className="font-normal text-muted">
                    {camp.followups.length > 0
                      ? `${followupSummary(camp.followups.map((f) => ({ delayDays: f.delayDays, templateName: f.templateName })))}. They stop when someone replies.`
                      : "none"}
                  </span>
                </span>
              }
            >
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
            </Disclosure>
          )}
          <Disclosure summary="Show details">
            <div className="grid gap-8 xl:grid-cols-3">
              <section aria-labelledby="by-status" className="flex flex-col gap-3">
                <h2 id="by-status" className="text-base font-medium text-text">
                  Emails by status
                </h2>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead numeric>Emails</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {STATUS_ORDER.filter((s) => n(s) > 0).map((s) => (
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
              </section>

              <section aria-labelledby="recent" className="flex min-w-0 flex-col gap-3 xl:col-span-2">
                <h2 id="recent" className="text-base font-medium text-text">
                  Latest emails
                </h2>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Person</TableHead>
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
                          title="No emails yet"
                          description="Emails appear here once the campaign starts."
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
                          <TableCell
                            className="max-w-56 truncate text-xs text-muted max-lg:hidden"
                            title={m.error ?? undefined}
                          >
                            {[m.step_no > 0 ? `Follow-up ${m.step_no}` : "", messageNote(m.error)]
                              .filter(Boolean)
                              .join(": ")}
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
          </Disclosure>
        </div>

        <aside
          aria-label="About this campaign"
          className="flex h-fit flex-col rounded-md bg-surface-1 px-6 py-3 shadow-raised"
        >
          <h2 className="pt-2 text-base font-medium text-text">About this campaign</h2>
          <dl className="flex flex-col divide-y divide-border text-sm">
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-muted">Email</dt>
              <dd className="min-w-0 wrap-break-word text-text">
                {camp.template ? (
                  <Link
                    className="focus-ring rounded-sm hover:text-accent-text"
                    href={`/templates/${camp.template.id}`}
                  >
                    {camp.template.name}
                  </Link>
                ) : (
                  "None"
                )}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-muted">From</dt>
              <dd className="min-w-0 font-mono wrap-break-word text-text">
                {camp.mailbox.email || "The owner's Gmail"}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-muted">People</dt>
              <dd className="tabular text-text">{camp.contacts}</dd>
            </div>
            <CopySummary copies={camp.copies} vary={camp.copiesVary} />
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-muted">How</dt>
              <dd className="text-text">{MODE[camp.mode].label}</dd>
            </div>
            {camp.start_at && (
              <div className="flex flex-col gap-1 py-3">
                <dt className="text-xs text-muted">{camp.start_at > now ? "Starts" : "Started"}</dt>
                <dd className="text-text">{formatWhenIST(camp.start_at, now)}</dd>
              </div>
            )}
            <div className="flex flex-col gap-1 py-3">
              <dt className="text-xs text-muted">Sending hours</dt>
              <dd className="text-text">
                {hours === "any time" ? "Any time, every day" : hours[0].toUpperCase() + hours.slice(1)}
              </dd>
            </div>
          </dl>
          <p className="py-3 text-xs text-faint">{IST_NOTE}</p>
        </aside>
      </div>
    </>
  );
}
