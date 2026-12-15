import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox, Plus } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Stepper, type Step } from "@/components/ui/stepper";
import { requireUser } from "@/lib/auth/require";
import { ELIGIBLE_LIMIT, listEligibleContacts } from "@/lib/campaign/draft";
import { scheduleZoneDefaults } from "@/lib/campaign/schedule-defaults";
import {
  campaignPreviewContacts,
  followupAccess,
  getCampaign,
  myMailboxes,
  myTemplateOptions,
  reviewCheck,
  type CampaignView,
} from "@/lib/campaign/queries";
import { mailboxSignature, senderFor } from "@/lib/template/queries";
import { liveSendingEnabled } from "@/lib/gmail/client";
import { isAlwaysOpen } from "@/lib/engine/pacing";
import { EmailStep } from "./email-step";
import { FollowupsStep } from "./followups-step";
import { PeopleStep } from "./people-step";
import { ReviewStep } from "./review-step";
import { LEGACY_STEP, STEP_LABEL, WIZARD_STEPS, stepHref, type WizardStep } from "./wizard-footer";

export const metadata = { title: "New campaign" };

/** What "Pick a day and time" starts from when the saved window is Start now's. */
const LATER_DEFAULTS = { windowStart: "09:00", windowEnd: "17:00", sendDays: [1, 2, 3, 4, 5] };

const STEP_TITLE: Record<WizardStep, string> = {
  email: "Which email do you want to send?",
  people: "Who should get it?",
  followups: "Follow up if they don't reply?",
  review: "Check and start",
};

function stepperSteps(current: WizardStep, camp: CampaignView | null): Step[] {
  const at = WIZARD_STEPS.indexOf(current);
  const missing: Partial<Record<WizardStep, boolean>> = camp
    ? { email: !camp.template, people: camp.contacts === 0 }
    : {};
  return WIZARD_STEPS.map((s, i) => ({
    label: STEP_LABEL[s],
    state: i === at ? "current" : i < at ? (missing[s] ? "error" : "complete") : "upcoming",
  }));
}

