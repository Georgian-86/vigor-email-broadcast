import { cn } from "@/lib/utils";

export interface MeterProps {
  value: number;
  max: number;
  /** Accessible name, e.g. "Sent today". */
  label: string;
  /** Paused mailboxes read as danger regardless of usage. */
  paused?: boolean;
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

export function Meter({ value, max, label, paused, className }: MeterProps) {
  const tone = meterTone(value, max, paused);
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={`${value} of ${max}${paused ? ", paused" : ""}`}
      className={cn("h-1 w-full overflow-hidden rounded-sm bg-surface-3", className)}
    >
      {/* Width is data, not styling: the only inline style in the system. */}
      <div className={cn("h-full rounded-sm transition-all duration-base", FILL[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
