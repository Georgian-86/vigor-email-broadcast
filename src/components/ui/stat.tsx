import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

export interface StatProps {
  label: string;
  /** Pre-formatted value ("64", "2.1%"); use "—" when there is no data yet. Never invent one. */
  value: string;
  /** Context for the number ("of 100 today", "No sends yet"). */
  sub?: string;
  loading?: boolean;
  className?: string;
}

export function Stat({ label, value, sub, loading, className }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-md bg-surface-1 p-4 shadow-raised sm:p-6", className)} aria-busy={loading || undefined}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="flex flex-col gap-1">
        {loading ? (
          <>
            <Skeleton variant="stat" />
            <Skeleton variant="text" className="w-20" />
          </>
        ) : (
          <>
            <span className="tabular text-display text-text">{value}</span>
            {sub && <span className="text-sm text-faint">{sub}</span>}
          </>
        )}
      </dd>
    </div>
  );
}

/** Groups Stats as a description list. */
export function StatGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  return <dl className={cn("grid gap-3 sm:grid-cols-3 sm:gap-4", className)}>{children}</dl>;
}
