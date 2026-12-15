import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

/**
 * Dense data table (40px rows). The container scrolls; the header sticks to the top of it.
 * Put mono + tabular figures on email and numeric columns (`<TableCell numeric>` / `mono`).
 *
 * `stack` (simple UI Task 5): below `md` each row becomes a card. The first cell (or the one
 * marked `primary`) is the row's title; every other cell shows its column name (`label`) in front
 * of its value; `hideOnMobile` cells are hidden. On a stacked table `hideOnMobile` is the only way
 * to hide a cell below `md`: the stack CSS is unlayered and overrides `max-sm:hidden` /
 * `max-md:hidden` on cells, so don't use those there. `max-lg:hidden` still hides a column on
 * tablets (md to lg), where the table is not stacked. Pure CSS (`table[data-stack]` in globals.css), the
 * same DOM. Every part carries its ARIA table role explicitly, so a stacked table (display:block
 * and grid) still reads as a table to screen readers.
 */
export function Table({ className, stack = false, ...props }: React.HTMLAttributes<HTMLTableElement> & { stack?: boolean }) {
  return (
    <div className="relative w-full overflow-auto rounded-md border border-border bg-surface-1 shadow-raised">
      <table
        data-stack={stack || undefined}
        role="table"
        className={cn("w-full caption-bottom border-collapse text-sm", className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead role="rowgroup" className={cn("sticky top-0 z-10 bg-surface-1", className)} {...props} />;
}

export function TableBody(props: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody role="rowgroup" {...props} />;
}

export function TableRow({
  className,
  selected,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }) {
  return (
    <tr
      role="row"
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
      role="columnheader"
      className={cn(
        "h-10 border-b border-border px-4 text-left align-middle text-xs tracking-caps text-muted uppercase",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

type StackCell = {
  /** Column name shown before the value in a stacked row (`<Table stack>`, below `md`). */
  label?: string;
  /** The row's title in a stacked row. Defaults to the first cell. */
  primary?: boolean;
  /** Hidden in a stacked row. */
  hideOnMobile?: boolean;
  /** Buttons: in a stacked row they wrap onto their own line. */
  actions?: boolean;
};

export function TableCell({
  className,
  numeric,
  mono,
  label,
  primary,
  hideOnMobile,
  actions,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement> & Align & StackCell) {
  return (
    <td
      role="cell"
      data-label={label}
      data-primary={primary || undefined}
      data-hide-mobile={hideOnMobile || undefined}
      data-actions={actions || undefined}
      className={cn("px-4 align-middle text-text", align({ numeric, mono }), className)}
      {...props}
    />
  );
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
    <tr role="row" data-empty>
      <td role="cell" colSpan={columns} className="p-0">
        {children}
      </td>
    </tr>
  );
}
