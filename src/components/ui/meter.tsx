import type { CampaignStatus } from "@/lib/db/types";
import { cn } from "@/lib/utils";

export interface MeterProps {
  value: number;
  max: number;
  /** Accessible name, e.g. "Sent today". */
  label: string;
  /** Paused mailboxes read as danger regardless of usage (quota tone only). */
  paused?: boolean;
  /**
   * "quota" (default): a usage limit, warning near it and danger at it.
   * "progress": work done so far, never red: a finished campaign is good news.
   */
  tone?: "quota" | "progress";
  /** Progress tone only: accent while sending, success when finished, muted when stopped. */
  state?: "active" | "done" | "stopped";
  /** Progress tone only: what is counted, read out as "12 of 17 sent" or "12 of 17 drafts made". */
  unit?: "sent" | "drafts made";
  className?: string;
}

/** Usage meter: default, warning at >= 80%, danger at >= 100% or when paused. */
export function meterTone(value: number, max: number, paused = false): "default" | "warning" | "danger" {
  const ratio = max > 0 ? value / max : 0;
  if (paused || ratio >= 1) return "danger";
  if (ratio >= 0.8) return "warning";
  return "default";
}

/** The progress-meter state for a campaign: finished reads as success, stopped as muted, the rest as sending. */
export function campaignProgressState(status: CampaignStatus): NonNullable<MeterProps["state"]> {
  if (status === "completed") return "done";
  if (status === "cancelled") return "stopped";
  return "active";
}

const FILL = { default: "bg-accent", warning: "bg-warning", danger: "bg-danger" } as const;
const PROGRESS_FILL = { active: "bg-accent", done: "bg-success", stopped: "bg-muted" } as const;

export function Meter({
  value,
  max,
  label,
  paused,
  tone = "quota",
  state = "active",
  unit = "sent",
  className,
}: MeterProps) {
  const progress = tone === "progress";
  const fill = progress ? PROGRESS_FILL[state] : FILL[meterTone(value, max, paused)];
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const valueText = progress ? `${value} of ${max} ${unit}` : `${value} of ${max}${paused ? ", paused" : ""}`;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={valueText}
      className={cn("h-1 w-full overflow-hidden rounded-sm bg-surface-3", className)}
    >
      {/* Width is data, not styling: the only inline style in the system. */}
      <div className={cn("h-full rounded-sm transition-all duration-base", fill)} style={{ width: `${pct}%` }} />
    </div>
  );
}
