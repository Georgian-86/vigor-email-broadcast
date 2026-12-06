import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

export const WIZARD_STEPS = ["contacts", "template", "mode", "schedule", "review"] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];
export const STEP_LABEL: Record<WizardStep, string> = {
  contacts: "Contacts",
  template: "Template",
  mode: "Mode",
  schedule: "Schedule",
  review: "Review",
};

export const stepHref = (id: string, step: WizardStep) => `/campaigns/new?id=${id}&step=${step}`;

/** Sticky Back / Continue bar (design §4 wizard pattern). `children` is the primary action. */
export function WizardFooter({ back, children }: { back: { href: string; label: string } | null; children: React.ReactNode }) {
  return (
    <div data-wizard-footer className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t border-border bg-bg px-4 py-4 md:-mx-8 md:px-8">
      {back ? (
        <Button asChild variant="ghost">
          <Link href={back.href}>
            <ArrowLeft {...ICON} />
            {back.label}
          </Link>
        </Button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}
