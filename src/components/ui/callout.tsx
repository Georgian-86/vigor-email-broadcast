import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

const calloutVariants = cva("flex gap-3 rounded-md border p-4", {
  variants: {
    tone: {
      info: "border-info/30 bg-info/8",
      warning: "border-warning/30 bg-warning/8",
      danger: "border-danger/30 bg-danger/8",
    },
  },
  defaultVariants: { tone: "info" },
});

const ICONS = {
  info: <Info {...ICON} className="mt-0.5 shrink-0 text-info" />,
  warning: <TriangleAlert {...ICON} className="mt-0.5 shrink-0 text-warning" />,
  danger: <CircleAlert {...ICON} className="mt-0.5 shrink-0 text-danger" />,
};

export interface CalloutProps extends VariantProps<typeof calloutVariants> {
  title: string;
  children?: React.ReactNode;
  className?: string;
}

/** Template lint results, deliverability warnings, page-level errors. */
export function Callout({ tone = "info", title, children, className }: CalloutProps) {
  const t = tone ?? "info";
  return (
    <div role={t === "danger" ? "alert" : "status"} className={cn(calloutVariants({ tone: t }), className)}>
      {ICONS[t]}
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-text">{title}</p>
        {children && <div className="text-sm text-muted">{children}</div>}
      </div>
    </div>
  );
}
