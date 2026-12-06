"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Send, X } from "lucide-react";
import { LintPanel } from "@/components/templates/lint-panel";
import { TemplatePreview, type PreviewContact } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { TemplateEditor } from "@/components/ui/template-editor";
import { useToast } from "@/components/ui/toast";
import { lintTemplate } from "@/lib/template/lint";
import { TEMPLATE_LIMITS, utf8Bytes, validateTemplate, type TemplateField, type TemplateFieldErrors } from "@/lib/template/validate";
import { saveTemplateAction } from "../actions";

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
  contacts,
  sender,
  postalAddress,
}: {
  template: Draft | null;
  contacts: PreviewContact[];
  sender: { name: string; email: string };
  postalAddress: string | null;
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

  const bodyHtml = withHtml ? html : null;
  const v = validateTemplate({ name, subject, body_text: text, body_html: bodyHtml });
  const clientErrors: TemplateFieldErrors = v.ok ? {} : v.errors;
  const errorFor = (f: TemplateField) =>
    (touched[f] || submitted ? clientErrors[f] : undefined) ?? serverErrors[f];
  // Policy errors block saving, so they show as soon as they appear, not only after blur.
  const blocking = withHtml && clientErrors.body_html && html.trim() ? [clientErrors.body_html] : [];
  const issues = lintTemplate(subject, withHtml ? `${text}\n${html}` : text);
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

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setServerErrors({});
    setError(null);
    if (!v.ok) return;
    setBusy(true);
    try {
      const res = await saveTemplateAction({ id: template?.id, ...v.value });
      if (!res.ok) {
        if (res.errors) setServerErrors(res.errors);
        setError(res.error ?? "Some fields need attention. Fix them and save again.");
        return;
      }
      toast({ title: "Template saved", tone: "success" });
      if (!template) router.replace(`/templates/${res.id}`);
      else router.refresh();
    } catch {
      setError("We could not save the template. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 xl:grid-cols-2">
      <form onSubmit={save} noValidate className="flex min-w-0 flex-col gap-6" aria-label="Template">
        {error && (
          <Callout tone="danger" title="Not saved">
            {error}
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
          <Input value={name} onChange={(e) => setName(e.target.value)} onBlur={blur("name")} maxLength={200} />
        </Field>
        <Field
          label="Subject"
          hint={`${subject.trim().length} of ${TEMPLATE_LIMITS.subject} characters. Placeholders and {spintax|variants} work here too.`}
          error={errorFor("subject")}
        >
          <Input className="font-mono" value={subject} onChange={(e) => setSubject(e.target.value)} onBlur={blur("subject")} />
        </Field>
        <Field
          label="Plain-text version"
          hint={`${kb(utf8Bytes(text))} of 20 KB. Sent with every email; most prospects read this one.`}
          error={errorFor("body_text")}
        >
          <TemplateEditor value={text} onValueChange={setText} onBlur={blur("body_text")} rows={10} />
        </Field>

        {withHtml ? (
          <div className="flex flex-col gap-2">
            <Field
              label="HTML version"
              optional
              hint={`${kb(utf8Bytes(html))} of 20 KB. Links must start with https://, http:// or mailto:. Images, scripts, forms and remote styles are refused because they track opens.`}
              error={errorFor("body_html")}
            >
              <TemplateEditor value={html} onValueChange={setHtml} onBlur={blur("body_html")} rows={8} />
            </Field>
            <div>
              <Button variant="ghost" size="sm" icon={<X {...ICON} />} onClick={() => setWithHtml(false)}>
                Remove HTML version
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button variant="ghost" icon={<Plus {...ICON} />} onClick={() => setWithHtml(true)}>
              Add an HTML version
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="primary" loading={busy}>
            Save template
          </Button>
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
          postalAddress={postalAddress}
        />
      </div>
    </div>
  );
}
