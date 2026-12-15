import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export interface DisclosureProps {
  /** The always-visible row; clicking it, or Enter/Space on it, shows the rest. */
  summary: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Show-more section (plan 2026-12-15 simple UI, Ruling 5). Native <details>/<summary>, so it is
 * keyboard and screen-reader native and works without JavaScript. The summary row is at least
 * 44px tall for touch.
 */
export function Disclosure({ summary, defaultOpen, id, className, children }: DisclosureProps) {
  return (
    <details id={id} open={defaultOpen || undefined} className={cn("group", className)}>
      <summary
        className={cn(
          "focus-ring flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md text-sm font-medium text-text",
          "hover:text-accent-text [&::-webkit-details-marker]:hidden",
        )}
      >
        <ChevronRight {...ICON} className="shrink-0 text-muted transition-transform duration-base group-open:rotate-90" />
        <span>{summary}</span>
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}
