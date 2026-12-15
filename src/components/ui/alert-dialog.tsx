"use client";

import * as React from "react";
import * as RadixAlert from "@radix-ui/react-alert-dialog";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";
import { dialogPanel, overlayClasses } from "./dialog";

export const AlertDialog = RadixAlert.Root;
export const AlertDialogTrigger = RadixAlert.Trigger;

export interface ConfirmContentProps {
  title: string;
  /** The consequence sentence ("Cancels 312 queued emails. Sent emails are not affected."). */
  description: string;
  /** Explicit verb for the destructive action ("Cancel campaign"); never "OK" or "Yes". */
  confirmLabel: string;
  /** Label for the safe way out ("Keep campaign"). */
  cancelLabel?: string;
  onConfirm: () => void;
  destructive?: boolean;
  /** Where focus goes when the dialog closes; call `e.preventDefault()` to place it yourself. */
  onCloseAutoFocus?: (e: Event) => void;
}

/** Confirmation panel. Focus starts on the safe action; Escape cancels. */
export function AlertDialogContent({
  title,
  description,
  confirmLabel,
  cancelLabel = "Go back",
  onConfirm,
  destructive = true,
  onCloseAutoFocus,
}: ConfirmContentProps) {
  return (
    <RadixAlert.Portal>
      <RadixAlert.Overlay className={overlayClasses} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <RadixAlert.Content className={dialogPanel({ size: "md" })} onCloseAutoFocus={onCloseAutoFocus}>
          <div className="flex flex-col gap-2">
            <RadixAlert.Title className="text-lg text-text">{title}</RadixAlert.Title>
            <RadixAlert.Description className="text-sm text-muted">{description}</RadixAlert.Description>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <RadixAlert.Cancel className={buttonVariants({ variant: "secondary" })}>{cancelLabel}</RadixAlert.Cancel>
            <RadixAlert.Action
              onClick={onConfirm}
              className={cn(buttonVariants({ variant: destructive ? "danger" : "primary" }))}
            >
              {confirmLabel}
            </RadixAlert.Action>
          </div>
        </RadixAlert.Content>
      </div>
    </RadixAlert.Portal>
  );
}
