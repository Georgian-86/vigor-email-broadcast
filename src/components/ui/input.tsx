import * as React from "react";
import { cn } from "@/lib/utils";

/** Shared look for text-like controls: default, hover, focus, invalid, disabled, read-only. */
export const controlClasses =
  "focus-ring w-full rounded-md border border-border bg-surface-2 px-3 text-sm text-text transition-colors placeholder:text-faint hover:border-border-strong aria-invalid:border-danger aria-invalid:hover:border-danger disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-border read-only:bg-transparent read-only:text-muted read-only:hover:border-border";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type = "text", ...props }, ref) {
    return <input ref={ref} type={type} className={cn(controlClasses, "h-9 max-sm:h-11", className)} {...props} />;
  },
);
