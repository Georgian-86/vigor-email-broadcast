"use client";

import { Ban, CircleAlert, UserRoundCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { recentLabel } from "@/lib/campaign/format";
import { formatDateIST } from "@/lib/time/ist";
import type { ImportPreview, Row } from "@/lib/import/preview";
import { INVALID_LABEL, SUPPRESSED_LABEL } from "./copy";

/** A tab never renders thousands of DOM rows; the full set is still what gets saved. */
const SHOW_MAX = 200;

const name = (r: Row) =>
  [r.first_name, r.last_name].filter(Boolean).join(" ") || "—";

function Rows<T extends Row>({
  rows,
  columns,
  cells,
  empty,
}: {
  rows: T[];
  columns: { label: string; numeric?: boolean }[];
  cells: (r: T) => React.ReactNode;
  empty: React.ReactNode;
}) {
  if (rows.length === 0)
    return <div className="rounded-md bg-surface-1 shadow-raised">{empty}</div>;
  return (
    <div className="flex flex-col gap-3">
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead numeric className="w-16">
              Row
            </TableHead>
            {columns.map((c) => (
              <TableHead key={c.label} numeric={c.numeric}>
                {c.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.slice(0, SHOW_MAX).map((r) => (
            <TableRow key={r.row}>
              <TableCell label="Row" numeric className="text-muted">
                {r.row}
              </TableCell>
              {cells(r)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length > SHOW_MAX && (
        <p className="text-sm text-muted">
          Showing the first {SHOW_MAX} of {rows.length} rows.
        </p>
      )}
    </div>
  );
}

export function PreviewTabs({ preview }: { preview: ImportPreview }) {
  return (
    <Tabs defaultValue="new">
      <TabsList className="gap-4 overflow-x-auto sm:gap-6">
        <TabsTrigger
          className="shrink-0 whitespace-nowrap"
          value="new"
          count={preview.new.length}
        >
          New
        </TabsTrigger>
        <TabsTrigger
          className="shrink-0 whitespace-nowrap"
          value="suppressed"
          count={preview.suppressed.length}
        >
          Suppressed
        </TabsTrigger>
        <TabsTrigger
          className="shrink-0 whitespace-nowrap"
          value="invalid"
          count={preview.invalid.length}
        >
          Invalid
        </TabsTrigger>
      </TabsList>

      <TabsContent value="new">
        <Rows
          rows={preview.new}
          columns={[
            { label: "Email" },
            { label: "Name" },
            { label: "Company" },
          ]}
          cells={(r) => (
            <>
              <TableCell primary mono>
                <span className="flex flex-wrap items-center gap-2">
                  {r.email}
                  {r.recent && (
                    <Badge tone="warning" title={`Last emailed ${formatDateIST(r.recent.at)}`}>
                      {recentLabel(r.recent.daysAgo, r.recent.by, r.recent.kind)}
                    </Badge>
                  )}
                </span>
              </TableCell>
              <TableCell label="Name">{name(r)}</TableCell>
              <TableCell label="Company">{r.company ?? "—"}</TableCell>
            </>
          )}
          empty={
            <EmptyState
              icon={<UserRoundCheck {...ICON} />}
              title="No new contacts"
              description="Every row was suppressed or invalid. Check the other tabs."
            />
          }
        />
      </TabsContent>

      <TabsContent value="suppressed">
        <Rows
          rows={preview.suppressed}
          columns={[{ label: "Email" }, { label: "Reason" }]}
          cells={(r) => (
            <>
              <TableCell primary mono>
                {r.email}
              </TableCell>
              <TableCell label="Reason">
                <Badge tone="warning">{SUPPRESSED_LABEL[r.reason]}</Badge>
              </TableCell>
            </>
          )}
          empty={
            <EmptyState
              icon={<Ban {...ICON} />}
              title="Nothing suppressed"
              description="None of these addresses or their domains are on the do-not-email list."
            />
          }
        />
      </TabsContent>

      <TabsContent value="invalid">
        <Rows
          rows={preview.invalid}
          columns={[{ label: "Email" }, { label: "Reason" }]}
          cells={(r) => (
            <>
              <TableCell primary mono>
                {r.email || "—"}
              </TableCell>
              <TableCell label="Reason">
                <Badge
                  tone={
                    r.reason === "invalid" || r.reason === "no_mx"
                      ? "danger"
                      : "neutral"
                  }
                >
                  {INVALID_LABEL[r.reason]}
                </Badge>
              </TableCell>
            </>
          )}
          empty={
            <EmptyState
              icon={<CircleAlert {...ICON} />}
              title="No invalid rows"
              description="Every row has a usable email address."
            />
          }
        />
      </TabsContent>
    </Tabs>
  );
}
