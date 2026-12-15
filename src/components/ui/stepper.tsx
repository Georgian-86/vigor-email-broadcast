import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepState = "complete" | "current" | "upcoming" | "error";
export interface Step {
  label: string;
  state: StepState;
}

const MARK = {
  complete: "border-transparent bg-accent text-accent-fg",
  current: "border-accent-text bg-transparent text-accent-text",
  upcoming: "border-border-strong bg-transparent text-faint",
  error: "border-transparent bg-danger text-bg",
} as const;

const STATE_TEXT: Record<StepState, string> = {
  complete: "completed",
  current: "current step",
  upcoming: "not started",
  error: "needs attention",
};

/** Horizontal wizard progress: Email → People → Follow-ups → Review & start. */
export function Stepper({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn("flex w-full items-center gap-3", className)}>
      {steps.map((step, i) => (
        <li
          key={step.label}
          aria-current={step.state === "current" ? "step" : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 last:flex-none"
        >
          <span className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "tabular flex size-6 items-center justify-center rounded-sm border text-xs",
                MARK[step.state],
              )}
            >
              {step.state === "complete" ? (
                <Check size={14} strokeWidth={2} aria-hidden />
              ) : step.state === "error" ? (
                <X size={14} strokeWidth={2} aria-hidden />
              ) : (
                i + 1
              )}
            </span>
            <span
              className={cn(
                "text-sm whitespace-nowrap",
                step.state === "upcoming" ? "text-muted" : "text-text",
                step.state === "current" && "font-medium",
                step.state === "error" && "text-danger",
              )}
            >
              {step.label}
              <span className="sr-only">, {STATE_TEXT[step.state]}</span>
            </span>
          </span>
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className={cn("h-px min-w-4 flex-1", step.state === "complete" ? "bg-accent-text" : "bg-border")}
            />
          )}
        </li>
      ))}
    </ol>
  );
}

/**
 * The phone version (plan 2026-12-15 simple UI, Task 4): "Step 2 of 4: People" over a bar with one
 * segment per step, filled up to the current one. The bar is decoration; the words carry it.
 */
export function StepperCompact({ steps, className }: { steps: Step[]; className?: string }) {
  const at = Math.max(0, steps.findIndex((s) => s.state === "current"));
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <p className="text-sm text-muted">
        Step {at + 1} of {steps.length}: <span className="font-medium text-text">{steps[at]?.label}</span>
      </p>
      <div aria-hidden className="flex gap-1">
        {steps.map((s, i) => (
          <span
            key={s.label}
            data-segment={i <= at ? "done" : "todo"}
            className={cn("h-1 flex-1 rounded-full", s.state === "error" ? "bg-danger" : i <= at ? "bg-accent-text" : "bg-border")}
          />
        ))}
      </div>
    </div>
  );
}
