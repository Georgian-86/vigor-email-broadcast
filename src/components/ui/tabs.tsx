"use client";

import * as React from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = RadixTabs.Root;

export function TabsList({ className, ...props }: React.ComponentProps<typeof RadixTabs.List>) {
  return <RadixTabs.List className={cn("flex items-center gap-6 border-b border-border", className)} {...props} />;
}

/** Underline tab; pass `count` to show a tabular count next to the label ("New 214"). */
export function TabsTrigger({
  className,
  count,
  children,
  ...props
}: React.ComponentProps<typeof RadixTabs.Trigger> & { count?: number }) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "focus-ring-inset relative -mb-px flex h-10 cursor-pointer items-center justify-center gap-2 max-sm:h-11 max-sm:min-w-11 border-b-2 border-transparent text-sm text-muted transition-colors hover:text-text state-active:border-accent-text state-active:text-text disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className="tabular rounded-sm bg-text/8 px-1.5 font-mono text-xs text-muted">{count}</span>
      )}
    </RadixTabs.Trigger>
  );
}

export function TabsContent({ className, ...props }: React.ComponentProps<typeof RadixTabs.Content>) {
  return <RadixTabs.Content className={cn("focus-ring pt-6", className)} {...props} />;
}
