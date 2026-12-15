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

export const metadata = { title: "Do-not-email list" };

const REASON: Record<SuppressionReason, string> = {
  unsubscribe: "Unsubscribed",
  bounce: "Bounced",
  complaint: "Complaint",
  manual: "Manual",
  client: "Existing client",
  competitor: "Competitor",
};

export default async function SuppressionsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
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
        title="Do-not-email list"
        description="Vigor never emails anyone here. Unsubscribes are added automatically. Add a whole company by its domain, such as example.com."
        actions={
          <>
            <AddSuppressionDialog />
            <UploadSuppressionsDialog />
          </>
        }
      />
      <form role="search" method="get" className="flex max-w-md gap-2">
        <Input name="q" defaultValue={q} placeholder="Search by email or domain" aria-label="Search the list" />
        <Button type="submit">Search</Button>
      </form>
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Email or domain</TableHead>
            <TableHead>Why</TableHead>
            <TableHead>Added</TableHead>
            <TableHead className="w-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={4}>
              <EmptyState
                icon={<ShieldBan {...ICON} />}
                title={q ? "No matches" : "Nobody's on the list yet"}
                description={
                  q ? "Try a shorter search." : "Unsubscribes land here automatically. Add anyone who should never be emailed."
                }
              />
            </TableEmpty>
          ) : (
            rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="max-w-lg min-w-0 truncate font-mono">{r.value}</span>
                    {r.kind === "domain" && <Badge tone="neutral">Whole domain</Badge>}
                  </span>
                </TableCell>
                <TableCell label="Why">
                  <Badge tone={r.reason === "unsubscribe" || r.reason === "complaint" ? "warning" : "neutral"}>
                    {REASON[r.reason]}
                  </Badge>
                </TableCell>
                <TableCell label="Added" className="text-xs whitespace-nowrap text-muted">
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
