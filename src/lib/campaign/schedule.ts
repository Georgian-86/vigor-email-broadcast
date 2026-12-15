import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { leaveUserRole, withUser } from "@/lib/db/server";
import { nextWindowStart, type WindowConfig } from "@/lib/engine/pacing";
import { htmlPolicyViolations } from "@/lib/template/html-policy";
import { renderTemplate } from "@/lib/template/render";
import { validateTemplate, type TemplateInput } from "@/lib/template/validate";
import { templateVars, type TemplateVarSource } from "@/lib/template/vars";
import { ackCovers, classifyCandidates, type Refusal } from "./candidates";

export type CampaignErrorCode =
  | "not_found"
  | "not_draft"
  | "not_schedulable"
  | "not_pausable"
  | "not_resumable"
  | "not_cancellable"
  | "no_contacts"
  | "no_template"
  | "mailbox_not_owned"
  | "invalid_window"
  | "template_invalid"
  | "template_not_owned"
  | "not_addable"
  | "too_many_contacts"
  | "followups_invalid"
  | "followups_draft_mode"
  | "followup_attachments"
  | "not_editable"
  | "copies_invalid";

/** Says what happened and what to do (design §5). */
const COPY: Record<CampaignErrorCode, string> = {
  not_found: "Campaign not found. It may have been removed, or it belongs to someone else.",
  not_draft: "This campaign is no longer a draft, so its setup cannot change.",
  not_schedulable: "This campaign is already running or finished, so it cannot be scheduled again.",
  not_pausable: "Only a scheduled or running campaign can be paused.",
  not_resumable: "Only a paused campaign can be resumed.",
  not_cancellable: "This campaign has already finished or been cancelled.",
  no_contacts: "Add at least one contact before scheduling.",
  no_template: "Choose one of your templates before scheduling.",
  mailbox_not_owned: "Campaigns send from their owner's own mailbox. Pick a mailbox that belongs to the campaign owner.",
  invalid_window: "The sending window never opens. Check the timezone, the start and end times and the send days.",
  template_invalid: "The template cannot be sent as it is. Open it in Templates and fix the problems shown there.",
  template_not_owned: "A campaign can only use its owner's templates. Pick one of theirs, or duplicate this one into their account.",
  not_addable: "This campaign was cancelled, so contacts cannot be added. Start a new campaign instead.",
  too_many_contacts: "Add at most 2,000 contacts at a time. Split the selection and add the rest next.",
  followups_invalid: "Check the follow-ups.",
  followups_draft_mode: "Follow-ups are sent automatically, so they need a campaign that sends. Draft-mode campaigns have none.",
  followup_attachments: "Follow-ups cannot carry attachments. Pick a template without files, or remove its files first.",
  not_editable: "This campaign was cancelled, so its follow-ups cannot change.",
  copies_invalid: "Check CC and BCC.",
};

export class CampaignError extends Error {
  constructor(
    readonly code: CampaignErrorCode,
    readonly detail?: string,
  ) {
    super(detail ? `${COPY[code]} ${detail}` : COPY[code]);
    this.name = "CampaignError";
  }
}

export type UnresolvedRow = { email: string; missing: string[] };

/** "Follow-up 2" for step 2; "" for the first email. */
export const stepLabel = (step: number) => (step > 0 ? `Follow-up ${step}` : "");

/** Some selected contacts would render with an empty placeholder (no value, no fallback). */
export class UnresolvedPlaceholders extends Error {
  constructor(
    /** Up to 10 example rows. */
    readonly rows: UnresolvedRow[],
    readonly total: number,
    /** Which step's template: 0 = the first email, 1..4 = a follow-up (Task 20 fix 1). */
    readonly step: number = 0,
  ) {
    super(
      `${step > 0 ? `${stepLabel(step)}: ` : ""}${total} ${total === 1 ? "contact is" : "contacts are"} missing a value ${step > 0 ? "its" : "the"} template needs.`,
    );
    this.name = "UnresolvedPlaceholders";
  }
}

export const UNRESOLVED_EXAMPLES = 10;

export type StepTemplate = { subject: string; body_text: string; body_html: string | null };
export type RenderRow = TemplateVarSource & { seed: string };

/**
 * Renders subject, text and (if present) html exactly as the tick does, with each row's seed.
 * Returns rows with missing values, rows whose spintax produced malformed tokens, and rows whose
 * rendered html breaks the no-tracking policy (spintax can assemble a tag from pieces).
 */
