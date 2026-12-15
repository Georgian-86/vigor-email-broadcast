import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/** Simple-UI Ruling 2: Email → People → Follow-ups → Review & start. Server actions do not care about order. */
export const WIZARD_STEPS = ["email", "people", "followups", "review"] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];
export const STEP_LABEL: Record<WizardStep, string> = {
  email: "Email",
  people: "People",
  followups: "Follow-ups",
  review: "Review & start",
};

/** Old ?step= values from bookmarks and links, mapped to the new steps. */
export const LEGACY_STEP: Record<string, WizardStep> = {
  template: "email",
  contacts: "people",
  mode: "review",
  schedule: "review",
};

export const stepHref = (id: string, step: WizardStep) => `/campaigns/new?id=${id}&step=${step}`;

/** Sticky Back / Continue bar (design §4 wizard pattern). `children` is the primary action. */
export function WizardFooter({ back, children }: { back: { href: string; label: string } | null; children: React.ReactNode }) {
  return (
    <div
      data-wizard-footer
      className="sticky bottom-0 z-10 -mx-4 flex flex-col-reverse gap-3 border-t border-border bg-bg px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:-mx-8 md:px-8"
    >
      {back ? (
        <Button asChild variant="ghost">
          <Link href={back.href}>
            <ArrowLeft {...ICON} />
            Back: {back.label}
          </Link>
        </Button>
      ) : (
        <span className="max-sm:hidden" />
      )}
      <div className="flex items-center gap-2 max-sm:[&>*]:w-full">{children}</div>
    </div>
  );
}
