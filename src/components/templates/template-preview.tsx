"use client";

import * as React from "react";
import { Paperclip, TriangleAlert } from "lucide-react";
import { Callout } from "@/components/ui/callout";
import { EmailPreview } from "@/components/ui/email-preview";
import { ICON } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { renderTemplate } from "@/lib/template/render";
import { templateVars, type TemplateVarSource } from "@/lib/template/vars";
import { formatSize } from "@/lib/attachments/limits";
import { cn } from "@/lib/utils";

export type PreviewContact = TemplateVarSource & { id: string };

export interface TemplatePreviewProps {
  subject: string;
  text: string;
  html: string | null;
  contacts: PreviewContact[];
  sender: { name: string; email: string };
  /** The sending mailbox's enabled Gmail signature; never template-rendered. */
  signature?: { text: string; html: string } | null;
  /** Shown when there are no contacts to preview with. */
  emptyHint?: string;
  /** Task 14: files every email from this template carries (name and size). */
  attachments?: { filename: string; size_bytes: number }[];
  /** A heading over the preview for the contact shown, e.g. "What Clara will see". */
  heading?: (contact: PreviewContact | undefined) => string;
}

function contactLabel(c: PreviewContact) {
  const name = [c.first_name, c.last_name].filter(Boolean).join(" ");
  return name ? `${name}${c.company ? `, ${c.company}` : ""}` : c.email;
}

/**
 * Live preview over real contacts, rendered exactly as the tick renders: same vars, same seed
 * scheme, HTML values escaped. Lists the placeholders this contact has no value for.
 */
export function TemplatePreview({
  subject,
  text,
  html,
  contacts,
  sender,
  signature,
  emptyHint,
  attachments = [],
  heading,
}: TemplatePreviewProps) {
  const [contactId, setContactId] = React.useState(contacts[0]?.id ?? "");
  const [view, setView] = React.useState<"text" | "html">("text");
  const contact = contacts.find((c) => c.id === contactId) ?? contacts[0];
  const hasHtml = html !== null && html.trim() !== "";
  // A signature with markup makes buildMime send an HTML part even for a plain-text template.
  const sendsHtml = hasHtml || !!(signature?.text.trim() && signature.html.trim());
  const shown = sendsHtml ? view : "text";

  const r = React.useMemo(() => {
    const vars = contact ? templateVars(contact) : {};
    const opts = { seed: contact?.id ?? "preview" };
    const parts = {
      subject: renderTemplate(subject, vars, opts),
      text: renderTemplate(text, vars, opts),
      html: hasHtml ? renderTemplate(html ?? "", vars, { ...opts, escape: "html" }) : null,
    };
    const missing = [
      ...new Set([...parts.subject.missing, ...parts.text.missing, ...(parts.html?.missing ?? [])]),
    ].sort();
    return { ...parts, missing };
  }, [contact, subject, text, html, hasHtml]);

  return (
    <section aria-label="Preview" className="flex min-w-0 flex-col gap-4">
      {heading && <h2 className="text-base font-medium text-text">{heading(contact)}</h2>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {contacts.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-2 sm:w-72">
            <label htmlFor="preview-contact" className="text-sm font-medium text-text">
              Preview for
            </label>
            <Select
              id="preview-contact"
              value={contact?.id}
              onValueChange={setContactId}
              options={contacts.map((c) => ({ value: c.id, label: contactLabel(c) }))}
            />
          </div>
        ) : heading ? (
          <span />
        ) : (
          <h2 className="text-base font-medium text-text">Preview</h2>
        )}
        <Tabs value={shown} onValueChange={(v) => setView(v as "text" | "html")}>
          <TabsList aria-label="Format">
            <TabsTrigger value="text">Plain text</TabsTrigger>
            <TabsTrigger value="html" disabled={!sendsHtml}>
              HTML
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {contacts.length === 0 && (
        <Callout tone="info" title="No contacts to preview with">
          {emptyHint ?? "Import contacts to see this template with real names. Until then, placeholders without a fallback show as blanks."}
        </Callout>
      )}
      {contact && r.missing.length > 0 && (
        <p className="flex items-start gap-2 text-sm text-warning">
          <TriangleAlert {...ICON} className="mt-0.5 shrink-0" />
          <span>
            No value for <span className="font-mono">{r.missing.map((m) => `{{${m}}}`).join(", ")}</span> for this
            contact. Add a fallback, for example <span className="font-mono">{`{{${r.missing[0]}|there}}`}</span>.
          </span>
        </p>
      )}
      <EmailPreview
        from={sender.name ? `${sender.name} <${sender.email}>` : sender.email}
        to={contact?.email ?? "No contact selected"}
        subject={r.subject.output.trim()}
        text={r.text.output}
        html={r.html?.output ?? null}
        view={shown}
        signature={signature}
      />
      {attachments.length > 0 && <AttachmentList files={attachments} />}
    </section>
  );
}

/** Task 14: the files attached to every email, as the recipient sees them (name and size). */
export function AttachmentList({ files, className }: { files: { filename: string; size_bytes: number }[]; className?: string }) {
  return (
    <ul aria-label="Attachments" className={cn("flex flex-wrap gap-2", className)}>
      {files.map((f) => (
        <li
          key={f.filename}
          className="flex min-w-0 items-center gap-2 rounded-md bg-surface-2 px-3 py-1.5 text-sm text-text"
        >
          <Paperclip {...ICON} className="shrink-0 text-muted" aria-hidden />
          <span className="min-w-0 truncate">{f.filename}</span>
          <span className="tabular shrink-0 text-xs text-muted">{formatSize(f.size_bytes)}</span>
        </li>
      ))}
    </ul>
  );
}
