import Link from "next/link";
import { AttachmentList } from "@/components/templates/template-preview";
import { Callout } from "@/components/ui/callout";
import { Stat, StatGroup } from "@/components/ui/stat";
import { ATTACHMENT_WARNING } from "@/lib/attachments/limits";
import { estimateSchedule } from "@/lib/campaign/eta";
import { MODE_LABEL, dayList, formatLocalDay, tzLabel } from "@/lib/campaign/format";
import { followupSummary, type FollowupAccess } from "@/lib/campaign/followup-editor";
import { FollowupAccessNotice } from "@/components/campaigns/followups-section";
import { formatDateTimeIST } from "@/lib/time/ist";
import type { CampaignView, ReviewCheck } from "@/lib/campaign/queries";
import { gapBounds, isAlwaysOpen } from "@/lib/engine/pacing";
import { ScheduleButton } from "./schedule-button";
import { Unresolved } from "./unresolved";
import { stepHref } from "./wizard-footer";

const MS_PER_DAY = 86_400_000;

function capNote(m: CampaignView["mailbox"], day: Date): string {
  if (m.status === "paused") return "Mailbox is paused";
  if (m.status === "active") return "Mailbox daily limit";
  if (!m.warmup_started_on) return "Warming up, week 1 of 4";
  const days = Math.floor((day.getTime() - Date.parse(`${m.warmup_started_on.slice(0, 10)}T00:00:00Z`)) / MS_PER_DAY);
  const week = Math.max(1, Math.floor(days / 7) + 1);
  return week > 4 ? "Warm-up finished by then" : `Warming up, week ${week} of 4`;
}

function Row({ label, children, href }: { label: string; children: React.ReactNode; href?: string }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
      <dt className="text-sm text-muted sm:w-40 sm:shrink-0">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-baseline justify-between gap-4 text-sm text-text">
        <span className="min-w-0 wrap-break-word">{children}</span>
        {href && (
          <Link href={href} className="focus-ring shrink-0 rounded-sm text-sm text-accent-text hover:underline">
            Change
          </Link>
        )}
      </dd>
    </div>
  );
}

