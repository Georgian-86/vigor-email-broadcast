import Link from "next/link";
import { Upload, Users } from "lucide-react";
import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/shell/page-header";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { CONTACTS_PAGE_SIZE, CONTACT_STATUSES, listContacts } from "@/lib/contacts/queries";
import type { ContactStatus } from "@/lib/db/types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Contacts" };

const STATUS: Record<ContactStatus, { label: string; tone: BadgeTone }> = {
  new: { label: "New", tone: "neutral" },
  contacted: { label: "Contacted", tone: "info" },
  replied: { label: "Replied", tone: "success" },
  bounced: { label: "Bounced", tone: "danger" },
  unsubscribed: { label: "Unsubscribed", tone: "warning" },
};

function href(p: { q?: string; status?: string; page?: number }) {
  const s = new URLSearchParams();
  if (p.q) s.set("q", p.q);
  if (p.status) s.set("status", p.status);
  if (p.page && p.page > 1) s.set("page", String(p.page));
  const qs = s.toString();
  return qs ? `/contacts?${qs}` : "/contacts";
}

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = CONTACT_STATUSES.includes(sp.status as ContactStatus) ? (sp.status as ContactStatus) : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { rows, total, counts } = await listContacts(user.id, { q, status, page });
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const pages = Math.max(1, Math.ceil(total / CONTACTS_PAGE_SIZE));

  const importButton = (
    <Button asChild variant="primary">
      <Link href="/contacts/import">
        <Upload {...ICON} />
        Import contacts
      </Link>
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Contacts"
        description="Everyone the team has imported, shared across reps so nobody is emailed twice. Replies, bounces and unsubscribes update here automatically."
        actions={all > 0 ? importButton : undefined}
      />
      {all > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
            {[{ key: undefined, label: "All", n: all }, ...CONTACT_STATUSES.map((s) => ({ key: s, label: STATUS[s].label, n: counts[s] }))].map(
              (f) => (
                <Link
                  key={f.label}
                  href={href({ q, status: f.key })}
                  aria-current={status === f.key ? "page" : undefined}
                  className={cn(
                    "focus-ring rounded-sm px-3 py-1 text-sm",
                    status === f.key ? "bg-surface-2 text-text" : "text-muted hover:text-text",
                  )}
                >
                  {f.label} <span className="text-faint">{f.n}</span>
                </Link>
              ),
            )}
          </nav>
          <form action="/contacts" method="get" role="search" className="flex gap-2">
            {status && <input type="hidden" name="status" value={status} />}
            <Input name="q" defaultValue={q} placeholder="Search email, name or company" aria-label="Search contacts" className="w-64" />
            <Button type="submit">Search</Button>
          </form>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead className="max-md:hidden">Name</TableHead>
            <TableHead className="max-sm:hidden">Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="max-lg:hidden">Last contacted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty columns={5}>
              {all === 0 ? (
                <EmptyState
                  icon={<Users {...ICON} />}
                  title="No contacts yet"
                  description="Import a CSV or XLSX of prospects. Invalid, duplicate and suppressed addresses are flagged before anything is saved."
                  action={importButton}
                />
              ) : (
                <EmptyState
                  icon={<Users {...ICON} />}
                  title="No contacts match"
                  description="Try a different search or status."
                  action={
                    <Button asChild>
                      <Link href="/contacts">Clear filters</Link>
                    </Button>
                  }
                />
              )}
            </TableEmpty>
          ) : (
            rows.map((c) => (
              <TableRow key={c.id}>
                <TableCell mono className="max-w-72 truncate">
                  {c.email}
                </TableCell>
                <TableCell className="max-w-48 truncate max-md:hidden">
                  {[c.first_name, c.last_name].filter(Boolean).join(" ") || <span className="text-faint">—</span>}
                </TableCell>
                <TableCell className="max-w-48 truncate text-muted max-sm:hidden">
                  {c.company ?? <span className="text-faint">—</span>}
                </TableCell>
                <TableCell>
                  <Badge tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Badge>
                </TableCell>
                <TableCell className="text-muted max-lg:hidden">
                  {c.last_contacted_at ? (
                    <>
                      <span className="font-mono">{formatInTimeZone(c.last_contacted_at, "UTC", "d MMM yyyy")}</span>
                      {c.last_contacted_by && <span className="text-faint"> · {c.last_contacted_by}</span>}
                    </>
                  ) : (
                    <span className="text-faint">Never</span>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm text-muted">
          <span>
            Page {Math.min(page, pages)} of {pages} · {total} contacts
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild size="sm">
                <Link href={href({ q, status, page: page - 1 })}>Previous</Link>
              </Button>
            )}
            {page < pages && (
              <Button asChild size="sm">
                <Link href={href({ q, status, page: page + 1 })}>Next</Link>
              </Button>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
