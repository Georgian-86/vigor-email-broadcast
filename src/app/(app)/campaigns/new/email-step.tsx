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
import { Input } from "@/components/ui/input";
import { OptionCards } from "@/components/ui/option-card";
import { Select } from "@/components/ui/select";
import type { MailboxOption, TemplateOption } from "@/lib/campaign/queries";
import { lintTemplate } from "@/lib/template/lint";
import { validateTemplate } from "@/lib/template/validate";
import { createDraftAction, saveModeAction, saveTemplateStepAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

type Signature = { text: string; html: string } | null;

/** The first non-empty line of the plain-text body, for the card. */
function firstLine(body: string): string {
  return body.split("\n").map((l) => l.trim()).find(Boolean) ?? "";
}

/** Where "Write a new email" comes back to once the email is saved. */
export function newEmailHref(campaignId: string | null): string {
  return campaignId ? `/templates/new?return=wizard&campaign=${encodeURIComponent(campaignId)}` : "/templates/new?return=wizard";
}

/**
 * Step 1, "Which email do you want to send?" (plan 2026-12-15 simple UI, Task 4). Also the old
 * start screen: before the draft exists, the rep sees the name (pre-filled) and the Gmail it sends
 * from, and Continue creates the draft only then, so there are no orphan drafts. Continue calls
 * createDraftAction, saveTemplateStepAction (follow-ups left as they are), and, for a draft it has
 * just created, saveModeAction("send"): "Send for me" is the default (Ruling 2); drafts are one
 * click away on Review & start.
 */
export function EmailStep({
  campaign,
  mailboxes,
  templates,
  selectedId,
  contacts,
  senderName,
  signatures,
  today,
}: {
  /** The draft, once it exists; null on /campaigns/new. */
  campaign: { id: string; mailboxId: string } | null;
  /** The user's own mailboxes (new draft), or the draft's mailbox. */
  mailboxes: Pick<MailboxOption, "id" | "email">[];
  templates: TemplateOption[];
  selectedId: string | null;
  contacts: PreviewContact[];
  senderName: string;
  /** Each mailbox's enabled Gmail signature: what recipients get under the email. */
  signatures: Record<string, Signature>;
  /** Today in IST as "15 Dec", for the pre-filled name. */
  today: string;
}) {
  const router = useRouter();
  const [templateId, setTemplateId] = React.useState(selectedId ?? templates[0]?.id ?? "");
  const tpl = templates.find((t) => t.id === templateId);
  const [mailboxId, setMailboxId] = React.useState(campaign?.mailboxId ?? mailboxes[0]?.id ?? "");
  const [name, setName] = React.useState("");
  const [nameTouched, setNameTouched] = React.useState(false);
  const [nameError, setNameError] = React.useState<string | undefined>();
  const [createdId, setCreatedId] = React.useState<string | null>(null);
  const [modeSaved, setModeSaved] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const id = campaign?.id ?? createdId;
  const mailbox = mailboxes.find((m) => m.id === mailboxId) ?? mailboxes[0];
  const signature = signatures[mailbox?.id ?? ""] ?? null;
  // The name follows the chosen email until the rep types their own.
  const shownName = nameTouched ? name : tpl ? `${tpl.name}, ${today}` : "";

  async function next() {
    if (!tpl) return;
    if (!campaign && !shownName.trim()) {
      setNameError("Give the campaign a name, for example the list or the offer.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      let draftId = id;
      if (!draftId) {
        const res = await createDraftAction(shownName, mailboxId);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        draftId = res.id;
        setCreatedId(res.id);
      }
      if (!campaign && !modeSaved) {
        // Send for me is the default; a delegated mailbox's draft would otherwise start in Gmail drafts.
        const mode = await saveModeAction(draftId, "send");
        if (!mode.ok) {
          setError(mode.error);
          return;
        }
        setModeSaved(true);
      }
      const res = await saveTemplateStepAction(draftId, tpl.id, null);
      if (!res.ok) setError(res.error);
      else router.push(stepHref(draftId, "people"));
    } catch {
      setError("We could not save your choice. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const back = { href: "/campaigns", label: "Back to Campaigns" };

  if (templates.length === 0) {
    return (
      <>
        <section aria-label="Email" className="rounded-md bg-surface-1 shadow-raised">
          <EmptyState
            icon={<FileText {...ICON} />}
            title="No emails written yet"
            description="Write the email first. Vigor fills in each person's name and company."
            action={
              <Button asChild variant="primary">
                <Link href={newEmailHref(id)}>
                  <Plus {...ICON} />
                  Write a new email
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
  const issues = tpl
    ? lintTemplate(tpl.subject, tpl.body_html ? `${tpl.body_text}\n${tpl.body_html}` : tpl.body_text, {
        signature: signature?.text,
        firstEmail: true,
      })
    : [];

  return (
    <section aria-label="Email" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      {/* grid-cols-1 (minmax(0,1fr)): neither column may push the page wider than a phone. */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <OptionCards
              label="Email"
              value={templateId}
              onChange={setTemplateId}
              className="md:grid-cols-1"
              options={templates.map((t) => ({
                value: t.id,
                title: t.name,
                body: (
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-text">{t.subject}</span>
                    <span className="truncate">{firstLine(t.body_text)}</span>
                  </span>
                ),
              }))}
            />
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href={newEmailHref(id)}>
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
          </div>

          {!campaign && (
            <Field label="Campaign name" hint="Only your team sees this." error={nameError}>
              <Input
                value={shownName}
                maxLength={120}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameTouched(true);
                  setNameError(undefined);
                }}
              />
            </Field>
          )}
          {mailboxes.length > 1 && !campaign ? (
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
              <p className="break-all font-mono text-sm text-muted">{mailbox?.email}</p>
            </div>
          )}

          {tpl && (
            <div className="flex flex-col gap-3">
              <h2 className="text-base font-medium text-text">Spam check</h2>
              <LintPanel issues={issues} blocking={blocking} okText="Looks good. Nothing here should land it in spam." />
            </div>
          )}
        </div>
        {tpl && (
          <TemplatePreview
            key={tpl.id}
            subject={tpl.subject}
            text={tpl.body_text}
            html={tpl.body_html}
            contacts={contacts}
            sender={{ name: senderName, email: mailbox?.email ?? "" }}
            signature={signature}
            heading={(c) => `What ${c?.first_name?.trim() || "they"} will see`}
            emptyHint="Add people on the next step to preview with their details."
            attachments={tpl.attachments}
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