/** Restates everything the rep chose, today's cap and an ETA, then schedules (design §4). */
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
  /** Task 20: whether follow-ups can go out from the campaign's mailbox. */
  access?: FollowupAccess;
  canReconnect?: boolean;
}) {
  const window = {
    timezone: camp.timezone,
    window_start: camp.window_start,
    window_end: camp.window_end,
    send_days: camp.send_days,
  };
  const sendNow = isAlwaysOpen(window);
  const start = camp.start_at && camp.start_at > now ? camp.start_at : now;
  let eta: ReturnType<typeof estimateSchedule> = null;
  try {
    const { lo, hi } = gapBounds(camp.mailbox.min_gap_s, camp.mailbox.max_gap_s);
    eta = estimateSchedule({
      count: camp.contacts,
      mailbox: camp.mailbox,
      window,
      start,
      gapSeconds: { min: lo, max: hi },
    });
  } catch {
    eta = null;
  }
  const noun = camp.mode === "draft" ? "draft" : "email";
  const plural = (n: number) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  const id = camp.id;

  return (
    <section aria-label="Review" className="flex flex-col gap-6">
      <StatGroup>
        <Stat label="Contacts" value={String(camp.contacts)} sub={plural(camp.contacts)} />
        {/* I2: the cap and the day count come from the same estimate, for the same first sending day. */}
        <Stat
          label="Cap on start day"
          value={eta ? String(eta.startDayCap) : "0"}
          sub={eta ? capNote(camp.mailbox, eta.startDay) : capNote(camp.mailbox, now)}
        />
        <Stat
          label="Sending days"
          value={eta ? `≈ ${eta.days}` : "—"}
          sub={
            eta && eta.lastDay
              ? `${eta.startDayCap} on the first day, ending about ${formatLocalDay(eta.lastDay)} (UTC day)`
              : eta
                ? "Nothing to send"
                : "Cannot send until the mailbox is active"
          }
        />
      </StatGroup>

      {camp.mode === "send" && camp.followups.length > 0 && (
        <p className="-mt-3 text-sm text-muted">
          Follow-ups add sends up to {camp.followups[camp.followups.length - 1].delayDays} days after each first email.
        </p>
      )}

      <dl className="flex max-w-3xl flex-col divide-y divide-border rounded-md bg-surface-1 px-6 py-2 shadow-raised">
        <Row label="Contacts" href={stepHref(id, "contacts")}>
          {camp.contacts} {camp.contacts === 1 ? "prospect" : "prospects"}
        </Row>
        <Row label="Template" href={stepHref(id, "template")}>
          {camp.template?.name ?? <span className="text-danger">None chosen</span>}
        </Row>
        {camp.template && camp.template.attachments.length > 0 && (
          <Row label="Attachments" href={`/templates/${camp.template.id}`}>
            <AttachmentList files={camp.template.attachments} />
          </Row>
        )}
        {camp.mode === "send" && (
          <Row label="Follow-ups" href={stepHref(id, "template")}>
            {followupSummary(camp.followups.map((f) => ({ delayDays: f.delayDays, templateName: f.templateName })))}
            {camp.followups.length > 0 && <span className="text-muted"> (same thread, stop on reply)</span>}
          </Row>
        )}
        <Row label="Mode" href={stepHref(id, "mode")}>
          {MODE_LABEL[camp.mode]}
        </Row>
        <Row label="Send from">
          <span className="font-mono">{camp.mailbox.email}</span>
        </Row>
        <Row label="CC" href={stepHref(id, "mode")}>
          {camp.copies.cc.length ? <span className="font-mono">{camp.copies.cc.join(", ")}</span> : "None"}
        </Row>
        <Row label="BCC" href={stepHref(id, "mode")}>
          {camp.copies.bcc.length ? <span className="font-mono">{camp.copies.bcc.join(", ")}</span> : "None"}
        </Row>
        <Row label="Window" href={stepHref(id, "schedule")}>
          {sendNow ? (
            "Any time, every day"
          ) : (
            <>
              <span className="tabular font-mono">
                {camp.window_start} to {camp.window_end}
              </span>{" "}
              ({tzLabel(camp.timezone)}), {dayList(camp.send_days)}
            </>
          )}
        </Row>
        <Row label="Starts" href={stepHref(id, "schedule")}>
          {sendNow && start === now ? (
            <>
              Right away <span className="text-muted">(one at a time, about 25–35 seconds apart)</span>
            </>
          ) : (
            <>
              <span className="tabular font-mono">{formatDateTimeIST(start)}</span>
              {start === now && <span className="text-muted"> (now)</span>}
            </>
          )}
        </Row>
      </dl>

      <div className="flex max-w-3xl flex-col gap-3">
        {!sendingEnabled && (
          <Callout tone="info" title="Sending is off in this environment">
            Messages will be recorded as {camp.mode === "draft" ? "drafted" : "sent"} on schedule, but nothing is
            delivered to Gmail. Only production delivers.
          </Callout>
        )}
        {camp.template && camp.template.attachments.length > 0 && (
          <Callout tone="warning" title="This campaign sends attachments">
            {ATTACHMENT_WARNING}
          </Callout>
        )}
        {camp.mode === "send" && camp.followups.length > 0 && (
          <FollowupAccessNotice access={access} email={camp.mailbox.email} canReconnect={canReconnect} />
        )}
        {camp.mode === "draft" && (
          <Callout tone="info" title="Drafts land in your Gmail Drafts folder">
            You send each one yourself. If a prospect unsubscribes after their draft is created, the draft stays in
            Gmail: delete it by hand.
          </Callout>
        )}
        {camp.mailbox.status === "paused" && (
          <Callout tone="warning" title="Your mailbox is paused">
            Nothing goes out from {camp.mailbox.email} until an admin resumes it. You can still schedule now.
          </Callout>
        )}
        {!check.ok && check.kind === "unresolved" && <Unresolved rows={check.rows} total={check.total} step={check.step} />}
        {!check.ok && check.kind !== "unresolved" && (
          <Callout tone="danger" title="Not ready to schedule">
            {check.message}
          </Callout>
        )}
        <p className="text-sm text-muted">
          Right before each {noun} is created, the suppression list and the team&rsquo;s 90-day contact history are
          checked again; contacts that fail are skipped, not emailed.
        </p>
      </div>

      <ScheduleButton
        campaignId={id}
        label={
          sendNow
            ? `${camp.mode === "draft" ? "Create" : "Send"} ${plural(camp.contacts)} now`
            : `Schedule ${plural(camp.contacts)}`
        }
        startsNow={sendNow}
        disabled={!check.ok}
        back={{ href: stepHref(id, "schedule"), label: "Schedule" }}
      />
    </section>
  );
}
