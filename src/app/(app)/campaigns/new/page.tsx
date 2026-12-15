import { notFound, redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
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
import { ContactsStep } from "./contacts-step";
import { ModeStep } from "./mode-step";
import { ReviewStep } from "./review-step";
import { ScheduleStep } from "./schedule-step";
import { StartForm } from "./start-form";
import { TemplateStep } from "./template-step";
import { STEP_LABEL, WIZARD_STEPS, type WizardStep } from "./wizard-footer";
import { liveSendingEnabled } from "@/lib/gmail/client";
import { isAlwaysOpen } from "@/lib/engine/pacing";

export const metadata = { title: "New campaign" };

/** What "Schedule for later" starts from when the saved window is Send now's. */
const LATER_DEFAULTS = { windowStart: "09:00", windowEnd: "17:00", sendDays: [1, 2, 3, 4, 5] };

const STEP_TITLE: Record<WizardStep, string> = {
  contacts: "Who should receive this?",
  template: "What should they read?",
  mode: "How should it go out?",
  schedule: "When should it send?",
  review: "Check and schedule",
};

function stepperSteps(current: WizardStep, camp: CampaignView): Step[] {
  const at = WIZARD_STEPS.indexOf(current);
  const missing: Partial<Record<WizardStep, boolean>> = { contacts: camp.contacts === 0, template: !camp.template };
  return WIZARD_STEPS.map((s, i) => ({
    label: STEP_LABEL[s],
    state: i === at ? "current" : i < at ? (missing[s] ? "error" : "complete") : "upcoming",
  }));
}

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; step?: string }>;
}) {
  const user = await requireUser();
  const { id, step } = await searchParams;

  if (!id) {
    const mailboxes = await myMailboxes(user.id);
    return (
      <>
        <PageHeader
          title="New campaign"
          description="Name it and pick the mailbox it sends from. Contacts, template, mode and schedule come next."
        />
        {mailboxes.length === 0 ? (
          <section aria-label="No mailbox" className="rounded-md bg-surface-1 shadow-raised">
            <EmptyState
              icon={<Inbox {...ICON} />}
              title="No mailbox connected"
              description="Campaigns send from your own Google Workspace mailbox. Ask an admin to connect it in Admin, Mailboxes."
            />
          </section>
        ) : (
          <StartForm mailboxes={mailboxes} />
        )}
      </>
    );
  }

  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status !== "draft") redirect(`/campaigns/${camp.id}`);
  const current: WizardStep = (WIZARD_STEPS as readonly string[]).includes(step ?? "")
    ? (step as WizardStep)
    : "contacts";

  let body: React.ReactNode;
  if (current === "contacts") {
    const contacts = await listEligibleContacts(user.id, camp.id);
    body = <ContactsStep campaignId={camp.id} contacts={contacts} limited={contacts.length >= ELIGIBLE_LIMIT} />;
  } else if (current === "template") {
    const [templates, contacts, sender, signature, access] = await Promise.all([
      myTemplateOptions(user.id, camp.owner_id),
      campaignPreviewContacts(user.id, camp.id, 3),
      senderFor(user.id),
      // The campaign's own mailbox: its enabled signature is what recipients get.
      mailboxSignature(user.id, camp.mailbox_id),
      followupAccess(user.id, camp.mailbox_id),
    ]);
    body = (
      <TemplateStep
        campaignId={camp.id}
        templates={templates}
        selectedId={camp.template?.id ?? null}
        contacts={contacts}
        sender={{ name: sender.name, email: camp.mailbox.email || sender.email, signature }}
        followups={{
          mode: camp.mode,
          saved: camp.followups.map((f) => ({ delayDays: f.delayDays, templateId: f.templateId })),
          access,
          mailboxEmail: camp.mailbox.email,
          canReconnect: camp.owner_id === user.id,
        }}
      />
    );
  } else if (current === "mode") {
    body = (
      <ModeStep
        campaignId={camp.id}
        mode={camp.mode}
        followups={camp.followups.length}
        copies={camp.copies}
        senderEmail={camp.mailbox.email}
      />
    );
  } else if (current === "schedule") {
    // Send now is the default, and stays chosen once saved (always-open window, no start_at).
    const sendNow = isAlwaysOpen(camp);
    const fresh = camp.start_at === null;
    // The always-open window is not a sensible starting point for "Schedule for later".
    const later = sendNow
      ? LATER_DEFAULTS
      : { windowStart: camp.window_start, windowEnd: camp.window_end, sendDays: camp.send_days };
    body = (
      <ScheduleStep
        campaignId={camp.id}
        initial={{
          when: fresh || sendNow ? "now" : "later",
          ...scheduleZoneDefaults(camp, sendNow, new Date(), later.windowStart),
          ...later,
        }}
      />
    );
  } else {
    const [check, access] = await Promise.all([reviewCheck(user.id, camp.id), followupAccess(user.id, camp.mailbox_id)]);
    body = (
      <ReviewStep
        camp={camp}
        check={check}
        sendingEnabled={liveSendingEnabled()}
        now={new Date()}
        access={access}
        canReconnect={camp.owner_id === user.id}
      />
    );
  }

  return (
    <>
      <PageHeader title={camp.name} description={`Draft campaign from ${camp.mailbox.email}`} />
      <Stepper steps={stepperSteps(current, camp)} className="max-w-3xl max-sm:hidden" />
      <p className="text-sm text-muted sm:hidden">
        Step {WIZARD_STEPS.indexOf(current) + 1} of {WIZARD_STEPS.length}: {STEP_LABEL[current]}
      </p>
      <h2 className="text-2xl text-text">{STEP_TITLE[current]}</h2>
      {body}
    </>
  );
}
