"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck, Repeat } from "lucide-react";
import { FollowupsSection } from "@/components/campaigns/followups-section";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { OptionCards } from "@/components/ui/option-card";
import { followupInput, initialFollowupDraft, type FollowupAccess } from "@/lib/campaign/followup-editor";
import type { FollowupStepInput } from "@/lib/campaign/followup-rules";
import type { TemplateOption } from "@/lib/campaign/queries";
import { FOLLOWUPS_DRAFT_MODE } from "@/lib/copy/plain";
import type { CampaignMode } from "@/lib/db/types";
import { saveTemplateStepAction } from "../actions";
import { saveTemplateAction } from "../../templates/actions";
import { WizardFooter, backTo, stepHref } from "./wizard-footer";

type Choice = "none" | "yes";

/**
 * Step 3, "Follow up if they don't reply?" (plan 2026-12-15 simple UI, Task 4): two cards, "No
 * follow-ups" (the default) and "Yes", which opens the existing follow-ups editor. Saves with the
 * same action and arguments as the old Template step: saveTemplateStepAction(id, the chosen
 * email, steps), where [] removes follow-ups set earlier and nothing is sent when nothing changed.
 * A Gmail-drafts campaign has none (setFollowupSteps refuses them): it shows why instead.
 */
export function FollowupsStep({
  campaignId,
  templateId,
  mode,
  templates,
  saved,
  firstSubject,
  access,
  mailboxEmail,
  canReconnect,
}: {
  campaignId: string;
  /** The first email's template (step 0); null while none is chosen. */
  templateId: string | null;
  mode: CampaignMode;
  /** The campaign owner's templates: follow-ups use those (R28). */
  templates: TemplateOption[];
  saved: FollowupStepInput[];
  firstSubject: string | null;
  access: FollowupAccess;
  mailboxEmail: string;
  canReconnect: boolean;
}) {
  const router = useRouter();
  const [choice, setChoice] = React.useState<Choice>(saved.length > 0 ? "yes" : "none");
  const [draft, setDraft] = React.useState(() => ({ ...initialFollowupDraft(saved, templates), enabled: saved.length > 0 }));
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [followupError, setFollowupError] = React.useState<string | null>(null);
  const back = backTo(campaignId, "people");
  const review = stepHref(campaignId, "review");

  function choose(next: Choice) {
    setChoice(next);
    setFollowupError(null);
    // "Yes" opens the editor on days 1, 3, 7 and 9 (the editor's own default), as its switch did.
    if (next === "yes" && draft.rows.length === 0) setDraft({ ...initialFollowupDraft([], templates), enabled: true });
    else setDraft((d) => ({ ...d, enabled: next === "yes" }));
  }

  async function next() {
    if (!templateId) return;
    let steps: FollowupStepInput[] | null;
    if (choice === "yes") {
      const input = followupInput(draft);
      if (!input.ok) {
        setFollowupError(input.reason);
        return;
      }
      steps = input.steps;
    } else {
      // No follow-ups: remove any set earlier; with none saved there is nothing to change.
      steps = saved.length > 0 ? [] : null;
    }
    if (steps === null) {
      router.push(review);
      return;
    }
    setBusy(true);
    setError(null);
    setFollowupError(null);
    try {
      const res = await saveTemplateStepAction(campaignId, templateId, steps);
      if (!res.ok) setError(res.error);
      else router.push(review);
    } catch {
      setError("We could not save the follow-ups. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (!templateId) {
    return (
      <section aria-label="Follow-ups" className="flex max-w-3xl flex-col gap-6">
        <Callout tone="info" title="Pick the email first">
          Follow-ups go in the same thread as the first email. <Link className="underline" href={stepHref(campaignId, "email")}>Choose the email</Link>, then come back.
        </Callout>
        <WizardFooter back={back}>{null}</WizardFooter>
      </section>
    );
  }

  if (mode === "draft") {
    return (
      <section aria-label="Follow-ups" className="flex max-w-3xl flex-col gap-6">
        <Callout tone="info" title="Gmail drafts have no follow-ups">
          {FOLLOWUPS_DRAFT_MODE} To add them, choose Send for me under More options on Review &amp; start.
        </Callout>
        <WizardFooter back={back}>
          <Button asChild variant="primary">
            <Link href={review}>Continue</Link>
          </Button>
        </WizardFooter>
      </section>
    );
  }

  return (
    <section aria-label="Follow-ups" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <OptionCards
        label="Follow up if they don't reply?"
        value={choice}
        onChange={choose}
        className="max-w-3xl"
        options={[
          { value: "none", title: "No follow-ups", body: "Just the one email.", Icon: MailCheck },
          {
            value: "yes",
            title: "Yes, follow up if they don't reply",
            body: "Up to 4 short emails in the same thread. They stop as soon as someone replies.",
            Icon: Repeat,
          },
        ]}
      />
      {choice === "yes" && (
        <div className="max-w-3xl">
          <FollowupsSection
            templates={templates}
            value={draft}
            onChange={(d) => {
              setDraft(d);
              setFollowupError(null);
            }}
            firstSubject={firstSubject}
            mode={mode}
            access={access}
            mailboxEmail={mailboxEmail}
            canReconnect={canReconnect}
            // Follow-ups use the campaign owner's templates (R28), so only the owner writes one here.
            onCreateTemplate={canReconnect ? saveTemplateAction : undefined}
            error={followupError}
            hideSwitch
          />
        </div>
      )}
      <WizardFooter back={back}>
        <Button variant="primary" loading={busy} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
