import { CircleCheck } from "lucide-react";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import type { LintIssue } from "@/lib/template/lint";

/** Deliverability warnings (lintTemplate) and blocking policy errors, in one place. */
export function LintPanel({
  issues,
  blocking,
  okText = "No deliverability problems found.",
}: {
  issues: LintIssue[];
  blocking: string[];
  /** The all-clear line (the wizard's Spam check words it for a first-time rep). */
  okText?: string;
}) {
  if (issues.length === 0 && blocking.length === 0) {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-success">
        <CircleCheck {...ICON} />
        {okText}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {blocking.length > 0 && (
        <Callout tone="danger" title="Fix before saving">
          <ul className="flex list-disc flex-col gap-1 pl-4">
            {blocking.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Callout>
      )}
      {issues.length > 0 && (
        <Callout
          tone="warning"
          title={`${issues.length} ${issues.length === 1 ? "thing" : "things"} to check before sending`}
        >
          <ul className="flex list-disc flex-col gap-1 pl-4">
            {issues.map((i) => (
              <li key={`${i.code}:${i.message}`}>{i.message}</li>
            ))}
          </ul>
        </Callout>
      )}
    </div>
  );
}
