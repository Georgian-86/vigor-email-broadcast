import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";
import { ConnectGmailForm } from "@/components/gmail/connect-gmail-form";
import type { FollowupAccess } from "@/lib/campaign/followup-editor";
import type { HomeSummary } from "@/lib/campaign/queries";
import { NEXT_STEP } from "@/lib/copy/plain";

export type NextStepInput = Pick<HomeSummary, "hasMailbox" | "contacts" | "templates" | "drafts"> & {
  gmailAccess: FollowupAccess | null;
  isAdmin: boolean;
};

export type NextStep = {
  title: string;
  body: string;
  action: { kind: "link"; label: string; href: string } | { kind: "connect"; label: string; reconnect: boolean } | null;
};

/**
 * The wizard step a draft should reopen at: the first one not done yet, in the wizard's current
 * order (contacts, template, then the rest, checked on Review).
 */
export function draftResumeHref(d: { id: string; contacts: number; hasTemplate: boolean }): string {
  const step = d.contacts === 0 ? "contacts" : !d.hasTemplate ? "template" : "review";
  return `/campaigns/new?id=${encodeURIComponent(d.id)}&step=${step}`;
}

/** Exactly one next step, in the plan's priority order (Task 2). */
export function pickNextStep(s: NextStepInput): NextStep {
  if (!s.hasMailbox) {
    return s.isAdmin
      ? {
          title: NEXT_STEP.noMailboxAdmin.title,
          body: NEXT_STEP.noMailboxAdmin.body,
          action: { kind: "link", label: NEXT_STEP.noMailboxAdmin.action, href: "/admin/mailboxes" },
        }
      : { title: NEXT_STEP.noMailboxRep.title, body: NEXT_STEP.noMailboxRep.body, action: null };
  }
  // Missing read access only turns follow-ups off; the first emails still go, so it is not a blocker.
  if (s.gmailAccess === "not_connected" || s.gmailAccess === "needs_reconnect") {
    return {
      title: NEXT_STEP.notConnected.title,
      body: NEXT_STEP.notConnected.body,
      action: { kind: "connect", label: NEXT_STEP.notConnected.action, reconnect: s.gmailAccess === "needs_reconnect" },
    };
  }
  if (s.contacts === 0) {
    return {
      title: NEXT_STEP.noContacts.title,
      body: NEXT_STEP.noContacts.body,
      action: { kind: "link", label: NEXT_STEP.noContacts.action, href: "/contacts/import" },
    };
  }
  if (s.templates === 0) {
    return {
      title: NEXT_STEP.noTemplates.title,
      body: NEXT_STEP.noTemplates.body,
      action: { kind: "link", label: NEXT_STEP.noTemplates.action, href: "/templates/new" },
    };
  }
  const draft = s.drafts[0];
  if (draft) {
    return {
      title: NEXT_STEP.draft.title(draft.name),
      body: NEXT_STEP.draft.body,
      action: { kind: "link", label: NEXT_STEP.draft.action, href: draftResumeHref(draft) },
    };
  }
  return {
    title: NEXT_STEP.start.title,
    body: NEXT_STEP.start.body,
    action: { kind: "link", label: NEXT_STEP.start.action, href: "/campaigns/new" },
  };
}

/** Home's first card: one title, one sentence, and the page's one primary button (or none). */
export function NextStepCard(props: NextStepInput) {
  const step = pickNextStep(props);
  return (
    <section
      aria-labelledby="next-step-title"
      className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xs text-muted">Next step</p>
        <h2 id="next-step-title" className="text-lg text-text">
          {step.title}
        </h2>
        <p className="max-w-prose text-sm text-muted">{step.body}</p>
      </div>
      {step.action?.kind === "link" && (
        <Button asChild variant="primary" className="max-sm:h-11 max-sm:w-full">
          <Link href={step.action.href}>
            {step.action.label}
            <ArrowRight {...ICON} />
          </Link>
        </Button>
      )}
      {step.action?.kind === "connect" && (
        <ConnectGmailForm
          label={step.action.label}
          reconnect={step.action.reconnect}
          variant="primary"
          className="max-sm:h-11 max-sm:w-full"
        />
      )}
    </section>
  );
}
