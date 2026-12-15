import Link from "next/link";
import { redirect } from "next/navigation";
import { Upload, Users } from "lucide-react";
import { formatDateIST } from "@/lib/time/ist";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { CONTACTS_PAGE_SIZE, listContacts } from "@/lib/contacts/queries";

export const metadata = { title: "Contacts" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 200);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total } = await listContacts(user.id, page, q);
  const pages = Math.max(1, Math.ceil(total / CONTACTS_PAGE_SIZE));
  const href = (p: number) => `/contacts?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;
  // Review M5: a page past the end goes to the last page instead of reading as "No contacts yet".
  if (page > pages) redirect(href(pages));
  const importButton = (
    <Button asChild variant="primary">
      <Link href="/contacts/import">
        <Upload {...ICON} />
        Import contacts
      </Link>
    </Button>
  );
  const empty = total === 0 && !q;

  return (
    <>
      <PageHeader
        title="Contacts"
        description="Everyone your team has imported. Each address is shared across the team, so nobody emails the same person twice."
        actions={empty ? undefined : importButton}
      />
      {!empty && (
        <form role="search" method="get" className="flex max-w-md gap-2">
          <Input name="q" defaultValue={q} placeholder="Search by email, name or company" aria-label="Search contacts" />
          <Button type="submit">Search</Button>
        </form>
      )}
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead className="max-sm:hidden">Name</TableHead>
            <TableHead className="max-md:hidden">Company</TableHead>
            <TableHead className="max-lg:hidden">Added</TableHead>
            <TableHead>Last contacted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={5}>
              <EmptyState
                icon={<Users {...ICON} />}
                title={q ? "No matches" : "No contacts yet"}
                description={
                  q
                    ? "Try a shorter search, or part of an email address or company."
                    : "Import a CSV or XLSX of prospects. Each address is checked against your team's history and the suppression list."
                }
                action={q ? undefined : importButton}
              />
            </TableEmpty>
          ) : (
            rows.map((r) => {
              const name = [r.first_name, r.last_name].filter(Boolean).join(" ");
              return (
                <TableRow key={r.id}>
                  <TableCell mono className="max-w-72 truncate">
                    {r.email}
                  </TableCell>
                  <TableCell label="Name" className="max-w-48 truncate max-sm:hidden">
                    {name || <span className="text-faint">—</span>}
                  </TableCell>
                  <TableCell label="Company" className="max-w-48 truncate text-muted max-md:hidden">
                    {r.company || <span className="text-faint">—</span>}
                  </TableCell>
                  <TableCell label="Added" hideOnMobile mono className="text-xs whitespace-nowrap text-muted max-lg:hidden">
                    {formatDateIST(r.created_at)}
                  </TableCell>
                  <TableCell label="Last contacted" className="text-sm whitespace-nowrap">
                    {r.last_contacted_at ? (
                      <>
                        <span className="tabular font-mono text-xs">{formatDateIST(r.last_contacted_at)}</span>
                        {r.last_contacted_by_name && <span className="text-muted"> by {r.last_contacted_by_name}</span>}
                      </>
                    ) : (
                      <span className="text-faint">Never</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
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
