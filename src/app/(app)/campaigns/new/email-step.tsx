"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { FilePen, FileText, Plus } from "lucide-react";
import { LintPanel } from "@/components/templates/lint-panel";
import { TemplatePreview, type PreviewContact } from "@/components/templates/template-preview";
import { Button } from "@/components/ui/button";
import { CopyFields, copyErrors, copyValue, type CopyValue } from "@/components/campaigns/copy-fields";
import { Callout } from "@/components/ui/callout";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { OptionCards } from "@/components/ui/option-card";
import { Select } from "@/components/ui/select";
import type { MailboxOption, TemplateOption } from "@/lib/campaign/queries";
import { parseCopyRecipients } from "@/lib/campaign/copy-recipients";
import { lintTemplate } from "@/lib/template/lint";
import { validateTemplate } from "@/lib/template/validate";
import { APP_TIME_ZONE } from "@/lib/time/ist";
import { createDraftAction, saveCopiesAction, saveScheduleAction, saveTemplateStepAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

/** "Agency intro, 15 Dec": a name the rep can keep or change. Only their team sees it. */
const defaultName = (template: string | undefined, now: Date) =>
  `${template ?? "Campaign"}, ${formatInTimeZone(now, APP_TIME_ZONE, "d MMM")}`;

/**
 * A template line as a person would read it, for the choice cards only: `{{company|your studio}}`
 * shows its fallback, a bare `{{first_name}}` shows as "first name", and `{a|b}` shows its first
 * option. The preview on the right renders the real thing.
 */
function readable(line: string): string {
  return line
    .replace(/\{\{\s*([\w.]+)\s*\|\s*([^}]*)\}\}/g, (_, _k, fb: string) => fb.trim())
    .replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k: string) => k.replace(/_/g, " "))
    .replace(/\{([^{}|]*)\|[^{}]*\}/g, (_, first: string) => first);
}

/** Start now is the default (Ruling 2); Review & start can change it. Ignored fields still parse. */
const START_NOW = {
  when: "now" as const,
  timezone: APP_TIME_ZONE,
  startDate: "2000-01-01",
  startTime: "09:00",
  windowStart: "09:00",
  windowEnd: "17:00",
  sendDays: [1, 2, 3, 4, 5],
};

/**
 * Step 1: which email to send. With no campaign yet it also names the campaign and picks the Gmail
 * it sends from, and creates the draft only on Continue, so leaving here leaves nothing behind.
 */
const copyLabel = (n: number) => (n === 0 ? "none" : n === 1 ? "1 address" : `${n} addresses`);

