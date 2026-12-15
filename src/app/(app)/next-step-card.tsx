import Link from "next/link";
import { ArrowRight, Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";
import type { NextStep } from "@/lib/campaign/next-step";

/** Home's one primary action: what to do next, in a sentence and a button. */
export function NextStepCard({ step }: { step: NextStep }) {
  const a = step.action;
  return (
    <section
      aria-label="Next step"
      className="flex flex-col gap-4 rounded-md border border-accent-text/30 bg-accent-subtle p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-lg text-text">{step.title}</h2>
        <p className="max-w-prose text-sm text-muted">{step.body}</p>
      </div>
      {a &&
        ("href" in a ? (
          <Button asChild variant="primary" className="shrink-0">
            <Link href={a.href}>
              {a.label}
              <ArrowRight {...ICON} />
            </Link>
          </Button>
        ) : (
          <form action="/api/gmail/connect" method="post" className="shrink-0">
            <Button type="submit" variant="primary" icon={a.reconnect ? <RefreshCw {...ICON} /> : <Link2 {...ICON} />}>
              {a.label}
            </Button>
          </form>
        ))}
    </section>
  );
}
