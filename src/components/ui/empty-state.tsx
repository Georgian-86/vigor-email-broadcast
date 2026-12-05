import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  /** One sentence that says how to fill this space. */
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4 px-6 py-10 text-center sm:py-16", className)}>
      <span className="flex size-10 items-center justify-center rounded-md bg-surface-2 text-muted">{icon}</span>
      <div className="flex max-w-sm flex-col gap-1">
        <h2 className="text-base font-medium text-text">{title}</h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
