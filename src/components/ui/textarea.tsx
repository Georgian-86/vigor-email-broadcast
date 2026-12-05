import * as React from "react";
import { cn } from "@/lib/utils";
import { controlClasses } from "./input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, rows = 4, ...props }, ref) {
  return (
    <textarea ref={ref} rows={rows} className={cn(controlClasses, "min-h-24 resize-y py-2", className)} {...props} />
  );
});