function Progress({ current, camp }: { current: WizardStep; camp: CampaignView | null }) {
  const at = WIZARD_STEPS.indexOf(current);
  return (
    <>
      <Stepper steps={stepperSteps(current, camp)} className="max-w-3xl max-sm:hidden" />
      <div className="flex flex-col gap-2 sm:hidden">
        <p className="text-sm text-muted">
          Step {at + 1} of {WIZARD_STEPS.length}: {STEP_LABEL[current]}
        </p>
        <div className="grid grid-cols-4 gap-1" aria-hidden>
          {WIZARD_STEPS.map((s, i) => (
            <span key={s} className={i <= at ? "h-1 rounded-sm bg-accent" : "h-1 rounded-sm bg-surface-3"} />
          ))}
        </div>
      </div>
      <h2 className="text-2xl text-text" tabIndex={-1} id="step-title">
        {STEP_TITLE[current]}
      </h2>
    </>
  );
}

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; step?: string }>;
}) {
  const user = await requireUser();
  const { id, step } = await searchParams;

  if (!id) {
    const [mailboxes, templates, sender] = await Promise.all([
      myMailboxes(user.id),
      myTemplateOptions(user.id),
      senderFor(user.id),
    ]);
    if (mailboxes.length === 0) {
      return (
        <>
          <PageHeader title="New campaign" description="Send one email to a group of people, a few at a time, from your Gmail." />
          <section aria-label="No Gmail" className="rounded-md bg-surface-1 shadow-raised">
            <EmptyState
              icon={<Inbox {...ICON} />}
              title="Connect your Gmail first"
              description={
                user.role === "admin"
                  ? "Vigor sends from your own Gmail. Add it in Mailboxes, then connect it from Home."
                  : "Vigor sends from your own Gmail. Ask an admin to add it in Mailboxes, then connect it from Home."
              }
              action={
                user.role === "admin" ? (
                  <Button asChild variant="primary">
                    <Link href="/admin/mailboxes">
                      <Plus {...ICON} />
                      Add my Gmail
                    </Link>
                  </Button>
                ) : undefined
              }
            />
          </section>
        </>
      );
    }
    const signature = await mailboxSignature(user.id, mailboxes[0].id);
    return (
      <>
        <PageHeader title="New campaign" description="Send one email to a group of people, a few at a time, from your Gmail." />
        <Progress current="email" camp={null} />
        <EmailStep
          campaign={null}
          mailboxes={mailboxes}
          templates={templates}
          contacts={[]}
          sender={{ name: sender.name, email: mailboxes[0].email || sender.email, signature }}
        />
      </>
    );
  }

  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status !== "draft") redirect(`/campaigns/${camp.id}`);
  if (step && LEGACY_STEP[step]) redirect(stepHref(camp.id, LEGACY_STEP[step]));
  const current: WizardStep = (WIZARD_STEPS as readonly string[]).includes(step ?? "")
    ? (step as WizardStep)
    : !camp.template
      ? "email"
      : camp.contacts === 0
        ? "people"
        : "review";

  let body: React.ReactNode;
  if (current === "email") {
    const [templates, contacts, sender, signature] = await Promise.all([
      myTemplateOptions(user.id, camp.owner_id),
      campaignPreviewContacts(user.id, camp.id, 3),
      senderFor(user.id),
      // The campaign's own mailbox: its enabled signature is what recipients get.
      mailboxSignature(user.id, camp.mailbox_id),
    ]);
    body = (
      <EmailStep
        campaign={{ id: camp.id, templateId: camp.template?.id ?? null, copies: camp.copies, mailboxEmail: camp.mailbox.email }}
        mailboxes={[]}
        templates={templates}
        contacts={contacts}
        sender={{ name: sender.name, email: camp.mailbox.email || sender.email, signature }}
      />
    );
  } else if (current === "people") {
    const contacts = await listEligibleContacts(user.id, camp.id);
    body = <PeopleStep campaignId={camp.id} contacts={contacts} limited={contacts.length >= ELIGIBLE_LIMIT} />;
  } else if (current === "followups") {
    const [templates, access] = await Promise.all([
      myTemplateOptions(user.id, camp.owner_id),
      followupAccess(user.id, camp.mailbox_id),
    ]);
    body = (
      <FollowupsStep
        campaignId={camp.id}
        mode={camp.mode}
        saved={camp.followups.map((f) => ({ delayDays: f.delayDays, templateId: f.templateId }))}
        templates={templates}
        firstSubject={camp.template?.subject ?? null}
        access={access}
        mailboxEmail={camp.mailbox.email}
        canReconnect={camp.owner_id === user.id}
      />
    );
  } else {
    const now = new Date();
    const [check, access] = await Promise.all([reviewCheck(user.id, camp.id), followupAccess(user.id, camp.mailbox_id)]);
    // Start now is the default, and stays chosen once saved (always-open window, no start_at).
    const sendNow = isAlwaysOpen(camp) && camp.start_at === null;
    const later = isAlwaysOpen(camp)
      ? LATER_DEFAULTS
      : { windowStart: camp.window_start, windowEnd: camp.window_end, sendDays: camp.send_days };
    body = (
      <ReviewStep
        camp={camp}
        check={check}
        sendingEnabled={liveSendingEnabled()}
        now={now}
        access={access}
        canReconnect={camp.owner_id === user.id}
        schedule={{
          when: sendNow ? "now" : "later",
          ...scheduleZoneDefaults(camp, sendNow, now, later.windowStart),
          ...later,
        }}
      />
    );
  }

  return (
    <>
      <PageHeader title={camp.name} description={`Not started yet. Sends from ${camp.mailbox.email}.`} />
      <Progress current={current} camp={camp} />
      {body}
    </>
  );
}
