import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export interface FieldProps {
  label: string;
  /** One line under the label explaining the expected value. */
  hint?: string;
  /** Inline, human error ("Row 14 has no email address..."); marks the control invalid. */
  error?: string;
  optional?: boolean;
  className?: string;
  /** A single form control (Input, Textarea, Select). Field gives it id, aria-describedby, aria-invalid. */
  children: React.ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;
}

export function Field({ label, hint, error, optional, className, children }: FieldProps) {
  const auto = React.useId();
  const id = children.props.id ?? `field-${auto}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [children.props["aria-describedby"], hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-medium text-text">
          {label}
          {optional && <span className="text-xs font-normal text-faint">Optional</span>}
        </label>
        {hint && (
          <p id={hintId} className="text-xs font-normal text-muted">
            {hint}
          </p>
        )}
      </div>
      {React.cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : children.props["aria-invalid"],
      })}
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-xs font-normal text-danger">
          <AlertCircle {...ICON} size={14} className="mt-px shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
