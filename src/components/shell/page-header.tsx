import * as React from "react";

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** Inline after the title, e.g. a StatusBadge. */
  badge?: React.ReactNode;
  /** Right-aligned; at most one primary button. */
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, badge, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl text-text">{title}</h1>
          {badge}
        </div>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {/* Below sm the primary button is full width and the others wrap, so a 390px row never overflows. */}
      {actions && (
        <div data-page-actions className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
