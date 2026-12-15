"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type OptionCardItem<V extends string> = {
  value: V;
  title: string;
  body?: React.ReactNode;
  icon?: React.ReactNode;
};

/**
 * A radio group of cards (simple-UI Task 4): role="radio" buttons with roving focus, so arrow keys
 * move the choice as in a native radio group, and Tab enters and leaves the group in one stop.
 */
export function OptionCards<V extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  className,
}: {
  label: string;
  value: V;
  options: readonly OptionCardItem<V>[];
  onChange: (v: V) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid grid-cols-1 gap-4 md:grid-cols-2", className)}
      onKeyDown={(e) => {
        if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
        e.preventDefault();
        const i = options.findIndex((o) => o.value === value);
        const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
        const next = options[(i + step + options.length) % options.length];
        onChange(next.value);
        e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${CSS.escape(next.value)}"]`)?.focus();
      }}
    >
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (!options.some((x) => x.value === value) && o === options[0]) ? 0 : -1}
            data-value={o.value}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              "focus-ring flex min-h-11 cursor-pointer flex-col gap-2 rounded-md border bg-surface-1 p-5 text-left shadow-raised transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60",
              on ? "border-accent-text bg-accent-subtle hover:bg-accent-subtle" : "border-border",
            )}
          >
            <span className="flex items-center gap-2">
              {o.icon && <span className={on ? "text-accent-text" : "text-muted"}>{o.icon}</span>}
              <span className="text-base font-medium text-text">{o.title}</span>
            </span>
            {o.body && <span className="min-w-0 text-sm wrap-break-word text-muted">{o.body}</span>}
          </button>
        );
      })}
    </div>
  );
}
