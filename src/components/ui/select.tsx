"use client";

import * as React from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";
import { controlClasses } from "./input";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  "aria-label"?: string;
}

/** Single-value select on Radix. `id` and aria props land on the trigger, so Field can wrap it. */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select",
  name,
  disabled,
  required,
  className,
  ...trigger
}: SelectProps) {
  return (
    <RadixSelect.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      name={name}
      disabled={disabled}
      required={required}
    >
      <RadixSelect.Trigger
        className={cn(
          controlClasses,
          "flex h-9 max-sm:h-11 cursor-pointer items-center justify-between gap-2 text-left placeholder-shown:text-faint state-open:border-border-strong",
          className,
        )}
        {...trigger}
      >
        <span className="truncate">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon className="text-muted">
          <ChevronDown {...ICON} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-80 min-w-(--radix-select-trigger-width) overflow-hidden rounded-lg border border-border bg-surface-3 p-1 shadow-overlay light:bg-surface-1 state-open:animate-pop-in"
        >
          <RadixSelect.Viewport>
            {options.map((o) => (
              <RadixSelect.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="relative flex h-8 max-sm:h-11 cursor-pointer select-none items-center rounded-sm pr-8 pl-2 text-sm text-text outline-none highlighted:bg-surface-2 data-disabled:cursor-not-allowed data-disabled:text-faint"
              >
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute right-2 inline-flex text-accent-text">
                  <Check {...ICON} />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
