import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/require";
import { listTemplateAttachments } from "@/lib/attachments/upload";
import { getTemplate, previewContacts, senderFor } from "@/lib/template/queries";
import { TemplateForm } from "./template-form";

export const metadata = { title: "Template" };

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/**
 * "Write a new email" in the campaign wizard links here with ?return=wizard (and the draft's id):
 * saving goes back to the wizard's email step. Only paths built here are used, never the raw value.
 */
function wizardReturn(q: { return?: string; campaign?: string }): string | undefined {
  if (q.return !== "wizard") return undefined;
  return q.campaign && UUID.test(q.campaign) ? `/campaigns/new?id=${q.campaign}&step=email` : "/campaigns/new";
}

export default async function TemplatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ return?: string; campaign?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const returnTo = wizardReturn(await searchParams);
  const isNew = id === "new";
  const [template, contacts, sender, attachments] = await Promise.all([
    isNew ? null : getTemplate(user.id, id),
    previewContacts(user.id, 3),
    senderFor(user.id),
    isNew ? [] : listTemplateAttachments(user.id, id),
  ]);
  if (!isNew && !template) notFound();

  return (
    <>
      <PageHeader
        title={template ? template.name : "New template"}
        description="Write the plain-text version first; it is what most prospects read. Placeholders like {{first_name|there}} fill in from each contact, and the preview uses three of your team's contacts."
      />
      <TemplateForm
        template={
          template && {
            id: template.id,
            name: template.name,
            subject: template.subject,
            body_text: template.body_text,
            body_html: template.body_html,
          }
        }
        liveCampaigns={template?.live_campaigns ?? 0}
        contacts={contacts}
        sender={sender}
        attachments={attachments}
        returnTo={isNew ? returnTo : undefined}
      />
    </>
  );
}