export function EmailStep({
  campaign,
  mailboxes,
  templates,
  contacts,
  sender,
}: {
  /** null: no draft yet (the old start screen, folded in). */
  campaign: {
    id: string;
    templateId: string | null;
    /** The saved CC and BCC (owner request 2026-12-15), and the Gmail it sends from. */
    copies: { cc: string[]; bcc: string[] };
    mailboxEmail: string;
  } | null;
  mailboxes: MailboxOption[];
  templates: TemplateOption[];
  contacts: PreviewContact[];
  sender: { name: string; email: string; signature: { text: string; html: string } | null };
}) {
  const router = useRouter();
  const [templateId, setTemplateId] = React.useState(campaign?.templateId ?? templates[0]?.id ?? "");
  const tpl = templates.find((t) => t.id === templateId);
  const [now] = React.useState(() => new Date());
  const [name, setName] = React.useState<string | null>(null);
  const [mailboxId, setMailboxId] = React.useState(mailboxes[0]?.id ?? "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const shownName = name ?? defaultName(tpl?.name, now);
  const savedCopies = copyValue(campaign?.copies ?? { cc: [], bcc: [] });
  const [copy, setCopy] = React.useState<CopyValue>(savedCopies);
  const senderEmail = campaign?.mailboxEmail || mailboxes.find((m) => m.id === mailboxId)?.email;
  const copyInvalid = Object.keys(copyErrors(copy, senderEmail)).length > 0;
  const copyChanged = copy.cc !== savedCopies.cc || copy.bcc !== savedCopies.bcc;
  const parsedCopies = parseCopyRecipients(copy, senderEmail);
  const copySummary = !parsedCopies.ok
    ? "needs a fix"
    : copyLabel(parsedCopies.value.cc.length + parsedCopies.value.bcc.length);

  async function next() {
    if (!tpl) return;
    setBusy(true);
    setError(null);
    try {
      let id = campaign?.id;
      if (!id) {
        if (!shownName.trim()) {
          setError("Give the campaign a name, for example the list or the offer.");
          return;
        }
        const made = await createDraftAction(shownName, mailboxId);
        if (!made.ok) {
          setError(made.error);
          return;
        }
        id = made.id;
        const when = await saveScheduleAction(id, START_NOW);
        if (!when.ok) {
          setError(when.error);
          router.replace(stepHref(id, "email"));
          return;
        }
      }
      // Follow-ups are set on their own step now: null leaves any that exist as they are.
      const res = await saveTemplateStepAction(id, tpl.id, null);
      if (!res.ok) {
        setError(res.error);
        if (!campaign) router.replace(stepHref(id, "email"));
        return;
      }
      if (copyChanged) {
        const saved = await saveCopiesAction(id, copy.cc, copy.bcc);
        if (!saved.ok) {
          setError(saved.error);
          if (!campaign) router.replace(stepHref(id, "email"));
          return;
        }
      }
      router.push(stepHref(id, "people"));
    } catch {
      setError("We couldn't save your choice. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (templates.length === 0) {
    return (
      <>
        <section aria-label="Email" className="rounded-md bg-surface-1 shadow-raised">
          <EmptyState
            icon={<FileText {...ICON} />}
            title="Write your email first"
            description="Write it once with blanks like {{first_name}}. Vigor fills them in for each person."
            action={
              <Button asChild variant="primary">
                <Link href="/templates/new">
                  <Plus {...ICON} />
                  Write a new email
                </Link>
              </Button>
            }
          />
        </section>
        <WizardFooter back={{ href: "/campaigns", label: "Campaigns" }}>{null}</WizardFooter>
      </>
    );
  }

  const v = tpl && validateTemplate({ name: tpl.name, subject: tpl.subject, body_text: tpl.body_text, body_html: tpl.body_html });
  const blocking = v && !v.ok ? Object.values(v.errors) : [];
  const issues = tpl
    ? lintTemplate(tpl.subject, tpl.body_html ? `${tpl.body_text}\n${tpl.body_html}` : tpl.body_text, {
        signature: sender.signature?.text,
        firstEmail: true,
      })
    : [];
  const firstLine = (t: TemplateOption) => readable(t.body_text.split("\n").find((l) => l.trim())?.trim() ?? "");

  return (
    <section aria-label="Email" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <OptionCards
            label="Email to send"
            value={templateId}
            onChange={setTemplateId}
            className="md:grid-cols-1"
            options={templates.map((t) => ({
              value: t.id,
              title: t.name,
              body: (
                <span className="flex flex-col gap-1">
                  <span className="text-text">{readable(t.subject)}</span>
                  <span className="line-clamp-1">{firstLine(t)}</span>
                </span>
              ),
            }))}
          />
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/templates/new">
                <Plus {...ICON} />
                Write a new email
              </Link>
            </Button>
            {tpl && (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/templates/${tpl.id}`}>
                  <FilePen {...ICON} />
                  Edit this email
                </Link>
              </Button>
            )}
          </div>
          {tpl && (
            <section aria-label="Spam check" className="flex flex-col gap-3">
              <h3 className="text-base font-medium text-text">Spam check</h3>
              <LintPanel issues={issues} blocking={blocking} />
            </section>
          )}
          {!campaign && (
            <div className="flex flex-col gap-6 rounded-md bg-surface-1 p-6 shadow-raised">
              <Field label="Campaign name" hint="Only your team sees this.">
                <Input value={shownName} maxLength={120} onChange={(e) => setName(e.target.value)} />
              </Field>
              {mailboxes.length > 1 ? (
                <Field label="Sends from" hint="One of your own Gmail accounts.">
                  <Select
                    value={mailboxId}
                    onValueChange={setMailboxId}
                    options={mailboxes.map((m) => ({ value: m.id, label: m.email }))}
                  />
                </Field>
              ) : (
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-text">Sends from</p>
                  <p className="font-mono text-sm wrap-break-word text-muted">{mailboxes[0]?.email}</p>
                </div>
              )}
            </div>
          )}
          <Disclosure
            summary={`Copy teammates (CC and BCC): ${copySummary}`}
            defaultOpen={savedCopies.cc !== "" || savedCopies.bcc !== ""}
          >
            <CopyFields bare value={copy} onChange={setCopy} senderEmail={senderEmail} />
          </Disclosure>
        </div>
        {tpl && (
          <TemplatePreview
            key={tpl.id}
            subject={tpl.subject}
            text={tpl.body_text}
            html={tpl.body_html}
            contacts={contacts}
            sender={sender}
            signature={sender.signature}
            emptyHint="You pick the people next. The preview fills in their details then."
            attachments={tpl.attachments}
          />
        )}
      </div>
      <WizardFooter back={{ href: "/campaigns", label: "Campaigns" }}>
        <Button variant="primary" disabled={!tpl || blocking.length > 0 || copyInvalid} loading={busy} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