export function checkRender(tpl: StepTemplate, rows: RenderRow[]) {
  const unresolved: UnresolvedRow[] = [];
  let invalid = 0;
  let unsafeHtml = 0;
  for (const row of rows) {
    const vars = templateVars(row);
    const opts = { seed: row.seed };
    const parts = [renderTemplate(tpl.subject, vars, opts), renderTemplate(tpl.body_text, vars, opts)];
    if (tpl.body_html !== null) {
      const html = renderTemplate(tpl.body_html, vars, { ...opts, escape: "html" });
      parts.push(html);
      if (htmlPolicyViolations(html.output).length) unsafeHtml++;
    }
    const missing = [...new Set(parts.flatMap((p) => p.missing))].sort();
    if (missing.length) unresolved.push({ email: row.email, missing });
    if (parts.some((p) => p.invalid.length)) invalid++;
  }
  return { unresolved, invalid, unsafeHtml };
}

/** R25 caps and R26 policy on the stored template, as at save time. */
export function assertSendableTemplate(tpl: StepTemplate & { name?: string }): void {
  const input: TemplateInput = { name: tpl.name ?? "template", ...tpl };
  const v = validateTemplate(input);
  if (!v.ok) throw new CampaignError("template_invalid", Object.values(v.errors).join(" "));
}

export type CampaignRow = WindowConfig & {
  id: string;
  owner_id: string;
  mailbox_id: string;
  status: string;
  start_at: Date | null;
};

export async function lockCampaign(c: PoolClient, campaignId: string): Promise<CampaignRow> {
  // RLS: a rep only sees their own campaigns; admins see all. Invisible = not found.
  const { rows } = await c.query<CampaignRow>(
    `select id, owner_id, mailbox_id, status, timezone, window_start::text as window_start,
            window_end::text as window_end, send_days, start_at
       from campaigns where id = $1 for update`,
    [campaignId],
  );
  if (!rows[0]) throw new CampaignError("not_found");
  return rows[0];
}

/**
 * The checks every path that queues messages runs, as the actor (RLS): the campaign sends from its
 * owner's mailbox, and its step-0 template is the owner's and passes
 * R25/R26. Returns the step-0 template, read `for share` (orders against a concurrent saveTemplate).
 */
export async function loadSendSetup(c: PoolClient, camp: CampaignRow): Promise<StepTemplate> {
  // Admins pass RLS on any mailbox; a campaign still only sends from its owner's mailbox.
  const mb = await c.query<{ owner_id: string }>("select owner_id from mailboxes where id = $1", [camp.mailbox_id]);
  if (mb.rows[0]?.owner_id !== camp.owner_id) throw new CampaignError("mailbox_not_owned");

  // templates RLS: only a template the actor can see counts. `for share` orders this against a
  // concurrent saveTemplate (R28): whichever commits first, the other sees its result.
  const step = await c.query<StepTemplate & { name: string; owner_id: string }>(
    `select t.name, t.subject, t.body_text, t.body_html, t.owner_id
       from campaign_steps s join templates t on t.id = s.template_id
      where s.campaign_id = $1 and s.step_no = 0
        for share of t`,
    [camp.id],
  );
  const tpl = step.rows[0];
  if (!tpl) throw new CampaignError("no_template");
  if (tpl.owner_id !== camp.owner_id) throw new CampaignError("template_not_owned");
  assertSendableTemplate(tpl);
  return tpl;
}

/** Fails the whole call when any row would render with a gap, malformed spintax or unsafe html. */
export function assertRenders(tpl: StepTemplate, rows: RenderRow[], step = 0): void {
  const check = checkRender(tpl, rows);
  const at = step > 0 ? `${stepLabel(step)}: ` : "";
  if (check.unresolved.length) {
    throw new UnresolvedPlaceholders(check.unresolved.slice(0, UNRESOLVED_EXAMPLES), check.unresolved.length, step);
  }
  if (check.invalid) throw new CampaignError("template_invalid", `${at}Some placeholders or spintax groups are malformed.`);
  if (check.unsafeHtml) throw new CampaignError("template_invalid", `${at}A spintax choice or placeholder builds HTML outside the simple formatting allowed (no images, styles or generated tags).`);
}

/** A follow-up step's template (Task 20 fix 1). Its subject is never sent ("Re: " + step 0's). */
export type FollowupStepTemplate = StepTemplate & { step_no: number; name: string };

/** The body only: the engine never renders a follow-up template's subject. */
export const followupBody = (t: StepTemplate): StepTemplate => ({ subject: "", body_text: t.body_text, body_html: t.body_html });

/**
 * R25/R26 for a follow-up template, as at save time; the error names the follow-up. The subject is
 * not checked: the engine replaces it with "Re: " + the first email's subject.
 */
