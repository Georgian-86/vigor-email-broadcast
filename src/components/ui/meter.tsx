import { cn } from "@/lib/utils";

export interface MeterProps {
  value: number;
  max: number;
  /** Accessible name, e.g. "Sent today". */
  label: string;
  /** Paused mailboxes read as danger regardless of usage. */
  paused?: boolean;
  /**
   * "quota" (default): a usage limit, warning at 80% and danger when full.
   * "progress": work done, so full is good. Accent while active, success when done, muted when stopped.
   */
  tone?: "quota" | "progress";
  /** Progress tone only. */
  state?: "active" | "done" | "stopped";
  /** Progress tone only: the noun in aria-valuetext, "12 of 17 sent". */
  unit?: string;
  className?: string;
}

/** Usage meter: default, warning at >= 80%, danger at >= 100% or when paused. */
export function meterTone(value: number, max: number, paused = false): "default" | "warning" | "danger" {
  const ratio = max > 0 ? value / max : 0;
  if (paused || ratio >= 1) return "danger";
  if (ratio >= 0.8) return "warning";
  return "default";
}

const FILL = { default: "bg-accent", warning: "bg-warning", danger: "bg-danger" } as const;
const PROGRESS_FILL = { active: "bg-accent", done: "bg-success", stopped: "bg-border-strong" } as const;

/** Completed progress is never red (simple-UI Ruling 6): only the quota tone can warn. */
export function meterFill(props: Pick<MeterProps, "value" | "max" | "paused" | "tone" | "state">): string {
  if (props.tone === "progress") return PROGRESS_FILL[props.state ?? "active"];
  return FILL[meterTone(props.value, props.max, props.paused)];
}

export function Meter({ value, max, label, paused, tone, state, unit, className }: MeterProps) {
  const fill = meterFill({ value, max, paused, tone, state });
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={
        tone === "progress"
          ? `${value} of ${max} ${unit ?? "done"}${state === "stopped" ? ", stopped" : ""}`
          : `${value} of ${max}${paused ? ", paused" : ""}`
      }
      className={cn("h-1 w-full overflow-hidden rounded-sm bg-surface-3", className)}
    >
      {/* Width is data, not styling: the only inline style in the system. */}
      <div className={cn("h-full rounded-sm transition-all duration-base", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}
