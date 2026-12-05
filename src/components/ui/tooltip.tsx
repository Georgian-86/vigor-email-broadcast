"use client";

import * as React from "react";
import * as RadixTooltip from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

/** Mount once near the root. Delay 400ms (design §3). */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <RadixTooltip.Provider delayDuration={400} skipDelayDuration={200}>
      {children}
    </RadixTooltip.Provider>
  );
}

/** Required for every icon-only button. The child must forward refs (Button does). */
export function Tooltip({
  content,
  side = "top",
  contentClassName,
  children,
}: {
  content: string;
  /** Extra classes for the bubble, e.g. viewport variants that hide it where a label is visible. */
  contentClassName?: string;
  side?: "top" | "right" | "bottom" | "left";
  children: React.ReactElement;
}) {
  return (
    <RadixTooltip.Root>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side={side}
          sideOffset={6}
          className={cn(
            "z-50 rounded-sm border border-border bg-surface-3 px-2 py-1 light:bg-surface-1 text-xs text-text shadow-overlay animate-pop-in",
            contentClassName,
          )}
        >
          {content}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
