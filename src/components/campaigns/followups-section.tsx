"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { ConnectGmailForm } from "@/components/gmail/connect-gmail-form";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { NewFollowupTemplateDialog, type CreateTemplate } from "./new-followup-template";
import {
  addFollowupRow,
  applyTemplateToAll,
  followupTemplateOptions,
  initialFollowupDraft,
  pickCreatedTemplate,
  removeFollowupRow,
  reSubject,
  setRowDays,
  setRowTemplate,
  withCreatedTemplates,
  type FollowupAccess,
  type FollowupDraft,
  type FollowupTemplate,
} from "@/lib/campaign/followup-editor";
import { FOLLOWUP_MAX_DELAY_DAYS, FOLLOWUP_MIN_DELAY_DAYS, MAX_FOLLOWUPS } from "@/lib/campaign/followup-rules";
import type { CampaignMode } from "@/lib/db/types";

/** Mailbox daily limit used for the cost line (R4 cap). */
const DAILY_CAP = 100;

/** "Reconnect Gmail to enable follow-ups" and friends (advice ruling 12; Tasks 18-19 carry-over). */
export function FollowupAccessNotice({
  access,
  email,
  canReconnect,
}: {
  access: FollowupAccess;
  email: string;
  canReconnect: boolean;
}) {
  if (access === "ok") return null;
  const copy = {
    no_readonly: {
      title: "Reconnect Gmail to enable follow-ups",
      body: `Follow-ups are paused until ${email} is reconnected with read access: each one goes out only after a check for replies. First emails continue.`,
      label: "Reconnect Gmail",
    },
    needs_reconnect: {
      title: "Reconnect Gmail",
      body: `Google stopped accepting the connection to ${email}. Emails and follow-ups wait until it is reconnected.`,
      label: "Reconnect Gmail",
    },
    not_connected: {
      title: "Connect Gmail",
      body: `${email} is not connected, so nothing goes out from it, follow-ups included.`,
      label: "Connect Gmail",
    },
  }[access];
  return (
    <Callout tone="warning" title={copy.title}>
      <div className="flex flex-col items-start gap-3">
        <p>
          {copy.body} {canReconnect ? "Reconnect and allow read access on Google's screen." : "Ask the mailbox owner to reconnect."}
        </p>
        {canReconnect && <ConnectGmailForm label={copy.label} reconnect={access !== "not_connected"} />}
      </div>
    </Callout>
  );
}

export interface FollowupsSectionProps {
  templates: readonly FollowupTemplate[];
  value: FollowupDraft;
  onChange: (next: FollowupDraft) => void;
  /** Step 0's subject as stored (placeholders and all); null while no template is chosen. */
  firstSubject: string | null;
  mode: CampaignMode;
  access: FollowupAccess;
  mailboxEmail: string;
  canReconnect: boolean;
  error?: string | null;
  /** Read-only (a cancelled campaign). */
  locked?: string | null;
  /** Shown under the editor, e.g. the live page's Save button. */
  footer?: React.ReactNode;
  /** The one line shown instead of the editor in draft mode. */
  draftReason?: string;
  /**
   * Task 21 Part B: the Templates page's create action. Given (campaign owner only: follow-ups use
   * the owner's templates), a "New follow-up template" action sits next to the template picker(s).
   */
  onCreateTemplate?: CreateTemplate;
  /**
   * Simple UI Task 3: inside the campaign page's Follow-ups card, which has its own heading. The
   * editor drops its card and heading; everything else (switch, notices, rules) is unchanged.
   */
  embedded?: boolean;
  /**
   * Simple UI Task 4: the wizard's Follow-ups step asks "Follow up if they don't reply?" with two
   * cards, which turn the editor on and off, so its own "Set follow-ups" switch is not shown.
   */
  hideSwitch?: boolean;
}

/**
 * The optional follow-ups section (owner request 2026-12-13): off and collapsed by default; on, it
 * offers days 1, 3, 7 and 9 with one template for all. Used by the wizard's Template step and the
 * live campaign page. Hidden, with a one-line reason, for draft-mode campaigns.
 */
