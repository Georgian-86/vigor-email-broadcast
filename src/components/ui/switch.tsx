"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

/**
 * On/off toggle (role="switch"). Label it with aria-label or aria-labelledby. On phones the button
 * is a 44px touch target around the same 44 x 24 track (simple UI Task 5).
 */
export function Switch({ checked, onCheckedChange, disabled, className, ...rest }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full max-sm:h-11",
        "focus-ring cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className={cn(
          "inline-flex h-6 w-11 items-center rounded-full border border-border-strong transition-colors",
          checked ? "bg-accent" : "bg-surface-3",
        )}
      >
        <span
          className={cn(
            "inline-block size-4 rounded-full transition-transform",
            checked ? "translate-x-6 bg-accent-fg" : "translate-x-1 bg-muted",
          )}
        />
      </span>
    </button>
  );
}
