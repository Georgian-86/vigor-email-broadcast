"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilePen, FileText, Plus } from "lucide-react";
import { LintPanel } from "@/components/templates/lint-panel";
import { TemplatePreview, type PreviewContact } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import type { TemplateOption } from "@/lib/campaign/queries";
import { lintTemplate } from "@/lib/template/lint";
import { validateTemplate } from "@/lib/template/validate";
import type { AttachmentRow } from "@/lib/attachments/attachments";
import { saveTemplateStepAction } from "../actions";
import { AttachmentsPanel } from "./attachments-panel";
import { WizardFooter, stepHref } from "./wizard-footer";

export function TemplateStep({
  campaignId,
  templates,
  selectedId,
  contacts,
  sender,
  postalAddress,
  attachments,
}: {
  campaignId: string;
  attachments: AttachmentRow[];
  templates: TemplateOption[];
  selectedId: string | null;
  contacts: PreviewContact[];
  sender: { name: string; email: string };
  postalAddress: string | null;
}) {
  const router = useRouter();
  const [templateId, setTemplateId] = React.useState(selectedId ?? templates[0]?.id ?? "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const tpl = templates.find((t) => t.id === templateId);
  const back = { href: stepHref(campaignId, "contacts"), label: "Contacts" };

  async function next() {
    if (!tpl) return;
    setBusy(true);
    setError(null);
    try {
      const res = await saveTemplateStepAction(campaignId, tpl.id);
      if (!res.ok) setError(res.error);
      else router.push(stepHref(campaignId, "mode"));
    } catch {
      setError("We could not save the template choice. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (templates.length === 0) {
    return (
      <>
        <section aria-label="Template" className="rounded-md bg-surface-1 shadow-raised">
          <EmptyState
            icon={<FileText {...ICON} />}
            title="No templates yet"
            description="Write the email first. This draft keeps your contacts, so you can come back to it from Campaigns."
            action={
              <Button asChild variant="primary">
                <Link href="/templates/new">
                  <Plus {...ICON} />
                  Write a template
                </Link>
              </Button>
            }
          />
        </section>
        <WizardFooter back={back}>{null}</WizardFooter>
      </>
    );
  }

  const v = tpl && validateTemplate({ name: tpl.name, subject: tpl.subject, body_text: tpl.body_text, body_html: tpl.body_html });
  const blocking = v && !v.ok ? Object.values(v.errors) : [];
  const issues = tpl ? lintTemplate(tpl.subject, tpl.body_html ? `${tpl.body_text}\n${tpl.body_html}` : tpl.body_text) : [];

  return (
    <section aria-label="Template" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <div className="grid gap-8 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <Field label="Template" hint="Campaigns send one email per contact.">
            <Select
              value={templateId}
              onValueChange={setTemplateId}
              options={templates.map((t) => ({ value: t.id, label: t.name }))}
            />
          </Field>
          {tpl && (
            <div className="flex flex-col gap-3">
              <h2 className="text-base font-medium text-text">Checks</h2>
              <LintPanel issues={issues} blocking={blocking} />
              <div>
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/templates/${tpl.id}`}>
                    <FilePen {...ICON} />
                    Edit this template
                  </Link>
                </Button>
              </div>
            </div>
          )}
          <AttachmentsPanel campaignId={campaignId} attachments={attachments} />
        </div>
        {tpl && (
          <TemplatePreview
            key={tpl.id}
            subject={tpl.subject}
            text={tpl.body_text}
            html={tpl.body_html}
            contacts={contacts}
            sender={sender}
            postalAddress={postalAddress}
            emptyHint="Add contacts in the first step to preview with their details."
          />
        )}
      </div>
      <WizardFooter back={back}>
        <Button variant="primary" disabled={!tpl || blocking.length > 0} loading={busy} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
