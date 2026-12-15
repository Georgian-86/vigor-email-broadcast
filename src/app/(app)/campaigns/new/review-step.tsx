import Link from "next/link";
import { FollowupAccessNotice } from "@/components/campaigns/followups-section";
import { GmailStatusLine, gmailStateFromAccess } from "@/components/gmail/gmail-status-line";
import { AttachmentList } from "@/components/templates/template-preview";
import { Callout } from "@/components/ui/callout";
import { ATTACHMENT_WARNING } from "@/lib/attachments/limits";
import { estimateSchedule } from "@/lib/campaign/eta";
import { followupSummary, type FollowupAccess } from "@/lib/campaign/followup-editor";
import { firstSendAt, planSummary } from "@/lib/campaign/plan-summary";
import type { CampaignView, ReviewCheck } from "@/lib/campaign/queries";
import { reviewSchedule } from "@/lib/campaign/schedule-defaults";
import { sendGapSeconds } from "@/lib/campaign/status-sentence";
import { DRAFTS_STAY, IST_NOTE, MODE, TEST_MODE, sendingHoursPhrase } from "@/lib/copy/plain";
import { gapBounds } from "@/lib/engine/pacing";
import { formatWhenIST } from "@/lib/time/ist";
import { ReviewControls } from "./review-controls";
import { Unresolved } from "./unresolved";
import { backTo, stepHref } from "./wizard-footer";

function Row({ label, children, href }: { label: string; children: React.ReactNode; href?: string }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
      <dt className="text-sm text-muted sm:w-32 sm:shrink-0">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-baseline justify-between gap-4 text-sm text-text">
        <span className="min-w-0 wrap-break-word">{children}</span>
        {href && (
          <Link
            href={href}
            aria-label={`Change ${label.toLowerCase()}`}
            className="focus-ring inline-flex min-h-11 shrink-0 items-center rounded-sm text-sm text-accent-text hover:underline sm:min-h-0"
          >
            Change
          </Link>
        )}
      </dd>
    </div>
  );
}

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

/**
 * Step 4, "Check and start" (plan 2026-12-15 simple UI, Task 4). Leads with the plan in plain
 * sentences (planSummary: the start is the engine's next window, the pace the mailbox's gap, the
 * days and daily limit estimateSchedule's), then When and How (the old Mode and Schedule steps),
 * the checklist, every warning the old Review step showed, and the start button.
 */
