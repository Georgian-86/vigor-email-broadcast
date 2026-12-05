"use client";

import * as React from "react";
import * as RadixToast from "@radix-ui/react-toast";
import { cva } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { ICON } from "./icon";

export type ToastTone = "neutral" | "success" | "danger";
export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
}
type ToastItem = ToastInput & { id: number; open: boolean };

const ToastContext = React.createContext<((t: ToastInput) => void) | null>(null);

/** `const toast = useToast(); toast({ title: "Imported 214 contacts", tone: "success" })`. */
export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <Toaster>");
  return ctx;
}

const toastPanel = cva(
  "flex w-full items-start gap-3 rounded-md border border-border bg-surface-3 p-4 shadow-dialog light:bg-surface-1 state-open:animate-toast-in state-closed:animate-fade-out swipe-end:animate-fade-out",
);
const TONE_ICON = {
  neutral: <Info {...ICON} className="mt-0.5 shrink-0 text-muted" />,
  success: <CircleCheck {...ICON} className="mt-0.5 shrink-0 text-success" />,
  danger: <CircleAlert {...ICON} className="mt-0.5 shrink-0 text-danger" />,
};

/** A single toast. Exported for the /dev/ui inventory; app code uses useToast(). */
export function ToastView({
  title,
  description,
  tone = "neutral",
  ...root
}: ToastInput & React.ComponentProps<typeof RadixToast.Root>) {
  return (
    <RadixToast.Root className={toastPanel()} type={tone === "danger" ? "foreground" : "background"} {...root}>
      {TONE_ICON[tone]}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <RadixToast.Title className="text-sm font-medium text-text">{title}</RadixToast.Title>
        {description && <RadixToast.Description className="text-sm text-muted">{description}</RadixToast.Description>}
      </div>
      <RadixToast.Close
        aria-label="Dismiss"
        className="focus-ring -m-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <X {...ICON} />
      </RadixToast.Close>
    </RadixToast.Root>
  );
}

/** Provides useToast(). Toasts auto-dismiss after 5s; hover and focus pause the timer (Radix). */
export function Toaster({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);
  const nextId = React.useRef(0);
  const push = React.useCallback((t: ToastInput) => {
    const id = nextId.current++;
    setItems((list) => [...list, { ...t, id, open: true }]);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      <RadixToast.Provider duration={5000} swipeDirection="right" label="Notifications">
        {children}
        {items.map(({ id, open, ...t }) => (
          <ToastView
            key={id}
            open={open}
            onOpenChange={(o) => {
              if (!o) setItems((list) => list.map((x) => (x.id === id ? { ...x, open: false } : x)));
            }}
            onAnimationEnd={() => {
              if (!open) setItems((list) => list.filter((x) => x.id !== id));
            }}
            {...t}
          />
        ))}
        <RadixToast.Viewport className="fixed right-0 bottom-0 z-50 flex w-full max-w-sm flex-col gap-2 p-4 outline-none" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}
