import Link from "next/link";
import { redirect } from "next/navigation";
import { Upload, Users } from "lucide-react";
import { SampleSheetLink } from "@/components/contacts/sample-sheet-link";
import { formatAgoIST, formatDateIST } from "@/lib/time/ist";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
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
  const addButton = (
    <Button asChild variant="primary">
      <Link href="/contacts/import">
        <Upload {...ICON} />
        Add contacts
      </Link>
    </Button>
  );
  const now = new Date();
  const empty = total === 0 && !q;

  return (
    <>
      <PageHeader
        title="Contacts"
        description="Everyone your team can email. Vigor makes sure two people never email the same person."
        actions={empty ? undefined : addButton}
      />
      {!empty && (
        // A plain GET form: Enter in the box searches; the button stays for mouse and touch.
        <form role="search" method="get" className="flex max-w-md gap-2">
          <Input name="q" defaultValue={q} placeholder="Search by email, name or company" aria-label="Search contacts" />
          <Button type="submit">Search</Button>
        </form>
      )}
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Last emailed</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={4}>
              <EmptyState
                icon={<Users {...ICON} />}
                title={q ? "No matches" : "No contacts yet"}
                description={
                  q
                    ? "Try a shorter search, or part of an email address or company."
                    : "Upload a spreadsheet with an email column. Names and company are optional but make emails feel personal."
                }
                action={
                  q ? undefined : (
                    <div className="flex flex-col items-center gap-2">
                      {addButton}
                      <SampleSheetLink />
                    </div>
                  )
                }
              />
            </TableEmpty>
          ) : (
            rows.map((r) => {
              const name = [r.first_name, r.last_name].filter(Boolean).join(" ");
              return (
                <TableRow key={r.id}>
                  <TableCell primary className="max-w-64">
                    <span className={name ? "block truncate text-text" : "block truncate text-faint"}>
                      {name || "No name"}
                    </span>
                    {/* "Added" is not a column any more (simple UI Task 6): it shares the company's quiet line. */}
                    <span className="block truncate text-xs text-muted">
                      {r.company && <>{r.company} · </>}
                      <span className="text-faint" title={formatDateIST(r.created_at)}>
                        Added {formatAgoIST(r.created_at, now)}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell label="Email" mono className="max-w-72 truncate">
                    {r.email}
                  </TableCell>
                  <TableCell label="Last emailed" className="text-sm whitespace-nowrap">
                    {r.last_contacted_at ? (
                      <span title={formatDateIST(r.last_contacted_at)}>
                        {capitalize(formatAgoIST(r.last_contacted_at, now))}
                        {r.last_contacted_by_name && <span className="text-muted"> by {r.last_contacted_by_name}</span>}
                      </span>
                    ) : (
                      <span className="text-faint">Never</span>
                    )}
                  </TableCell>
                  {/* Only worth a word when something has happened: "Not emailed yet" is the quiet default. */}
                  <TableCell label="Status" hideOnMobile={r.status === "new"}>
                    {r.status !== "new" && <StatusBadge kind="contact" status={r.status} />}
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

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

