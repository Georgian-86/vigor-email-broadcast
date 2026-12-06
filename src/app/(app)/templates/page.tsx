import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { listTemplates } from "@/lib/template/queries";
import { formatInTimeZone } from "date-fns-tz";

export const metadata = { title: "Templates" };

export default async function TemplatesPage() {
  const user = await requireUser();
  const templates = await listTemplates(user.id);
  const newButton = (
    <Button asChild variant="primary">
      <Link href="/templates/new">
        <Plus {...ICON} />
        New template
      </Link>
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Templates"
        description="The emails your campaigns send. Each has a plain-text version and an optional HTML version."
        actions={templates.length > 0 ? newButton : undefined}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="max-md:hidden">Subject</TableHead>
            <TableHead className="max-sm:hidden">Format</TableHead>
            <TableHead numeric className="max-sm:hidden">Campaigns</TableHead>
            <TableHead className="max-md:hidden">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.length === 0 ? (
            <TableEmpty columns={5}>
              <EmptyState
                icon={<FileText {...ICON} />}
                title="No templates yet"
                description="Write the email once, with placeholders like {{first_name}}, and every campaign can reuse it."
                action={newButton}
              />
            </TableEmpty>
          ) : (
            templates.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="max-w-64">
                  <Link
                    href={`/templates/${t.id}`}
                    className="focus-ring block truncate rounded-sm font-medium text-text hover:text-accent-text"
                  >
                    {t.name}
                  </Link>
                </TableCell>
                <TableCell className="max-w-96 truncate text-muted max-md:hidden">{t.subject}</TableCell>
                <TableCell className="max-sm:hidden">
                  <Badge>{t.has_html ? "Text and HTML" : "Plain text"}</Badge>
                </TableCell>
                <TableCell numeric className="max-sm:hidden">
                  {t.campaigns}
                </TableCell>
                <TableCell mono className="text-muted max-md:hidden">
                  {formatInTimeZone(t.created_at, "UTC", "d MMM yyyy")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  );
}
