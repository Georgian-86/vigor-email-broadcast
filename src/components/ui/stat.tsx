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
    <div className={cn("flex min-w-0 flex-col gap-1 rounded-md bg-surface-1 p-3 shadow-raised sm:gap-2 sm:p-6", className)} aria-busy={loading || undefined}>
      <dt className="truncate text-xs text-muted">{label}</dt>
      <dd className="flex flex-col gap-1">
        {loading ? (
          <>
            <Skeleton variant="stat" />
            <Skeleton variant="text" className="w-20" />
          </>
        ) : (
          <>
            <span className="tabular text-xl text-text sm:text-display">{value}</span>
            {sub && <span className="text-xs font-normal text-faint sm:text-sm">{sub}</span>}
          </>
        )}
      </dd>
    </div>
  );
}

/** Groups Stats as a description list: always three across, compact below 640px. */
export function StatGroup({ className, children }: { className?: string; children: React.ReactNode }) {
  return <dl className={cn("grid grid-cols-3 gap-2 sm:gap-4", className)}>{children}</dl>;
}
