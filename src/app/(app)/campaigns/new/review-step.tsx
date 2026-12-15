import Link from "next/link";
import { AttachmentList } from "@/components/templates/template-preview";
import { FollowupAccessNotice } from "@/components/campaigns/followups-section";
import { Callout } from "@/components/ui/callout";
import { ATTACHMENT_WARNING } from "@/lib/attachments/limits";
import { estimateSchedule } from "@/lib/campaign/eta";
import { sendingHours, typicalGapSeconds } from "@/lib/campaign/format";
import { followupSummary, type FollowupAccess } from "@/lib/campaign/followup-editor";
import { planSummary } from "@/lib/campaign/plan-summary";
import type { CampaignView, ReviewCheck } from "@/lib/campaign/queries";
import type { ScheduleInput } from "@/lib/campaign/draft";
import { IST_NOTE, MODE, TEST_MODE, people } from "@/lib/copy/plain";
import { gapBounds, isAlwaysOpen, nextWindowStart } from "@/lib/engine/pacing";
import { formatWhenIST } from "@/lib/time/ist";
import { HowSection, ReviewProvider, WhenSection } from "./review-client";
import { ScheduleButton } from "./schedule-button";
import { Unresolved } from "./unresolved";
import { stepHref } from "./wizard-footer";

function Row({ label, children, href }: { label: string; children: React.ReactNode; href?: string }) {
  return (
    <div className="flex flex-col gap-1 py-3">
      <dt className="flex items-baseline justify-between gap-4 text-xs text-muted">
        {label}
        {href && (
          <Link href={href} className="focus-ring rounded-sm text-xs text-accent-text hover:underline" aria-label={`Change ${label.toLowerCase()}`}>
            Change
          </Link>
        )}
      </dt>
      <dd className="min-w-0 text-sm wrap-break-word text-text">{children}</dd>
    </div>
  );
}