export function assertSendableFollowup(t: FollowupStepTemplate): void {
  try {
    assertSendableTemplate({ name: t.name, subject: "Re", body_text: t.body_text, body_html: t.body_html });
  } catch (e) {
    if (e instanceof CampaignError) {
      throw new CampaignError("template_invalid", `${stepLabel(t.step_no)} (${t.name}): ${e.detail ?? ""}`.trim());
    }
    throw e;
  }
}

/**
 * The campaign's follow-up templates (steps 1..n), read `for share` like step 0, each passing
 * R25/R26. Every path that queues first emails also checks these, since the chain follows.
 */
export async function loadFollowupSetup(c: PoolClient, campaignId: string): Promise<FollowupStepTemplate[]> {
  const { rows } = await c.query<FollowupStepTemplate>(
    `select s.step_no, t.name, t.subject, t.body_text, t.body_html
       from campaign_steps s join templates t on t.id = s.template_id
      where s.campaign_id = $1 and s.step_no > 0
      order by s.step_no
        for share of t`,
    [campaignId],
  );
  rows.forEach(assertSendableFollowup);
  return rows;
}

/** assertRenders for every follow-up body, in step order; the first problem names its follow-up. */
export function assertFollowupsRender(steps: readonly FollowupStepTemplate[], rows: RenderRow[]): void {
  for (const t of steps) assertRenders(followupBody(t), rows, t.step_no);
}

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;
const assertId = (id: string) => {
  if (typeof id !== "string" || !UUID.test(id)) throw new CampaignError("not_found");
};

/**
 * Queues step 0 for every active contact of a draft (or already scheduled) campaign, in one
 * transaction. Validates first: template caps and policy (R25, R26), the sending window, and that
 * every contact renders with no missing placeholder. Messages get their ids here, so the check
 * uses the same spintax seed the tick will. Idempotent: contacts that already have a step-0
 * message are skipped (unique (campaign_contact_id, step_no)), and the campaign row lock
 * serialises concurrent calls.
 */
export async function scheduleCampaign(
  campaignId: string,
  userId: string,
  now: Date = new Date(),
): Promise<{ queued: number; refused: Refusal[] }> {
  assertId(campaignId);
  return withUser(userId, async (c) => {
    const camp = await lockCampaign(c, campaignId);
    if (camp.status !== "draft" && camp.status !== "scheduled") throw new CampaignError("not_schedulable");

    // campaigns_all with_check: the campaign's mailbox must be the actor's own (or the actor is an
    // admin). A rep pointing a campaign at a teammate's mailbox fails here with an RLS error.
    // Send now saves no start_at: record when it actually started.
    await c.query("update campaigns set status = 'scheduled', start_at = coalesce(start_at, $2) where id = $1", [
      camp.id,
      now,
    ]);
    // CC and BCC (migration 0014): the first batch gets the campaign's, set in the wizard. Rows
    // stamped before (a re-run while scheduled) keep theirs.
    await c.query(
      `update campaign_contacts cc set cc = ca.cc, bcc = ca.bcc from campaigns ca
        where ca.id = $1 and cc.campaign_id = ca.id and cc.cc is null`,
      [camp.id],
    );

    const tpl = await loadSendSetup(c, camp);
    const followups = await loadFollowupSetup(c, camp.id);

    const startFrom = camp.start_at && camp.start_at > now ? camp.start_at : now;
    let dueAt: Date;
    try {
      dueAt = nextWindowStart(startFrom, camp);
    } catch {
      throw new CampaignError("invalid_window");
    }

    const { rows } = await c.query<
      TemplateVarSource & { cc_id: string; contact_id: string; queued: boolean; unknown_ack_at: Date | null }
    >(
      `select cc.id as cc_id, cc.contact_id, cc.vars as cc_vars, cc.unknown_ack_at, co.email, co.first_name,
              co.last_name, co.company, co.domain, co.custom,
              exists (select 1 from messages m where m.campaign_contact_id = cc.id and m.step_no = 0) as queued
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1 and cc.status = 'active'
        order by cc.created_at, co.email`,
      [camp.id],
    );
    if (rows.length === 0) throw new CampaignError("no_contacts");

    // Review C1: the shared classifier, as service role, at schedule time. A draft may have been
    // built before a contact was suppressed, queued elsewhere or went 'unknown'. Refused rows are
    // skipped (no message); an acknowledged unknown carries its ack onto the message.
    await leaveUserRole(c);
    const unqueued = rows.filter((r) => !r.queued);
    const byContact = new Map(unqueued.map((r) => [r.contact_id, r]));
    const { accepted, refused } = await classifyCandidates(
      c,
      unqueued.map((r) => r.contact_id),
      {
        // Review F1: the wizard's acknowledgement counts only if not older than the unknown message.
        acked: (id, unknownAt) => ackCovers(byContact.get(id)?.unknown_ack_at, unknownAt),
        ownRows: unqueued.map((r) => r.cc_id),
      },
    );
    const ok = new Set(accepted.map((a) => a.id));
    if (refused.length) {
      // Review F2: by row, so an earlier round of the same contact (already queued) is untouched.
      const out = new Set(refused.map((r) => r.contactId));
      await c.query("update campaign_contacts set status = 'skipped' where id = any($1::uuid[])", [
        unqueued.filter((r) => out.has(r.contact_id)).map((r) => r.cc_id),
      ]);
    }
    if (ok.size === 0 && rows.every((r) => !r.queued)) {
      throw new CampaignError(
        "no_contacts",
        `None of the ${rows.length} selected ${rows.length === 1 ? "contact" : "contacts"} can be emailed now (suppressed, already queued elsewhere, or a last email Gmail never confirmed). Go back to Contacts.`,
      );
    }

    const pending = unqueued.filter((r) => ok.has(r.contact_id)).map((r) => ({ ...r, seed: randomUUID() }));
    assertRenders(tpl, pending);
    assertFollowupsRender(followups, pending);

    let queued = 0;
    if (pending.length) {
      const res = await c.query(
        `insert into messages (id, campaign_contact_id, step_no, mailbox_id, due_at, recent_contact_ack_at)
         select unnest($1::uuid[]), unnest($2::uuid[]), 0, $3, $4, unnest($5::timestamptz[])
         on conflict (campaign_contact_id, step_no) do nothing`,
        [pending.map((p) => p.seed), pending.map((p) => p.cc_id), camp.mailbox_id, dueAt, pending.map((p) => p.unknown_ack_at)],
      );
      queued = res.rowCount ?? 0;
    }
    await auditWith(
      c,
      "campaign.scheduled",
      "campaign",
      camp.id,
      { queued, contacts: rows.length, refused: refused.length },
      userId,
    );
    return { queued, refused };
  });
}

