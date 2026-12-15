"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Plus, Send, X } from "lucide-react";
import { AttachmentsSection } from "@/components/templates/attachments-section";
import { LintPanel } from "@/components/templates/lint-panel";
import { TemplatePreview, type PreviewContact } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { TemplateEditor } from "@/components/ui/template-editor";
import type { TemplateAttachment } from "@/lib/attachments/upload";
import { useToast } from "@/components/ui/toast";
import { htmlPolicyViolations } from "@/lib/template/html-policy";
import { lintTemplate } from "@/lib/template/lint";
import { TEMPLATE_LIMITS, utf8Bytes, validateTemplate, type TemplateField, type TemplateFieldErrors } from "@/lib/template/validate";
import { duplicateTemplateAction, saveTemplateAction } from "../actions";

type Draft = { id: string; name: string; subject: string; body_text: string; body_html: string | null };

const kb = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

/** Rough plain-text version of uploaded HTML, as a starting point the rep then edits. */
function htmlToText(html: string): string {
  const marked = html
    .replace(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "$2 ($1)")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr|table)>/gi, "$&\n\n");
  // DOMParser documents are inert: no scripts run and nothing is fetched.
  const doc = new DOMParser().parseFromString(marked, "text/html");
  return (doc.body.textContent ?? "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function TemplateForm({
  template,
  liveCampaigns,
  contacts,
  sender,
  attachments = [],
  returnTo,
}: {
  template: Draft | null;
  /** R28: live campaigns using this template. Above zero, the template is read-only. */
  liveCampaigns: number;
  contacts: PreviewContact[];
  sender: { name: string; email: string; signature: { text: string; html: string } | null };
  /** Task 14: the saved template's files (attachments belong to the template). */
  attachments?: TemplateAttachment[];
  /** A new email written from the campaign wizard goes back there once saved. */
  returnTo?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = React.useState(template?.name ?? "");
  const [subject, setSubject] = React.useState(template?.subject ?? "");
  const [text, setText] = React.useState(template?.body_text ?? "");
  const [html, setHtml] = React.useState(template?.body_html ?? "");
  const [withHtml, setWithHtml] = React.useState(template?.body_html != null);
  const [touched, setTouched] = React.useState<Partial<Record<TemplateField, boolean>>>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [serverErrors, setServerErrors] = React.useState<TemplateFieldErrors>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [drop, setDrop] = React.useState<DropzoneState>({ status: "idle" });
  const [duplicating, setDuplicating] = React.useState(false);
  const locked = liveCampaigns > 0;

  const bodyHtml = withHtml ? html : null;
  const v = validateTemplate({ name, subject, body_text: text, body_html: bodyHtml });
  const clientErrors: TemplateFieldErrors = v.ok ? {} : v.errors;
  const errorFor = (f: TemplateField) =>
    (touched[f] || submitted ? clientErrors[f] : undefined) ?? serverErrors[f];
  // Policy errors block saving, so they show as soon as they appear (one line each), not only after blur.
  const blocking =
    withHtml && html.trim()
      ? utf8Bytes(html) > TEMPLATE_LIMITS.bodyBytes
        ? [clientErrors.body_html ?? ""]
        : htmlPolicyViolations(html).map((x) => x.message)
      : [];
  const issues = lintTemplate(subject, withHtml ? `${text}\n${html}` : text, { signature: sender.signature?.text });
  const blur = (f: TemplateField) => () => setTouched((t) => ({ ...t, [f]: true }));

  async function onFile(file: File) {
    setDrop({ status: "uploading", fileName: file.name, progress: 50 });
    try {
      let body = (await file.text()).replace(/\r\n?/g, "\n");
      const subjectLine = /^subject:[ \t]*(.+)\n+/i.exec(body);
      if (subjectLine) body = body.slice(subjectLine[0].length);
      if (utf8Bytes(body) > TEMPLATE_LIMITS.bodyBytes) {
        setDrop({
          status: "error",
          message: `${file.name} has ${kb(utf8Bytes(body))} of content. Templates are capped at 20 KB; trim it and upload again.`,
        });
        return;
      }
      const isHtml = /\.html?$/i.test(file.name);
      if (subjectLine) setSubject(subjectLine[1].trim());
      if (isHtml) {
        setHtml(body);
        setWithHtml(true);
        if (!text.trim()) setText(htmlToText(body));
      } else {
        setText(body);
      }
      if (!name.trim()) setName(file.name.replace(/\.[^.]+$/, ""));
      setDrop({
        status: "done",
        fileName: file.name,
        detail: isHtml
          ? "Loaded into the HTML version. Check the plain-text version below."
          : "Loaded into the plain-text version.",
      });
    } catch {
      setDrop({ status: "error", message: "We could not read that file. Save it as .txt, .md or .html and try again." });
    }
  }

  async function duplicate() {
    if (!template) return;
    setDuplicating(true);
    setError(null);
    try {
      const res = await duplicateTemplateAction(template.id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast({ title: "Copy created", description: "Edit the copy, then pick it in your next campaign.", tone: "success" });
      router.push(`/templates/${res.id}`);
    } catch {
      setError("We could not duplicate the template. Try again in a moment.");
    } finally {
      setDuplicating(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setServerErrors({});
    setError(null);
    if (!v.ok || locked) return;
    setBusy(true);
    try {
      const res = await saveTemplateAction({ id: template?.id, ...v.value });
      if (!res.ok) {
        if (res.errors) setServerErrors(res.errors);
        setError(res.error ?? "Some fields need attention. Fix them and save again.");
        return;
      }
      toast({ title: "Template saved", tone: "success" });
      if (!template && returnTo) router.push(returnTo);
      else if (!template) router.replace(`/templates/${res.id}`);
      else router.refresh();
    } catch {
      setError("We could not save the template. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
      <form onSubmit={save} noValidate className="flex min-w-0 flex-col gap-6" aria-label="Template">
        {error && (
          <Callout tone="danger" title="Not saved">
            {error}
          </Callout>
        )}
        {locked && (
          <Callout
            tone="warning"
            title={`Used by ${liveCampaigns} live ${liveCampaigns === 1 ? "campaign" : "campaigns"}. Duplicate it to make changes.`}
          >
            Emails that are already queued are sent exactly as written here, so this template stays read-only
            until those campaigns finish or are cancelled.
          </Callout>
        )}
        {!template && (
          <Dropzone
            state={drop}
            onFile={onFile}
            accept=".txt,.md,.html,.htm"
            acceptLabel="Optional: start from a TXT, Markdown or HTML file"
            maxBytes={TEMPLATE_LIMITS.uploadBytes}
            tooLargeHint="Templates are capped at 20 KB once saved."
          />
        )}
        <Field label="Name" hint="Only you see this, in lists and the campaign wizard." error={errorFor("name")}>
          <Input value={name} onChange={(e) => setName(e.target.value)} onBlur={blur("name")} maxLength={200} readOnly={locked} />
        </Field>
        <Field
          label="Subject"
          hint={`${subject.trim().length} of ${TEMPLATE_LIMITS.subject} characters. Placeholders and {spintax|variants} work here too.`}
          error={errorFor("subject")}
        >
          <Input
            className="font-mono"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            onBlur={blur("subject")}
            readOnly={locked}
          />
        </Field>
        <Field
          label="Plain-text version"
          hint={`${kb(utf8Bytes(text))} of 20 KB. Sent with every email; most prospects read this one.`}
          error={errorFor("body_text")}
        >
          <TemplateEditor value={text} onValueChange={setText} onBlur={blur("body_text")} rows={10} readOnly={locked} />
        </Field>

        {withHtml ? (
          <div className="flex flex-col gap-2">
            <Field
              label="HTML version"
              optional
              hint={`${kb(utf8Bytes(html))} of 20 KB. Simple formatting only: p, br, b, strong, i, em, u, lists, headings, blockquote, div, span, tables and links. No images, styles or classes, because they can track opens. Links need https://, http:// or mailto:. Plain text alone usually lands better.`}
              error={errorFor("body_html")}
            >
              <TemplateEditor value={html} onValueChange={setHtml} onBlur={blur("body_html")} rows={8} readOnly={locked} />
            </Field>
            <div hidden={locked}>
              <Button variant="ghost" size="sm" icon={<X {...ICON} />} onClick={() => setWithHtml(false)}>
                Remove HTML version
              </Button>
            </div>
          </div>
        ) : locked ? null : (
          <div className="flex flex-col gap-1">
            <Button variant="ghost" icon={<Plus {...ICON} />} onClick={() => setWithHtml(true)}>
              Add an HTML version
            </Button>
            <p className="text-xs text-faint">Optional. Plain text alone is usually best for cold email.</p>
          </div>
        )}

        <AttachmentsSection templateId={template?.id ?? null} initial={attachments} locked={locked} />

        {/* On phones Save stays in reach: the bar sticks to the bottom of the screen (simple UI Task 5). */}
        <div data-sticky-actions className="flex flex-wrap items-center gap-2 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:-mx-4 max-sm:border-t max-sm:border-border max-sm:bg-bg max-sm:px-4 max-sm:pt-4 max-sm:pb-safe">
          {locked ? (
            <Button variant="primary" icon={<Copy {...ICON} />} loading={duplicating} onClick={duplicate}>
              Duplicate
            </Button>
          ) : (
            <Button type="submit" variant="primary" loading={busy}>
              Save template
            </Button>
          )}
          {template && (
            <Button asChild variant="ghost">
              <Link href="/campaigns/new">
                <Send {...ICON} />
                Use in a new campaign
              </Link>
            </Button>
          )}
        </div>
      </form>

      <div className="flex min-w-0 flex-col gap-6 xl:sticky xl:top-8 xl:self-start">
        <section aria-label="Deliverability checks" className="flex flex-col gap-3">
          <h2 className="text-base font-medium text-text">Checks</h2>
          <LintPanel issues={issues} blocking={blocking} />
        </section>
        <TemplatePreview
          subject={subject}
          text={text}
          html={withHtml ? html : null}
          contacts={contacts}
          sender={sender}
          signature={sender.signature}
          attachments={attachments}
        />
      </div>
    </div>
  );
}
