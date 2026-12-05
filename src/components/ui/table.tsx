import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

/**
 * Dense data table (40px rows). The container scrolls; the header sticks to the top of it.
 * Put mono + tabular figures on email and numeric columns (`<TableCell numeric>` / `mono`).
 */
export function Table({ className, ...props }: React.HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="relative w-full overflow-auto rounded-md border border-border bg-surface-1 shadow-raised">
      <table className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn("sticky top-0 z-10 bg-surface-1", className)} {...props} />;
}

export function TableBody(props: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} />;
}

export function TableRow({
  className,
  selected,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) {
  return (
    <tr
      aria-selected={selected || undefined}
      className={cn(
        "h-10 border-b border-border transition-colors last:border-b-0 hover:bg-surface-2 aria-selected:bg-accent-subtle",
        className,
      )}
      {...props}
    />
  );
}

type Align = { numeric?: boolean; mono?: boolean };
const align = ({ numeric, mono }: Align) =>
  cn(numeric && "text-right tabular font-mono", mono && "font-mono tabular");

export function TableHead({
  className,
  numeric,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th
      scope="col"
      className={cn(
        "h-10 border-b border-border px-4 text-left align-middle text-xs tracking-caps text-muted uppercase",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({ className, numeric, mono, ...props }: React.TdHTMLAttributes<HTMLTableCellElement> & Align) {
  return <td className={cn("px-4 align-middle text-text", align({ numeric, mono }), className)} {...props} />;
}

/** Skeleton rows in the table's final shape while data loads. */
export function TableSkeletonRows({
  rows = 5,
  columns,
  numeric = [],
}: {
  rows?: number;
  columns: number;
  /** Column indexes that are right-aligned numbers, so the placeholders sit where the data will. */
  numeric?: number[];
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} className="h-10 border-b border-border last:border-b-0" aria-hidden>
          {Array.from({ length: columns }, (_, c) => (
            <td key={c} className="px-4">
              <Skeleton
                variant="text"
                className={numeric.includes(c) ? "ml-auto w-8" : c === 0 ? "w-40" : "w-28"}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Full-width row hosting an EmptyState (or an error Callout); a table is never blank. */
export function TableEmpty({ columns, children }: { columns: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={columns} className="p-0">
        {children}
      </td>
    </tr>
  );
}
