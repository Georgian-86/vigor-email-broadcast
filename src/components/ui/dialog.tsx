"use client";

import * as React from "react";
import * as RadixDialog from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export const overlayClasses =
  "fixed inset-0 z-50 bg-scrim state-open:animate-fade-in state-closed:animate-fade-out";

export const dialogPanel = cva(
  "relative flex max-h-full w-full flex-col gap-6 overflow-auto rounded-lg border border-border bg-surface-3 p-6 shadow-dialog light:bg-surface-1 focus:outline-none state-open:animate-dialog-in state-closed:animate-dialog-out",
  { variants: { size: { md: "max-w-md", lg: "max-w-2xl" } }, defaultVariants: { size: "md" } },
);

export function DialogContent({
  className,
  size,
  children,
  ...props
}: React.ComponentProps<typeof RadixDialog.Content> & VariantProps<typeof dialogPanel>) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className={overlayClasses} />
      {/* Centring wrapper: keeps the panel inside a 16px viewport margin at any size. */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <RadixDialog.Content className={cn(dialogPanel({ size }), className)} {...props}>
          {children}
          <RadixDialog.Close
            aria-label="Close"
            className="focus-ring absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <X {...ICON} />
          </RadixDialog.Close>
        </RadixDialog.Content>
      </div>
    </RadixDialog.Portal>
  );
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1 pr-8", className)} {...props} />;
}

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

export function DialogTitle({ className, ...props }: React.ComponentProps<typeof RadixDialog.Title>) {
  return <RadixDialog.Title className={cn("text-lg text-text", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: React.ComponentProps<typeof RadixDialog.Description>) {
  return <RadixDialog.Description className={cn("text-sm text-muted", className)} {...props} />;
}
