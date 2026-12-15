import Link from "next/link";
import { ShieldBan } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdminPage } from "@/lib/auth/require";
import { PAGE_SIZE, listSuppressions } from "@/lib/admin/queries";
import type { SuppressionReason } from "@/lib/db/types";
import { formatDateIST } from "@/lib/time/ist";
import { AddSuppressionDialog, RemoveSuppressionButton, UploadSuppressionsDialog } from "./suppression-tools";

export const metadata = { title: "Suppressions" };

const REASON: Record<SuppressionReason, string> = {
  unsubscribe: "Unsubscribed",
  bounce: "Bounced",
  complaint: "Complaint",
  manual: "Manual",
  client: "Existing client",
  competitor: "Competitor",
};

export default async function SuppressionsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 200);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total } = await listSuppressions(page, q);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => `/admin/suppressions?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <>
      <PageHeader
        title="Suppressions"
        description="Addresses and domains that are never emailed. A domain also covers its subdomains. Unsubscribes land here automatically."
        actions={
          <>
            <AddSuppressionDialog />
            <UploadSuppressionsDialog />
          </>
        }
      />
      <form role="search" method="get" className="flex max-w-md gap-2">
        <Input name="q" defaultValue={q} placeholder="Search by email or domain" aria-label="Search suppressions" />
        <Button type="submit">Search</Button>
      </form>
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Value</TableHead>
            <TableHead className="max-sm:hidden">Type</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead className="max-md:hidden">Added</TableHead>
            <TableHead className="w-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={5}>
              <EmptyState
                icon={<ShieldBan {...ICON} />}
                title={q ? "No matches" : "Nothing suppressed yet"}
                description={
                  q
                    ? "Try a shorter search."
                    : "Add clients, competitors and bounced addresses here, or upload a CSV. Unsubscribes are added for you."
                }
              />
            </TableEmpty>
          ) : (
            rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell mono className="max-w-72 truncate">
                  {r.value}
                </TableCell>
                <TableCell label="Type" className="text-muted max-sm:hidden">
                  {r.kind === "domain" ? "Domain" : "Email"}
                </TableCell>
                <TableCell label="Reason">
                  <Badge tone={r.reason === "unsubscribe" || r.reason === "complaint" ? "warning" : "neutral"}>
                    {REASON[r.reason]}
                  </Badge>
                </TableCell>
                <TableCell label="Added" mono className="text-xs whitespace-nowrap text-muted max-md:hidden">
                  {formatDateIST(r.created_at)}
                </TableCell>
                <TableCell actions className="text-right">
                  <RemoveSuppressionButton id={r.id} value={r.value} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm text-muted">
          <span className="tabular font-mono">
            Page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild size="sm">
                <Link href={href(page - 1)}>Previous</Link>
              </Button>
            )}
            {page < pages && (
              <Button asChild size="sm">
                <Link href={href(page + 1)}>Next</Link>
              </Button>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
