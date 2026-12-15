import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter, campaignProgressState } from "@/components/ui/meter";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AttentionList } from "@/components/campaigns/attention-list";
import { GmailStatusLine, gmailStateFromAccess } from "@/components/gmail/gmail-status-line";
import {
  ATTACHMENT_FAILURE,
  CAMPAIGN_FACT,
  DRAFTS_STAY,
  FOLLOWUP_LOCK,
  FOLLOWUPS_DRAFT_MODE,
  IST_NOTE,
  MODE,
  TEST_MODE,
  failureReason,
  followupLine,
  sendingHours,
} from "@/lib/copy/plain";
import { campaignStatusSentence, progressTotal, progressUnit } from "@/lib/campaign/status-sentence";
import { requireUser } from "@/lib/auth/require";
import { messageNote } from "@/lib/campaign/format";
import { formatDateTimeIST, formatWhenIST } from "@/lib/time/ist";
import {
  campaignAttention,
  contactProgress,
  followupAccess,
  followupSummaryRows,
  getCampaign,
  myTemplateOptions,
  recentMessages,
} from "@/lib/campaign/queries";
import { repQuota } from "@/lib/quota";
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

/**
 * The campaign page (simple UI Task 3): one sentence and one bar say how it is going; what needs a
 * look, the follow-ups and the safety notices follow; every table sits behind "Show details".
 */