/** Scheduled or running → paused. The tick's claim skips paused campaigns (R4). */
export async function pauseCampaign(campaignId: string, userId: string): Promise<void> {
  assertId(campaignId);
  await withUser(userId, async (c) => {
    const camp = await lockCampaign(c, campaignId);
    if (camp.status !== "scheduled" && camp.status !== "running") throw new CampaignError("not_pausable");
    await c.query("update campaigns set status = 'paused' where id = $1", [camp.id]);
    await auditWith(c, "campaign.paused", "campaign", camp.id, { from: camp.status }, userId);
  });
}

/** Paused → running if anything was already handed to Gmail, else scheduled. */
export async function resumeCampaign(campaignId: string, userId: string): Promise<void> {
  assertId(campaignId);
  await withUser(userId, async (c) => {
    const camp = await lockCampaign(c, campaignId);
    if (camp.status !== "paused") throw new CampaignError("not_resumable");
    const started = await c.query(
      `select 1 from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
        where cc.campaign_id = $1 and m.status in ('sending', 'sent', 'drafted', 'unknown') limit 1`,
      [camp.id],
    );
    const to = started.rowCount ? "running" : "scheduled";
    await c.query("update campaigns set status = $2 where id = $1", [camp.id, to]);
    await auditWith(c, "campaign.resumed", "campaign", camp.id, { to }, userId);
  });
}

/**
 * Cancels the campaign and every queued message. Messages already `sending` are left to the
 * tick (at-most-once: they may have reached Gmail); sent and drafted ones are history.
 */
export async function cancelCampaign(campaignId: string, userId: string): Promise<{ cancelled: number }> {
  assertId(campaignId);
  return withUser(userId, async (c) => {
    const camp = await lockCampaign(c, campaignId);
    if (camp.status === "completed" || camp.status === "cancelled") throw new CampaignError("not_cancellable");
    await c.query("update campaigns set status = 'cancelled' where id = $1", [camp.id]);
    await leaveUserRole(c);
    const res = await c.query(
      `update messages m set status = 'cancelled', error = 'campaign_cancelled'
         from campaign_contacts cc
        where cc.id = m.campaign_contact_id and cc.campaign_id = $1 and m.status = 'queued'`,
      [camp.id],
    );
    const cancelled = res.rowCount ?? 0;
    await auditWith(c, "campaign.cancelled", "campaign", camp.id, { from: camp.status, cancelled }, userId);
    return { cancelled };
  });
}
