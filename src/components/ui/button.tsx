import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ICON } from "./icon";

export const buttonVariants = cva(
  "press hover-tint focus-ring relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-md border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "border-transparent bg-accent text-accent-fg",
        secondary: "border-border bg-surface-2 text-text",
        ghost: "border-transparent bg-transparent text-muted hover:bg-surface-2 hover:text-text",
        danger: "border-transparent bg-danger text-bg",
      },
      // Phones (below sm) get 44px touch targets (simple UI Task 5); desktop keeps the dense sizes.
      size: {
        sm: "h-8 px-3 text-sm max-sm:h-11",
        md: "h-9 px-4 text-sm max-sm:h-11",
        icon: "size-9 max-sm:size-11",
        "icon-sm": "size-8 max-sm:size-11",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render the child element (e.g. a Link) with button styling. Icon, loading and type are ignored. */
  asChild?: boolean;
  /** Leading icon; replaced by a spinner while loading. */
  icon?: React.ReactNode;
  /** Shows a spinner, sets aria-busy and blocks clicks while keeping the button's width. */
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild, icon, loading = false, disabled, children, type, onClick, ...props },
  ref,
) {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild)
    // A Slot child (e.g. a Link) has no native `disabled`: expose it with aria-disabled and swallow clicks.
    return (
      <Slot
        ref={ref}
        data-variant={variant ?? "secondary"}
        className={classes}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClick}
        {...props}
      >
        {children}
      </Slot>
    );

  const spinner = <Loader2 {...ICON} className="animate-spin" />;
  // With an icon, the spinner takes its slot. Without one, the label is kept for width and
  // screen readers but hidden behind a centred spinner, so the button never changes size.
  const overlay = loading && !icon;
  return (
    <button
      ref={ref}
      type={type ?? "button"}
      data-variant={variant ?? "secondary"}
      className={classes}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...props}
    >
      {icon && (loading ? spinner : icon)}
      {overlay ? (
        <>
          <span className="invisible inline-flex items-center gap-2">{children}</span>
          <span className="absolute inset-0 flex items-center justify-center">{spinner}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
});