export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status === "draft") redirect(`/campaigns/new?id=${camp.id}`);
  const withFollowups = camp.mode === "send" && camp.followups.length > 0;
  const own = camp.owner_id === user.id;
  const [messages, templates, access, progress, summaryRows, attention, quota] = await Promise.all([
    recentMessages(user.id, camp.id),
    // The campaign owner's templates: follow-ups may only use theirs (R28).
    myTemplateOptions(user.id, camp.owner_id),
    followupAccess(user.id, camp.mailbox_id),
    camp.mode === "send" ? contactProgress(user.id, camp.id) : Promise.resolve([]),
    // Task 21: the summary covers every contact, not just the table's latest 50.
    withFollowups ? followupSummaryRows(user.id, camp.id) : Promise.resolve(null),
    campaignAttention(user.id, camp.id),
    // Today's limit, for "Today's limit is reached": the owner's own mailboxes, summed. A sum at its
    // cap means every one of them is (no mailbox sends past its cap), so it never claims it early.
    camp.status === "running" && own ? repQuota(user.id) : Promise.resolve(null),
  ]);
  const canReconnect = own;
  const delays = camp.followups.map((f) => f.delayDays);
  const savedFollowups = camp.followups.map((f) => ({ delayDays: f.delayDays, templateId: f.templateId }));
  const showProgress = camp.mode === "send" && (camp.followups.length > 0 || progress.some((r) => r.messages.some((m) => m.step_no > 0)));
  // Follow-ups removed after some were sent: the table still shows, so load the summary too.
  const counts = showProgress
    ? followupCounts(summaryRows ?? (await followupSummaryRows(user.id, camp.id)), delays, camp.mode, camp.status)
    : null;
  const now = new Date();

  const n = (s: MessageStatus) => camp.counts[s] ?? 0;
  const all = STATUS_ORDER.reduce((sum, s) => sum + n(s), 0);
  // The bar counts what the sentence counts.
  const total = progressTotal({ status: camp.status, messages: all, cancelled: n("cancelled") });
  const done = n("sent") + n("drafted");
  const needsLook = n("failed") + n("unknown");
  const live = camp.status === "scheduled" || camp.status === "running" || camp.status === "paused";
  const sendingEnabled = liveSendingEnabled();
  const sentence = campaignStatusSentence(camp, camp.counts, access, now, quota ? { sent: quota.sent, cap: quota.cap } : null);
  const facts = [
    attention.facts.replied > 0 && CAMPAIGN_FACT.replied(attention.facts.replied),
    needsLook > 0 && CAMPAIGN_FACT.attention(needsLook),
    attention.facts.unsubscribedOrBounced > 0 && CAMPAIGN_FACT.stopped(attention.facts.unsubscribedOrBounced),
  ].filter((f): f is string => Boolean(f));
  const followupStarted = counts?.steps.some((s) => s.sent > 0) ?? false;

  return (
    <>
      <PageHeader
        title={camp.name}
        badge={<StatusBadge kind="campaign" status={camp.status} />}
        description={`From ${camp.mailbox.email || "the owner's Gmail"} · ${sendingHours(camp)}`}
        actions={<CampaignControls id={camp.id} status={camp.status} queued={n("queued")} />}
      />

      <section aria-label="Status" className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised">
        <p className="flex items-start gap-2 text-lg text-text">
          {sentence.tone === "warning" && <TriangleAlert {...ICON} className="mt-1.5 shrink-0 text-warning" />}
          <span>{sentence.text}</span>
        </p>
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
        {facts.length > 0 && (
          <ul aria-label="At a glance" className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
      </section>

      {/* Sending itself is on hold: say so whatever the follow-ups (they show their own line when set). */}
      {live && camp.followups.length === 0 && (access === "needs_reconnect" || access === "not_connected") && (
        <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
      )}

      {needsLook > 0 && (
        <Disclosure summary={CAMPAIGN_FACT.attentionSummary(needsLook)} id="needs-a-look" defaultOpen>
          <AttentionList rows={attention.rows} total={needsLook} />
        </Disclosure>
      )}

      {live && !sendingEnabled && (
        <Callout tone="info" title={TEST_MODE.title}>
          {TEST_MODE.body}
        </Callout>
      )}
      {camp.attachmentFailures > 0 && (
        <Callout tone="warning" title={ATTACHMENT_FAILURE.title}>
          {ATTACHMENT_FAILURE.body(camp.attachmentFailures)}
        </Callout>
      )}
      {camp.mode === "draft" && (
        <Callout tone="warning" title={DRAFTS_STAY.title}>
          {DRAFTS_STAY.body}
        </Callout>
      )}

      {camp.status === "cancelled" ? null : camp.mode === "draft" ? (
        <p className="text-sm text-muted">{FOLLOWUPS_DRAFT_MODE}</p>
      ) : (
        (
          <section
            aria-labelledby="followups-card"
            className="flex flex-col gap-3 rounded-md bg-surface-1 p-6 shadow-raised"
          >
            <h2 id="followups-card" className="text-base font-medium text-text">
              Follow-ups
            </h2>
            <p className="text-sm text-text">{followupLine(camp.followups)}</p>
            {followupStarted && <p className="text-sm text-muted">{FOLLOWUP_LOCK}</p>}
            {camp.followups.length > 0 && access !== "ok" && (
              <GmailStatusLine state={gmailStateFromAccess(access)} email={camp.mailbox.email} action={canReconnect} />
            )}
            <Disclosure summary="Change follow-ups" id="change-followups">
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
          </section>
        )
      )}

      <Disclosure summary="Show details" id="details">
        <div className="flex flex-col gap-8 pt-2">
          <div className="grid gap-8 lg:grid-cols-3">
            <section aria-labelledby="by-status" className="flex flex-col gap-3">
              <h3 id="by-status" className="text-sm font-medium text-text">
                Emails by status
              </h3>
              <Table stack>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead numeric>Emails</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {all === 0 ? (
                    <TableEmpty columns={2}>
                      <span className="text-sm text-muted">No emails yet.</span>
                    </TableEmpty>
                  ) : (
                    STATUS_ORDER.filter((s) => n(s) > 0).map((s) => (
                      <TableRow key={s}>
                        <TableCell>
                          {/* The help is in "Needs a look" above: no extra tab stops in a dense table. */}
                          <StatusBadge kind="message" status={s} help={false} />
                        </TableCell>
                        <TableCell label="Emails" numeric>
                          {n(s)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </section>

            <section aria-labelledby="recent" className="flex min-w-0 flex-col gap-3 lg:col-span-2">
              <h3 id="recent" className="text-sm font-medium text-text">
                Latest emails
              </h3>
              <Table stack>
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
                        description="Emails appear here once the campaign is scheduled."
                      />
                    </TableEmpty>
                  ) : (
                    messages.map((m) => {
                      const reason =
                        m.status === "failed" || m.status === "unknown" ? failureReason(m.status, m.error) : messageNote(m.error);
                      const note = [m.step_no > 0 ? `Follow-up ${m.step_no}` : "", reason].filter(Boolean).join(": ");
                      return (
                        <TableRow key={m.id}>
                          <TableCell mono className="max-w-64 truncate">
                            {m.email}
                          </TableCell>
                          <TableCell label="Status">
                            <StatusBadge kind="message" status={m.status} help={false} />
                          </TableCell>
                          <TableCell label="When" mono className="text-xs whitespace-nowrap text-muted max-md:hidden">
                            {formatDateTimeIST(m.sent_at ?? m.due_at)}
                          </TableCell>
                          {/* The raw code only as a hover title, for whoever debugs it. */}
                          <TableCell
                            label="Note"
                            hideOnMobile={!note}
                            className="max-w-56 truncate text-xs text-muted max-lg:hidden"
                            title={m.error ?? undefined}
                          >
                            {note}
                          </TableCell>
                        </TableRow>
                      );
                    })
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

          <section aria-labelledby="settings" className="flex flex-col gap-3">
            <h3 id="settings" className="text-sm font-medium text-text">
              Settings
            </h3>
            <dl className="flex max-w-xl flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Email</dt>
                <dd className="truncate text-text">
                  {camp.template ? (
                    <Link
                      className="focus-ring rounded-sm hover:text-accent-text max-md:inline-flex max-md:min-h-11 max-md:items-center"
                      href={`/templates/${camp.template.id}`}
                    >
                      {camp.template.name}
                    </Link>
                  ) : (
                    "None"
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">How it sends</dt>
                <dd className="text-right text-text">{MODE[camp.mode].label}</dd>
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
                <dt className="text-muted">People</dt>
                <dd className="tabular text-text">{camp.contacts}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Start</dt>
                <dd className="text-right text-text">
                  {camp.start_at ? formatWhenIST(camp.start_at, now) : "When you start it"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Sending hours</dt>
                <dd className="text-right text-text">{sendingHours(camp)}</dd>
              </div>
            </dl>
          </section>

          <p className="text-xs text-faint">{IST_NOTE}</p>
        </div>
      </Disclosure>
    </>
  );
}