export function ReviewStep({
  camp,
  check,
  sendingEnabled,
  now,
  access = "ok",
  canReconnect = false,
}: {
  camp: CampaignView;
  check: ReviewCheck;
  sendingEnabled: boolean;
  now: Date;
  /** Whether the campaign's Gmail can send (and send follow-ups). */
  access?: FollowupAccess;
  canReconnect?: boolean;
}) {
  const id = camp.id;
  // What pressing the button schedules: the saved When, or Start now for a draft with none saved yet.
  const schedule = reviewSchedule(camp, now);
  const startNow = schedule.input.when === "now";
  const start = startNow ? null : camp.start_at;
  const window = schedule.window;
  let est: ReturnType<typeof estimateSchedule> = null;
  try {
    const { lo, hi } = gapBounds(camp.mailbox.min_gap_s, camp.mailbox.max_gap_s);
    est = estimateSchedule({
      count: camp.contacts,
      mailbox: camp.mailbox,
      window,
      start: start && start > now ? start : now,
      gapSeconds: { min: lo, max: hi },
    });
  } catch {
    est = null;
  }
  const gap = sendGapSeconds(camp.mailbox);
  const paused = camp.mailbox.status === "paused";
  const drafts = camp.mode === "draft";
  const followups = drafts ? [] : camp.followups;
  const plan = planSummary({
    count: camp.contacts,
    email: camp.mailbox.email,
    mode: camp.mode,
    window,
    est,
    followups,
    start,
    now,
    gapSeconds: gap,
    mailboxPaused: paused,
  });
  const first = firstSendAt(start, now, window);
  const label = drafts
    ? `Save ${camp.contacts} ${camp.contacts === 1 ? "draft" : "drafts"} to Gmail`
    : startNow
      ? `Start sending to ${people(camp.contacts)}`
      : `Schedule for ${formatWhenIST(first, now)}`;
  const gmailBlocked = access === "not_connected" || access === "needs_reconnect";

  return (
    <section aria-label="Review" className="flex flex-col gap-6">
      <div aria-label="Your plan" role="group" className="flex max-w-3xl flex-col gap-3 rounded-md bg-surface-1 p-6 shadow-raised">
        <p className="wrap-break-word text-lg text-text">{plan.headline}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm wrap-break-word text-muted">
          {plan.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="text-xs text-faint">{IST_NOTE}</p>
      </div>

      <ReviewControls
        campaignId={id}
        initial={schedule.input}
        saved={schedule.saved}
        mode={camp.mode}
        followups={camp.mode === "send" ? camp.followups.length : 0}
        gapSeconds={gap}
        paused={paused}
        button={{
          label,
          startsNow: startNow,
          drafts,
          disabled: !check.ok,
          back: backTo(id, "followups"),
        }}
      >
        <dl aria-label="Checklist" className="flex max-w-3xl flex-col divide-y divide-border rounded-md bg-surface-1 px-6 py-2 shadow-raised">
          <Row label="Email" href={stepHref(id, "email")}>
            {camp.template?.name ?? <span className="text-danger">None chosen</span>}
          </Row>
          {camp.template && camp.template.attachments.length > 0 && (
            <Row label="Attachments" href={`/templates/${camp.template.id}`}>
              <AttachmentList files={camp.template.attachments} />
            </Row>
          )}
          <Row label="People" href={stepHref(id, "people")}>
            {camp.contacts === 0 ? <span className="text-danger">Nobody yet</span> : people(camp.contacts)}
          </Row>
          {!drafts && (
            <Row label="Follow-ups" href={stepHref(id, "followups")}>
              {followupSummary(camp.followups.map((f) => ({ delayDays: f.delayDays, templateName: f.templateName })))}
              {camp.followups.length > 0 && <span className="text-muted"> (same thread, stop on reply)</span>}
            </Row>
          )}
          <Row label="From">
            <span className="break-all font-mono">{camp.mailbox.email}</span>
            <span className="text-muted"> ({MODE[camp.mode].label})</span>
          </Row>
          <Row label="When" href="#when">
            {startNow ? "Start now" : formatWhenIST(first, now)}
            <span className="text-muted">, {sendingHoursPhrase(window)}</span>
          </Row>
        </dl>

        <div className="flex max-w-3xl flex-col gap-3">
          {!sendingEnabled && (
            <Callout tone="info" title={TEST_MODE.title}>
              {TEST_MODE.body}
            </Callout>
          )}
          {camp.template && camp.template.attachments.length > 0 && (
            <Callout tone="warning" title="This campaign sends attachments">
              {ATTACHMENT_WARNING}
            </Callout>
          )}
          {!drafts && camp.followups.length > 0 ? (
            <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
          ) : (
            gmailBlocked && (
              <Callout tone="warning" title="Your Gmail needs attention">
                <GmailStatusLine state={gmailStateFromAccess(access)} email={camp.mailbox.email} action={canReconnect} />
              </Callout>
            )
          )}
          {drafts && (
            <Callout tone="info" title={DRAFTS_STAY.title}>
              {DRAFTS_STAY.body}
            </Callout>
          )}
          {paused && (
            <Callout tone="warning" title="Your Gmail is paused">
              Nothing goes out from {camp.mailbox.email} until an admin resumes your Gmail. You can still start now, and
              it begins once your Gmail is resumed.
            </Callout>
          )}
          {!check.ok && check.kind === "unresolved" && <Unresolved rows={check.rows} total={check.total} step={check.step} />}
          {!check.ok && check.kind !== "unresolved" && (
            <Callout tone="danger" title="Not ready to start">
              {check.message}
            </Callout>
          )}
        </div>
      </ReviewControls>
    </section>
  );
}
