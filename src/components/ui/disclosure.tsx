import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Show-more section on native <details>/<summary>: keyboard and screen-reader support come free,
 * and no client JavaScript is needed (simple-UI Ruling 5).
 */
export function Disclosure({
  summary,
  defaultOpen = false,
  id,
  className,
  children,
}: {
  summary: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <details id={id} open={defaultOpen} className={cn("group rounded-md bg-surface-1 shadow-raised", className)}>
      <summary className="focus-ring flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-6 py-3 text-sm font-medium text-text select-none hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className="shrink-0 text-muted transition-transform duration-base group-open:rotate-90"
        />
        {summary}
      </summary>
      <div className="flex flex-col gap-6 px-6 pt-2 pb-6">{children}</div>
    </details>
  );
}
