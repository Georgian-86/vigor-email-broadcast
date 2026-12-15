import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Inbox } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Stepper, StepperCompact, type Step } from "@/components/ui/stepper";
import { requireUser } from "@/lib/auth/require";
import { ELIGIBLE_LIMIT, listEligibleContacts } from "@/lib/campaign/draft";
import {
  campaignPreviewContacts,
  followupAccess,
  getCampaign,
  myMailboxes,
  myTemplateOptions,
  reviewCheck,
  type CampaignView,
} from "@/lib/campaign/queries";
import { mailboxSignature, previewContacts, senderFor } from "@/lib/template/queries";
import { liveSendingEnabled } from "@/lib/gmail/client";
import { APP_TIME_ZONE } from "@/lib/time/ist";
import { EmailStep } from "./email-step";
import { FollowupsStep } from "./followups-step";
import { PeopleStep } from "./people-step";
import { ReviewStep } from "./review-step";
import { StepHeading } from "./step-heading";
import { LEGACY_STEP, STEP_LABEL, WIZARD_STEPS, isWizardStep, resumeStep, stepHref, type WizardStep } from "./wizard-footer";

export const metadata = { title: "New campaign" };

const STEP_TITLE: Record<WizardStep, string> = {
  email: "Which email do you want to send?",
  people: "Who should get it?",
  followups: "Follow up if they don't reply?",
  review: "Check and start",
};

function stepperSteps(current: WizardStep, camp: CampaignView | null): Step[] {
  const at = WIZARD_STEPS.indexOf(current);
  const missing: Partial<Record<WizardStep, boolean>> = { email: !camp?.template, people: !camp || camp.contacts === 0 };
  return WIZARD_STEPS.map((s, i) => ({
    label: STEP_LABEL[s],
    state: i === at ? "current" : i < at ? (missing[s] ? "error" : "complete") : "upcoming",
  }));
}

function Progress({ current, camp }: { current: WizardStep; camp: CampaignView | null }) {
  const steps = stepperSteps(current, camp);
  return (
    <>
      <Stepper steps={steps} className="max-w-3xl max-sm:hidden" />
      <StepperCompact steps={steps} className="sm:hidden" />
      <StepHeading key={current}>{STEP_TITLE[current]}</StepHeading>
    </>
  );
}

/** "Agency intro, 15 Dec": the pre-filled campaign name's date, in IST. */
const today = (now: Date) => formatInTimeZone(now, APP_TIME_ZONE, "d MMM");

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; step?: string }>;
}) {
  const user = await requireUser();
  const { id, step } = await searchParams;

  if (!id) {
    // Step 1 before the draft exists: the old start screen is folded in, and Continue creates it.
    const mailboxes = await myMailboxes(user.id);
    if (mailboxes.length === 0) {
      const admin = user.role === "admin";
      return (
        <>
          <PageHeader title="New campaign" />
          <section aria-label="No Gmail" className="rounded-md bg-surface-1 shadow-raised">
            <EmptyState
              icon={<Inbox {...ICON} />}
              title="Connect your Gmail first"
              description="Vigor sends from your own Gmail. Ask an admin to add it in Mailboxes, then connect it from Home."
              action={
                admin ? (
                  <Button asChild variant="primary">
                    <Link href="/admin/mailboxes">Add my Gmail</Link>
                  </Button>
                ) : undefined
              }
            />
          </section>
        </>
      );
    }
    const [templates, contacts, sender, signatures] = await Promise.all([
      myTemplateOptions(user.id),
      previewContacts(user.id, 3),
      senderFor(user.id),
      Promise.all(mailboxes.map(async (m) => [m.id, await mailboxSignature(user.id, m.id)] as const)),
    ]);
    return (
      <>
        <PageHeader title="New campaign" description="Four short steps: the email, the people, follow-ups, then check and start." />
        <Progress current="email" camp={null} />
        <EmailStep
          campaign={null}
          mailboxes={mailboxes}
          templates={templates}
          selectedId={null}
          contacts={contacts}
          senderName={sender.name}
          signatures={Object.fromEntries(signatures)}
          today={today(new Date())}
        />
      </>
    );
  }

  // Old links (?step=contacts|template|mode|schedule) open the step that holds them now.
  if (step && !isWizardStep(step) && LEGACY_STEP[step]) redirect(stepHref(id, LEGACY_STEP[step]));

  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status !== "draft") redirect(`/campaigns/${camp.id}`);
  const current: WizardStep = isWizardStep(step) ? step : resumeStep({ contacts: camp.contacts, hasTemplate: !!camp.template });

  let body: React.ReactNode;
  if (current === "email") {
    const [templates, campContacts, sender, signature] = await Promise.all([
      myTemplateOptions(user.id, camp.owner_id),
      campaignPreviewContacts(user.id, camp.id, 3),
      senderFor(user.id),
      // The campaign's own mailbox: its enabled signature is what recipients get.
      mailboxSignature(user.id, camp.mailbox_id),
    ]);
    // No people picked yet: preview with a few of the team's contacts, as the template editor does.
    const contacts = campContacts.length > 0 ? campContacts : await previewContacts(user.id, 3);
    body = (
      <EmailStep
        campaign={{ id: camp.id, mailboxId: camp.mailbox_id }}
        mailboxes={[{ id: camp.mailbox_id, email: camp.mailbox.email }]}
        templates={templates}
        selectedId={camp.template?.id ?? null}
        contacts={contacts}
        senderName={sender.name}
        signatures={{ [camp.mailbox_id]: signature }}
        today={today(new Date())}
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
        templateId={camp.template?.id ?? null}
        mode={camp.mode}
        templates={templates}
        saved={camp.followups.map((f) => ({ delayDays: f.delayDays, templateId: f.templateId }))}
        firstSubject={camp.template?.subject ?? null}
        access={access}
        mailboxEmail={camp.mailbox.email}
        canReconnect={camp.owner_id === user.id}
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
      <Progress current={current} camp={camp} />
      {body}
    </>
  );
}
