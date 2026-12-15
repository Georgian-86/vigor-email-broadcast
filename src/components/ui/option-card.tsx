"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export type OptionCardItem<V extends string> = {
  value: V;
  title: string;
  /** One or two sentences under the title. */
  body?: React.ReactNode;
  Icon?: LucideIcon;
  disabled?: boolean;
};

const NEXT_KEYS = ["ArrowRight", "ArrowDown"];
const PREV_KEYS = ["ArrowLeft", "ArrowUp"];

/**
 * Where an arrow key moves the choice in a radio group (wraps around, skips disabled options), or
 * null for any other key. Pure, so the keyboard behaviour is unit tested.
 */
export function nextOptionValue<V extends string>(
  options: readonly { value: V; disabled?: boolean }[],
  current: V,
  key: string,
): V | null {
  const step = NEXT_KEYS.includes(key) ? 1 : PREV_KEYS.includes(key) ? -1 : 0;
  if (step === 0 || options.length === 0) return null;
  const at = Math.max(0, options.findIndex((o) => o.value === current));
  for (let i = 1; i <= options.length; i++) {
    const n = options.length;
    const o = options[(((at + step * i) % n) + n) % n];
    if (!o.disabled) return o.value;
  }
  return null;
}

/**
 * Moves focus to the checked card of a group, e.g. when a dialog the choice opened is cancelled
 * (it has no trigger element for Radix to return focus to).
 */
export function focusCheckedOption(group: HTMLElement | null): void {
  group?.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus();
}

/**
 * Radio cards (plan 2026-12-15 simple UI, Task 4): a `radiogroup` of large `radio` buttons. Only
 * the chosen card is in the tab order; arrow keys move the choice, Space or Enter picks the
 * focused card, as in a native radio group.
 */
export function OptionCards<V extends string>({
  label,
  value,
  onChange,
  options,
  className,
  groupRef,
}: {
  /** The group's accessible name. */
  label: string;
  value: V;
  onChange: (next: V) => void;
  options: readonly OptionCardItem<V>[];
  className?: string;
  /** The radiogroup element, for focusCheckedOption. */
  groupRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={label}
      className={cn("grid grid-cols-1 gap-4 md:grid-cols-2", className)}
      onKeyDown={(e) => {
        const next = nextOptionValue(options, value, e.key);
        if (next === null) return;
        e.preventDefault();
        onChange(next);
        e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${next}"]`)?.focus();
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
            tabIndex={on ? 0 : -1}
            disabled={o.disabled}
            data-value={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "focus-ring flex min-h-11 min-w-0 cursor-pointer flex-col gap-2 rounded-md border bg-surface-1 p-5 text-left shadow-raised transition-colors hover:bg-surface-2",
              "disabled:cursor-not-allowed disabled:opacity-60",
              on ? "border-accent-text bg-accent-subtle hover:bg-accent-subtle" : "border-border",
            )}
          >
            <span className="flex items-center gap-2">
              {o.Icon && <o.Icon {...ICON} className={on ? "text-accent-text" : "text-muted"} />}
              <span className="text-base font-medium text-text">{o.title}</span>
            </span>
            {o.body && <span className="text-sm text-muted">{o.body}</span>}
          </button>
        );
      })}
    </div>
  );
}