export function FollowupsSection(props: FollowupsSectionProps) {
  const { value, onChange, firstSubject, mode, access, mailboxEmail, canReconnect, error, locked, footer, draftReason, onCreateTemplate, embedded, hideSwitch } =
    props;
  const headingId = React.useId();
  // Templates written here join the pickers at once; the server list has them after a refresh.
  const [created, setCreated] = React.useState<FollowupTemplate[]>([]);
  const [creatingFor, setCreatingFor] = React.useState<"all" | number | null>(null);
  const templates = withCreatedTemplates(props.templates, created);
  const options = followupTemplateOptions(templates);
  const withFiles = options.some((o) => "disabled" in o && o.disabled);
  const n = value.rows.length;

  const shell = (children: React.ReactNode) =>
    embedded ? (
      <div className="flex flex-col gap-4">{children}</div>
    ) : (
      <section aria-labelledby={headingId} className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised">
        {children}
      </section>
    );
  const heading = embedded ? null : (
    <h2 id={headingId} className="flex items-baseline gap-2 text-base font-medium text-text">
      Follow-ups
      <span className="text-xs font-normal text-faint">Optional</span>
    </h2>
  );

  if (mode === "draft") {
    return shell(
      <>
        {heading}
        <p className="text-sm text-muted">{draftReason ?? "Follow-ups need Send automatically. Gmail drafts have none."}</p>
      </>,
    );
  }

  const newTemplate = (target: "all" | number) =>
    onCreateTemplate ? (
      <Button
        size="sm"
        variant="ghost"
        icon={<Plus {...ICON} />}
        aria-label={target === "all" ? undefined : `New follow-up template for step ${target + 1}`}
        onClick={() => setCreatingFor(target)}
      >
        New follow-up template
      </Button>
    ) : null;

  function toggle(on: boolean) {
    if (on && value.rows.length === 0) onChange({ ...initialFollowupDraft([], templates), enabled: true });
    else onChange({ ...value, enabled: on });
  }

  return shell(
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          {heading}
          <p className="text-sm text-muted">
            Up to {MAX_FOLLOWUPS} more emails in the same thread, sent automatically on the days you choose.
          </p>
        </div>
        {!locked && !hideSwitch && <Switch aria-label="Set follow-ups" checked={value.enabled} onCheckedChange={toggle} />}
      </div>
      {locked && <p className="text-sm text-muted">{locked}</p>}
      {value.enabled && !locked && (
        <>
          <FollowupAccessNotice access={access} email={mailboxEmail} canReconnect={canReconnect} />
          <p className="text-sm text-muted">
            Subject:{" "}
            <span className="font-mono text-text">
              {firstSubject ? reSubject(firstSubject) : "Re: the first email's subject"}
            </span> <span className="text-xs text-faint">(personalised per contact)</span>
          </p>

          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-3 text-sm text-text">
              <Switch
                aria-label="Same template for every follow-up"
                checked={value.sameTemplate}
                onCheckedChange={(on) =>
                  onChange(on ? applyTemplateToAll(value, value.rows[0]?.templateId ?? "") : { ...value, sameTemplate: false })
                }
              />
              Same template for every follow-up
            </label>
            {value.sameTemplate && (
              <div className="flex flex-wrap items-center gap-3">
                <Select
                  aria-label="Template for all follow-ups"
                  className="max-w-sm"
                  placeholder="Choose a template"
                  value={value.rows[0]?.templateId || undefined}
                  onValueChange={(id) => onChange(applyTemplateToAll(value, id))}
                  options={options}
                />
                {newTemplate("all")}
              </div>
            )}
          </div>

          <ol className="flex flex-col gap-3" aria-label="Follow-up steps">
            {value.rows.map((r, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3" data-testid="followup-step">
                <span className="w-24 text-sm font-medium text-text">Follow-up {i + 1}</span>
                <span className="flex items-center gap-2 text-sm text-muted">
                  Day
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={FOLLOWUP_MIN_DELAY_DAYS}
                    max={FOLLOWUP_MAX_DELAY_DAYS}
                    aria-label={`Follow-up ${i + 1} day`}
                    className="tabular w-20 font-mono"
                    value={r.delayDays}
                    onChange={(e) => onChange(setRowDays(value, i, e.target.value))}
                  />
                </span>
                {!value.sameTemplate && (
                  <Select
                    aria-label={`Follow-up ${i + 1} template`}
                    className="max-w-xs"
                    placeholder="Choose a template"
                    value={r.templateId || undefined}
                    onValueChange={(id) => onChange(setRowTemplate(value, i, id))}
                    options={options}
                  />
                )}
                {!value.sameTemplate && newTemplate(i)}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove follow-up ${i + 1}`}
                  icon={<X {...ICON} />}
                  onClick={() => onChange(removeFollowupRow(value, i))}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ol>
          <div>
            <Button size="sm" icon={<Plus {...ICON} />} disabled={n >= MAX_FOLLOWUPS} onClick={() => onChange(addFollowupRow(value))}>
              Add follow-up
            </Button>
          </div>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted">
            <li>Days count from the first email, at least a day apart, inside the sending window.</li>
            <li>Follow-ups stop when the contact replies. Adding a step locks its template.</li>
            {n > 0 && (
              <li>
                Each follow-up uses a send: with {n} {n === 1 ? "follow-up" : "follow-ups"}, a mailbox at {DAILY_CAP} a day
                reaches about {Math.floor(DAILY_CAP / (n + 1))} new contacts a day.
              </li>
            )}
            {withFiles && <li>Templates with files cannot be follow-ups.</li>}
          </ul>
        </>
      )}
      {onCreateTemplate && (
        <NewFollowupTemplateDialog
          open={creatingFor !== null}
          onOpenChange={(open) => !open && setCreatingFor(null)}
          firstSubject={firstSubject}
          onCreate={onCreateTemplate}
          onCreated={(t) => {
            const target = creatingFor ?? "all";
            setCreated((c) => [...c, { id: t.id, name: t.name, attachments: [] }]);
            setCreatingFor(null);
            onChange(pickCreatedTemplate(value, target, t.id));
          }}
        />
      )}
      {footer}
    </>,
  );
}
