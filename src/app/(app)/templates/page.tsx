import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireUser } from "@/lib/auth/require";
import { isFollowupTemplateSubject } from "@/lib/template/followup";
import { listTemplates } from "@/lib/template/queries";
import { formatDateIST } from "@/lib/time/ist";

export const metadata = { title: "Templates" };

export default async function TemplatesPage() {
  const user = await requireUser();
  const templates = await listTemplates(user.id);
  const newButton = (
    <Button asChild variant="primary">
      <Link href="/templates/new">
        <Plus {...ICON} />
        Write a new email
      </Link>
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Templates"
        description="The emails you send. Write one once and use it in any campaign."
        actions={templates.length > 0 ? newButton : undefined}
      />
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Used in</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {templates.length === 0 ? (
            <TableEmpty columns={4}>
              <EmptyState
                icon={<FileText {...ICON} />}
                title="No emails yet"
                description="Write it once with blanks like {{first_name}}. Vigor fills them in for each person."
                action={newButton}
              />
            </TableEmpty>
          ) : (
            templates.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="max-w-64">
                  <div className="flex min-w-0 items-center gap-2">
                    <Link
                      href={`/templates/${t.id}`}
                      className="focus-ring block truncate rounded-sm font-medium text-text hover:text-accent-text max-md:flex max-md:min-h-11 max-md:items-center max-md:whitespace-normal"
                    >
                      {t.name}
                    </Link>
                    {/* Task 21: written in the follow-ups editor; its subject is a stand-in. */}
                    {isFollowupTemplateSubject(t.subject) && (
                      <Badge tone="info" title="Written as a follow-up. Its subject is not sent; follow-ups reply as Re: the first email.">
                        Follow-up
                      </Badge>
                    )}
                    {/* A quiet tag, only when there is formatting (HTML) to know about. */}
                    {t.has_html && <Badge>Has formatting</Badge>}
                  </div>
                </TableCell>
                <TableCell label="Subject" className="max-w-96 truncate text-muted">
                  {t.subject}
                </TableCell>
                <TableCell label="Used in" className="text-sm whitespace-nowrap text-muted">
                  {t.campaigns === 0 ? (
                    <span className="text-faint">Not used yet</span>
                  ) : (
                    `${t.campaigns} ${t.campaigns === 1 ? "campaign" : "campaigns"}`
                  )}
                </TableCell>
                <TableCell label="Created" hideOnMobile mono className="text-muted">
                  {formatDateIST(t.created_at)}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </>
  );
}
