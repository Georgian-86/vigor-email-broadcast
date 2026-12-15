"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Info, Plus, Send, X } from "lucide-react";
import { AttachmentsSection } from "@/components/templates/attachments-section";
import { LintPanel } from "@/components/templates/lint-panel";
import { TemplatePreview, type PreviewContact } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Disclosure } from "@/components/ui/disclosure";
import { Dropzone, type DropzoneState } from "@/components/ui/dropzone";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { TemplateEditor } from "@/components/ui/template-editor";
import { Tooltip } from "@/components/ui/tooltip";
import type { TemplateAttachment } from "@/lib/attachments/upload";
import { useToast } from "@/components/ui/toast";
import { htmlPolicyViolations } from "@/lib/template/html-policy";
import { INSERT_CHIPS, insertPlaceholder, type InsertKey } from "@/lib/template/insert";
import { lintTemplate } from "@/lib/template/lint";
import { TEMPLATE_LIMITS, utf8Bytes, validateTemplate, type TemplateField, type TemplateFieldErrors } from "@/lib/template/validate";
import { duplicateTemplateAction, saveTemplateAction } from "../actions";

type Draft = { id: string; name: string; subject: string; body_text: string; body_html: string | null };

const kb = (bytes: number) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

/** Size counters show only once a body is 75% of the way to the 20 KB cap (simple UI Task 6). */
const LONG_AT = 0.75;
const longNote = (bytes: number) =>
  bytes >= TEMPLATE_LIMITS.bodyBytes * LONG_AT ? `This email is getting long (${kb(bytes)} of 20 KB).` : undefined;
const join = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ");

/** The formatting tooltip: the full allowed list the editor's one line stands for (html-policy.ts). */
const FORMATTING_HELP =
  "Allowed: paragraphs, line breaks, bold, italics, underline, lists, headings, quotes, div, span, tables and links. " +
  "No images, styles or classes, because they can track opens. Links need https://, http:// or mailto:. " +
  "Plain text alone usually lands better.";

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
  const message = React.useRef<HTMLTextAreaElement>(null);
  /** Before the Message box has been used, a chip adds at the end rather than at position 0. */
  const messageUsed = React.useRef(false);
  const [caret, setCaret] = React.useState<number | null>(null);

  // After an Insert chip: focus the Message box with the cursor just after the new placeholder.
  React.useLayoutEffect(() => {
    if (caret == null || !message.current) return;
    message.current.focus();
    message.current.setSelectionRange(caret, caret);
    setCaret(null);
  }, [caret]);

  function insert(key: InsertKey) {
    const el = message.current;
    const at = el && messageUsed.current ? { start: el.selectionStart, end: el.selectionEnd } : text.length;
    const next = insertPlaceholder(text, at, key);
    messageUsed.current = true;
    setText(next.text);
    setCaret(next.cursor);
  }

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
          ? "Loaded into the formatted version. Check the message below."
          : "Loaded into the message.",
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
      setError("We could not make a copy. Try again in a moment.");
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
      toast({ title: "Saved", tone: "success" });
      if (!template && returnTo) router.push(returnTo);
      else if (!template) router.replace(`/templates/${res.id}`);
      else router.refresh();
    } catch {
      setError("We could not save the email. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
      <form onSubmit={save} noValidate className="flex min-w-0 flex-col gap-6" aria-label="Email">
        {error && (
          <Callout tone="danger" title="Not saved">
            {error}
          </Callout>
        )}
        {locked && (
          <Callout
            tone="warning"
            title={
              liveCampaigns === 1 ? "A live campaign uses this email" : `${liveCampaigns} live campaigns use this email`
            }
          >
            {liveCampaigns === 1
              ? "To keep emails consistent, it can't change until that campaign finishes or is stopped. Make a copy to edit."
              : "To keep emails consistent, it can't change until those campaigns finish or are stopped. Make a copy to edit."}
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
        <Field
          label="Subject"
          hint={
            subject.trim().length >= TEMPLATE_LIMITS.subject * LONG_AT
              ? `This subject is getting long (${subject.trim().length} of ${TEMPLATE_LIMITS.subject} characters).`
              : undefined
          }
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
        <div className="flex flex-col gap-2">
          {!locked && (
            <div role="group" aria-label="Insert" className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted" aria-hidden>
                Insert
              </span>
              {INSERT_CHIPS.map((c) => (
                <Button
                  key={c.key}
                  variant="secondary"
                  size="sm"
                  icon={<Plus {...ICON} />}
                  aria-label={`Insert ${c.label}`}
                  title={c.token}
                  onClick={() => insert(c.key)}
                >
                  {c.label}
                </Button>
              ))}
            </div>
          )}
          <Field label="Message" hint={join("This is what people read.", longNote(utf8Bytes(text)))} error={errorFor("body_text")}>
            <TemplateEditor
              ref={message}
              value={text}
              onValueChange={(v) => {
                messageUsed.current = true;
                setText(v);
              }}
              onFocus={() => {
                messageUsed.current = true;
              }}
              onBlur={blur("body_text")}
              rows={10}
              readOnly={locked}
            />
          </Field>
        </div>
        <Field label="Name — only you see this" error={errorFor("name")}>
          <Input value={name} onChange={(e) => setName(e.target.value)} onBlur={blur("name")} maxLength={200} readOnly={locked} />
        </Field>

        {(!locked || withHtml) && (
          <Disclosure summary="Add formatting (optional)" defaultOpen={withHtml}>
            <div className="flex flex-col gap-3">
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                Simple formatting only: bold, italics, lists and links.
                <Tooltip content={FORMATTING_HELP}>
                  <span
                    tabIndex={0}
                    role="img"
                    aria-label="What formatting is allowed"
                    className="focus-ring inline-flex cursor-help rounded-sm text-faint"
                  >
                    <Info {...ICON} size={14} aria-hidden />
                  </span>
                </Tooltip>
              </p>
              {withHtml ? (
                <>
                  <Field
                    label="Formatted version"
                    hint={longNote(utf8Bytes(html))}
                    error={errorFor("body_html")}
                  >
                    <TemplateEditor value={html} onValueChange={setHtml} onBlur={blur("body_html")} rows={8} readOnly={locked} />
                  </Field>
                  <div hidden={locked}>
                    <Button variant="ghost" size="sm" icon={<X {...ICON} />} onClick={() => setWithHtml(false)}>
                      Remove formatting
                    </Button>
                  </div>
                </>
              ) : (
                <div>
                  <Button variant="ghost" icon={<Plus {...ICON} />} onClick={() => setWithHtml(true)}>
                    Add a formatted version
                  </Button>
                </div>
              )}
            </div>
          </Disclosure>
        )}

        <AttachmentsSection templateId={template?.id ?? null} initial={attachments} locked={locked} />

        {/* On phones Save stays in reach: the bar sticks to the bottom of the screen (simple UI Task 5). */}
        <div data-sticky-actions className="flex flex-wrap items-center gap-2 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:-mx-4 max-sm:border-t max-sm:border-border max-sm:bg-bg max-sm:px-4 max-sm:pt-4 max-sm:pb-safe">
          {locked ? (
            <Button variant="primary" icon={<Copy {...ICON} />} loading={duplicating} onClick={duplicate}>
              Make a copy
            </Button>
          ) : (
            <Button type="submit" variant="primary" loading={busy}>
              Save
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
        <section aria-labelledby="spam-check-title" className="flex flex-col gap-3">
          <h2 id="spam-check-title" className="text-base font-medium text-text">
            Spam check
          </h2>
          <LintPanel issues={issues} blocking={blocking} okText="Looks good. Nothing here should land it in spam." />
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