/** Step 4: what will happen, in sentences; the two remaining choices; then one start button. */
export function ReviewStep({
  camp,
  check,
  sendingEnabled,
  now,
  access = "ok",
  canReconnect = false,
  schedule,
}: {
  camp: CampaignView;
  check: ReviewCheck;
  sendingEnabled: boolean;
  now: Date;
  /** Task 20: whether follow-ups can go out from the campaign's mailbox. */
  access?: FollowupAccess;
  canReconnect?: boolean;
  /** The When section's starting values. */
  schedule: ScheduleInput;
}) {
  const window = {
    timezone: camp.timezone,
    window_start: camp.window_start,
    window_end: camp.window_end,
    send_days: camp.send_days,
  };
  const start = camp.start_at && camp.start_at > now ? camp.start_at : now;
  let eta: ReturnType<typeof estimateSchedule> = null;
  try {
    const { lo, hi } = gapBounds(camp.mailbox.min_gap_s, camp.mailbox.max_gap_s);
    eta = estimateSchedule({ count: camp.contacts, mailbox: camp.mailbox, window, start, gapSeconds: { min: lo, max: hi } });
  } catch {
    eta = null;
  }
  const gap = typicalGapSeconds(camp.mailbox);
  // The first moment anything can go out: the start, moved into the sending hours.
  let first = start;
  try {
    first = nextWindowStart(start, window);
  } catch {
    first = start;
  }
  const startsNow = first.getTime() - now.getTime() < 60_000;
  const followupDays = camp.mode === "send" ? camp.followups.map((f) => f.delayDays) : [];
  const plan = planSummary({
    count: camp.contacts,
    email: camp.mailbox.email,
    mode: camp.mode,
    window,
    start: camp.start_at,
    estimate: eta,
    followupDays,
    gapSeconds: gap,
    now,
  });
  const id = camp.id;
  const label =
    camp.mode === "draft"
      ? `Save ${camp.contacts} ${camp.contacts === 1 ? "draft" : "drafts"} to Gmail`
      : startsNow
        ? `Start sending to ${people(camp.contacts)}`
        : `Schedule for ${formatWhenIST(first, now)}`;
  const mailboxBlocked = camp.mailbox.status === "paused" || eta === null;

  return (
    <ReviewProvider>
      <section aria-label="Review" className="flex flex-col gap-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-8 lg:col-span-2">
            <section aria-label="What will happen" className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised">
              <p className="text-lg wrap-break-word text-text">{plan.headline}</p>
              <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-muted marker:text-faint">
                {plan.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p className="text-xs text-faint">
                {IST_NOTE} Times are estimates: the daily limit and other campaigns from the same Gmail can move them.
              </p>
            </section>

            <WhenSection campaignId={id} initial={schedule} gapSeconds={gap} />
            <HowSection campaignId={id} mode={camp.mode} followups={camp.followups.length} />

            <div className="flex flex-col gap-3">
              {!sendingEnabled && (
                <Callout tone="info" title={TEST_MODE.title}>
                  {TEST_MODE.body}
                </Callout>
              )}
              {camp.template && camp.template.attachments.length > 0 && (
                <Callout tone="warning" title="This email has files attached">
                  {ATTACHMENT_WARNING}
                </Callout>
              )}
              {camp.mode === "send" && camp.followups.length > 0 && (
                <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
              )}
              {camp.mode === "send" && camp.followups.length === 0 && (access === "not_connected" || access === "needs_reconnect") && (
                <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
              )}
              {camp.mode === "draft" && (
                <Callout tone="info" title="Your drafts stay in Gmail">
                  You send each one yourself. If someone unsubscribes after their draft was made, the draft is still there:
                  delete it before you press Send.
                </Callout>
              )}
              {camp.mailbox.status === "paused" && (
                <Callout tone="warning" title="Your Gmail is paused">
                  Nothing goes out from {camp.mailbox.email} until an admin resumes it. You can still start now; emails
                  wait until then.
                </Callout>
              )}
              {!check.ok && check.kind === "unresolved" && (
                <Unresolved rows={check.rows} total={check.total} step={check.step} verb="It can't start yet." />
              )}
              {!check.ok && check.kind !== "unresolved" && (
                <Callout tone="danger" title="Not ready to start">
                  {check.message}
                </Callout>
              )}
              {mailboxBlocked && camp.mailbox.status !== "paused" && (
                <Callout tone="warning" title="Your Gmail can't send right now">
                  Its daily limit is 0 at the moment, so nothing would go out. Ask an admin to check it in Mailboxes.
                </Callout>
              )}
            </div>
          </div>

          <aside aria-label="Your campaign" className="h-fit rounded-md bg-surface-1 px-6 py-3 shadow-raised lg:sticky lg:top-6">
            <h3 className="pt-2 text-base font-medium text-text">Your campaign</h3>
            <dl className="flex flex-col divide-y divide-border">
              <Row label="Email" href={stepHref(id, "email")}>
                {camp.template?.name ?? <span className="text-danger">None chosen</span>}
                {camp.template && camp.template.attachments.length > 0 && (
                  <span className="mt-2 block">
                    <AttachmentList files={camp.template.attachments} />
                  </span>
                )}
              </Row>
              <Row label="People" href={stepHref(id, "people")}>
                {people(camp.contacts)}
              </Row>
              <Row label="Follow-ups" href={stepHref(id, "followups")}>
                {camp.mode === "draft"
                  ? "None (drafts)"
                  : followupSummary(camp.followups.map((f) => ({ delayDays: f.delayDays, templateName: f.templateName })))}
              </Row>
              <Row label="From">
                <span className="font-mono">{camp.mailbox.email}</span>
              </Row>
              <Row label="CC" href={stepHref(id, "email")}>
                {camp.copies.cc.length ? <span className="font-mono">{camp.copies.cc.join(", ")}</span> : "None"}
              </Row>
              <Row label="BCC" href={stepHref(id, "email")}>
                {camp.copies.bcc.length ? <span className="font-mono">{camp.copies.bcc.join(", ")}</span> : "None"}
              </Row>
              <Row label="How">{MODE[camp.mode].label}</Row>
              <Row label="When">
                {startsNow ? "Right away" : `From ${formatWhenIST(first, now)}`}
                {!isAlwaysOpen(window) && <span className="block text-muted">{sendingHours(window)}</span>}
              </Row>
            </dl>
          </aside>
        </div>

        <ScheduleButton
          campaignId={id}
          label={label}
          startsNow={startsNow}
          disabled={!check.ok}
          back={{ href: stepHref(id, "followups"), label: "Follow-ups" }}
        />
      </section>
    </ReviewProvider>
  );
}
