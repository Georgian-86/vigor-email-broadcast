import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/** The guided New campaign flow, in the order the owner gave (plan 2026-12-15 simple UI, Ruling 2). */
export const WIZARD_STEPS = ["email", "people", "followups", "review"] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];
export const STEP_LABEL: Record<WizardStep, string> = {
  email: "Email",
  people: "People",
  followups: "Follow-ups",
  review: "Review & start",
};

/** Old `?step=` names and where they live now; page.tsx redirects them. */
export const LEGACY_STEP: Record<string, WizardStep> = {
  template: "email",
  contacts: "people",
  mode: "review",
  schedule: "review",
};

export const isWizardStep = (s: string | undefined): s is WizardStep => (WIZARD_STEPS as readonly string[]).includes(s ?? "");

export const stepHref = (id: string, step: WizardStep) => `/campaigns/new?id=${encodeURIComponent(id)}&step=${step}`;

/**
 * Where a draft reopens: the first step that still needs something (an email, then people), else
 * Review & start, which shows everything else. Follow-ups are optional, so they never block.
 */
export function resumeStep(d: { contacts: number; hasTemplate: boolean }): WizardStep {
  if (!d.hasTemplate) return "email";
  if (d.contacts === 0) return "people";
  return "review";
}

/** The Back link to a step: "Back to Email". */
export const backTo = (id: string, step: WizardStep) => ({ href: stepHref(id, step), label: `Back to ${STEP_LABEL[step]}` });

/** Sticky Back / Continue bar (design §4 wizard pattern). `children` is the primary action. */
export function WizardFooter({ back, children }: { back: { href: string; label: string } | null; children: React.ReactNode }) {
  return (
    // Below sm the primary goes full width under the Back link, so a long label ("Schedule for
    // Mon 4 Jan 2027 at 8:00 PM") never makes the page scroll sideways. It clears the phone's home
    // indicator (safe area). Sticky, not fixed: at the end of the page it sits in the flow, so it
    // never covers the last field.
    <div
      data-wizard-footer
      className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t border-border bg-bg px-4 py-4 max-sm:flex-col max-sm:items-stretch max-sm:pb-safe md:-mx-8 md:px-8"
    >
      {back ? (
        <Button asChild variant="ghost">
          <Link href={back.href}>
            <ArrowLeft {...ICON} />
            {back.label}
          </Link>
        </Button>
      ) : (
        <span className="max-sm:hidden" />
      )}
      <div className="flex items-center gap-2 max-sm:flex-col max-sm:items-stretch">{children}</div>
    </div>
  );
}
