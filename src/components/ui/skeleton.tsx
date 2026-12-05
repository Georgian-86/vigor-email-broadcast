import { cn } from "@/lib/utils";

const SHAPES = {
  text: "h-3.5 w-32 rounded-sm",
  row: "h-10 w-full rounded-sm",
  stat: "h-11 w-24 rounded-sm",
} as const;

export function Skeleton({ variant = "text", className }: { variant?: keyof typeof SHAPES; className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse bg-surface-3", SHAPES[variant], className)} />;
}
