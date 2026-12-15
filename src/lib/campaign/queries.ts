import { withService, withUser } from "@/lib/db/server";
import type { Campaign, CampaignContactStatus, CampaignStatus, Mailbox, MessageStatus } from "@/lib/db/types";
import { READONLY_SCOPE } from "@/lib/gmail/oauth";
import type { FollowupAccess } from "./followup-editor";
import type { ProgressMessage } from "./followup-progress";
import type { TemplateVarSource } from "@/lib/template/vars";
import {
  CampaignError,
  UNRESOLVED_EXAMPLES,
  assertSendableFollowup,
  assertSendableTemplate,
  checkRender,
  followupBody,
  stepLabel,
  type FollowupStepTemplate,
  type UnresolvedRow,
} from "./schedule";

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

export type CampaignListRow = {
  id: string;
  name: string;
  status: CampaignStatus;
  mode: Campaign["mode"];
  created_at: Date;
  start_at: Date | null;
  timezone: string;
  /** Send now (always-open window): a draft with no start_at starts when scheduled. */
  send_now: boolean;
  mailbox_email: string;
  contacts: number;
  messages: number;
  done: number;
};

/** The actor's own campaigns, most recent first. */
export function listCampaigns(userId: string): Promise<CampaignListRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<CampaignListRow>(
      `select ca.id, ca.name, ca.status, ca.mode, ca.created_at, ca.start_at, ca.timezone,
              (ca.window_start = '00:00' and ca.window_end = '24:00' and ca.send_days @> '{1,2,3,4,5,6,7}') as send_now,
              mb.email as mailbox_email,
              (select count(*)::int from campaign_contacts cc where cc.campaign_id = ca.id) as contacts,
              coalesce(m.total, 0) as messages, coalesce(m.done, 0) as done
         from campaigns ca
         join mailboxes mb on mb.id = ca.mailbox_id
         left join lateral (
           select count(*)::int as total, count(*) filter (where ms.status in ('sent', 'drafted'))::int as done
             from messages ms join campaign_contacts cc on cc.id = ms.campaign_contact_id
            where cc.campaign_id = ca.id) m on true
        where ca.owner_id = $1
        order by ca.created_at desc`,
      [userId],
    );
    return rows;
  });
}

export type MailboxOption = Pick<Mailbox, "id" | "email" | "status" | "max_daily" | "warmup_started_on">;

/** Mailboxes the actor may send from: their own. */
export function myMailboxes(userId: string): Promise<MailboxOption[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<MailboxOption>(
      `select id, email, status, max_daily, warmup_started_on::text as warmup_started_on
         from mailboxes where owner_id = $1 order by created_at`,
      [userId],
    );
    return rows;
  });
}

export type AttachmentSummary = { filename: string; size_bytes: number };

export type FollowupView = { stepNo: number; delayDays: number; templateId: string; templateName: string };

export type CampaignView = Campaign & {
  mailbox: MailboxOption & { min_gap_s: number; max_gap_s: number };
  /** Step 0's template, with its attachments (Task 14: name and size, in send order). */
  template: { id: string; name: string; subject: string; attachments: AttachmentSummary[] } | null;
  /** Steps 1..n (Task 20), in order. */
  followups: FollowupView[];
  contacts: number;
  counts: Partial<Record<MessageStatus, number>>;
  /** Task 14 (review I2): messages failed because a file could not be read (missing or damaged). */
  attachmentFailures: number;
  /** The latest CC and BCC (migration 0014): the wizard's, or the last batch added. */
  copies: { cc: string[]; bcc: string[] };
  /** Some contacts were queued with a different CC or BCC than the latest (an earlier batch). */
  copiesVary: boolean;
};

export function getCampaign(userId: string, id: string): Promise<CampaignView | null> {
  if (!UUID.test(id)) return Promise.resolve(null);
  return withUser(userId, async (c) => {
    const { rows } = await c.query<Campaign & { cc: string[]; bcc: string[] }>(
      `select id, created_at, owner_id, mailbox_id, name, mode, status, timezone,
              to_char(window_start, 'HH24:MI') as window_start, to_char(window_end, 'HH24:MI') as window_end,
              send_days, start_at, cc, bcc
         from campaigns where id = $1`,
      [id],
    );
    const camp = rows[0];
    if (!camp) return null;
    const mb = await c.query<CampaignView["mailbox"]>(
      `select id, email, status, max_daily, warmup_started_on::text as warmup_started_on, min_gap_s, max_gap_s
         from mailboxes where id = $1`,
      [camp.mailbox_id],
    );
    const tpl = await c.query<{ id: string; name: string; subject: string; attachments: AttachmentSummary[] }>(
      `select t.id, t.name, t.subject,
              (select coalesce(json_agg(json_build_object('filename', ta.filename, 'size_bytes', b.size_bytes)
                                order by ta.position, ta.created_at), '[]'::json)
                 from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
                where ta.template_id = t.id) as attachments
         from campaign_steps s join templates t on t.id = s.template_id
        where s.campaign_id = $1 and s.step_no = 0`,
      [id],
    );
    const followups = await c.query<FollowupView>(
      `select s.step_no as "stepNo", s.delay_days as "delayDays", t.id as "templateId", t.name as "templateName"
         from campaign_steps s join templates t on t.id = s.template_id
        where s.campaign_id = $1 and s.step_no > 0
        order by s.step_no`,
      [id],
    );
    const contacts = await c.query<{ n: number }>(
      "select count(*)::int as n from campaign_contacts where campaign_id = $1",
      [id],
    );
    const counts = await c.query<{ status: MessageStatus; n: number }>(
      `select m.status, count(*)::int as n from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
        where cc.campaign_id = $1 group by m.status`,
      [id],
    );
    const attachmentFailures = await c.query<{ n: number }>(
      `select count(*)::int as n from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
        where cc.campaign_id = $1 and m.status = 'failed' and m.error = 'attachment_unavailable'`,
      [id],
    );
    const vary = await c.query<{ hit: boolean }>(
      `select exists (select 1 from campaign_contacts
                       where campaign_id = $1 and cc is not null and (cc <> $2 or bcc <> $3)) as hit`,
      [id, camp.cc, camp.bcc],
    );
    const { cc, bcc, ...rest } = camp;
    return {
      ...rest,
      copies: { cc, bcc },
      copiesVary: vary.rows[0].hit,
      // A teammate's mailbox is invisible to a rep; the page still renders without it.
      mailbox: mb.rows[0] ?? {
        id: camp.mailbox_id,
        email: "",
        status: "paused",
        max_daily: 0,
        warmup_started_on: null,
        min_gap_s: 0,
        max_gap_s: 0,
      },
      template: tpl.rows[0] ?? null,
      followups: followups.rows,
      contacts: contacts.rows[0].n,
      counts: Object.fromEntries(counts.rows.map((r) => [r.status, r.n])),
      attachmentFailures: attachmentFailures.rows[0].n,
    };
  });
}

export type MessageRow = {
  id: string;
  step_no: number;
  email: string;
  status: MessageStatus;
  due_at: Date;
  sent_at: Date | null;
  error: string | null;
};

export function recentMessages(userId: string, campaignId: string, limit = 25): Promise<MessageRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<MessageRow>(
      `select m.id, m.step_no, co.email, m.status, m.due_at, m.sent_at, m.error
         from messages m
         join campaign_contacts cc on cc.id = m.campaign_contact_id
         join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1
        order by coalesce(m.sent_at, m.claimed_at, m.due_at) desc, co.email
        limit $2`,
      [campaignId, limit],
    );
    return rows;
  });
}

/**
 * Whether follow-ups can go out from this mailbox (Task 20 reconnect banner). Delegated mailboxes
 * always can. An OAuth mailbox needs a live connection and a grant that includes gmail.readonly:
 * the reply check reads the thread, and the materialiser skips mailboxes without it. A mailbox
 * the user cannot see reads as "ok" (there is nothing they could do about it).
 */
export type { FollowupAccess };

export async function followupAccess(userId: string, mailboxId: string): Promise<FollowupAccess> {
  if (!UUID.test(mailboxId)) return "ok";
  const mb = await withUser(userId, async (c) => {
    const { rows } = await c.query<Pick<Mailbox, "auth_mode" | "oauth_status">>(
      "select auth_mode, oauth_status from mailboxes where id = $1",
      [mailboxId],
    );
    return rows[0];
  });
  if (!mb || mb.auth_mode !== "oauth") return "ok";
  if (mb.oauth_status === "needs_reconnect") return "needs_reconnect";
  // Scopes live in schema private: read one boolean, never the token.
  const scopes = await withService(async (c) => {
    const { rows } = await c.query<{ readonly: boolean }>(
      "select $2 = any(scopes) as readonly from private.mailbox_oauth_tokens where mailbox_id = $1",
      [mailboxId, READONLY_SCOPE],
    );
    return rows[0];
  });
  if (!scopes || mb.oauth_status !== "connected") return "not_connected";
  return scopes.readonly ? "ok" : "no_readonly";
}

export type ContactProgressRow = {
  id: string;
  email: string;
  round: number;
  status: CampaignContactStatus;
  messages: ProgressMessage[];
  /** Task 21 Part C: the newest round of this contact in the campaign, when newer than this row. */
  replacedBy: number | null;
};

type RawProgressMessage = ProgressMessage & { sent_at: string | null; due_at: string };
const MESSAGES_JSON = `(select coalesce(json_agg(json_build_object('step_no', m.step_no, 'status', m.status, 'sent_at', m.sent_at,
                                                    'due_at', m.due_at, 'error', m.error) order by m.step_no), '[]'::json)
           from messages m where m.campaign_contact_id = cc.id) as messages`;
const toDates = (ms: RawProgressMessage[]): ProgressMessage[] =>
  ms.map((m) => ({ ...m, sent_at: m.sent_at ? new Date(m.sent_at) : null, due_at: new Date(m.due_at) }));

/** Per-contact rows (one per round) with their messages, newest first, for follow-up progress. */
export function contactProgress(userId: string, campaignId: string, limit = 50): Promise<ContactProgressRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<Omit<ContactProgressRow, "messages"> & { messages: RawProgressMessage[] }>(
      `select cc.id, co.email, cc.round, cc.status, ${MESSAGES_JSON},
              (select max(newer.round) from campaign_contacts newer
                where newer.campaign_id = cc.campaign_id and newer.contact_id = cc.contact_id
                  and newer.round > cc.round) as "replacedBy"
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1
        order by cc.created_at desc, co.email
        limit $2`,
      [campaignId, limit],
    );
    return rows.map((r) => ({ ...r, messages: toDates(r.messages) }));
  });
}

export type FollowupSummaryRow = { status: CampaignContactStatus; messages: ProgressMessage[]; replacedBy: null };

/**
 * Task 21 Part A: the latest round of every contact in the campaign (no limit), with its messages,
 * for followupCounts. One query under RLS; the same "no newer round" rule as the materialiser.
 * About 5,000 contacts × up to 5 messages is a few hundred KB of JSON.
 */
export function followupSummaryRows(userId: string, campaignId: string): Promise<FollowupSummaryRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<{ status: CampaignContactStatus; messages: RawProgressMessage[] }>(
      `select cc.status, ${MESSAGES_JSON}
         from campaign_contacts cc
        where cc.campaign_id = $1
          and not exists (select 1 from campaign_contacts newer
                           where newer.campaign_id = cc.campaign_id and newer.contact_id = cc.contact_id
                             and newer.round > cc.round)`,
      [campaignId],
    );
    return rows.map((r) => ({ status: r.status, messages: toDates(r.messages), replacedBy: null }));
  });
}

export type TemplateOption = {
  id: string;
  name: string;
  subject: string;
  body_text: string;
  body_html: string | null;
  attachments: AttachmentSummary[];
};

/** The templates of `ownerId` (default: the actor) that the actor can see, newest first. */
export function myTemplateOptions(userId: string, ownerId: string = userId): Promise<TemplateOption[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<TemplateOption>(
      `select t.id, t.name, t.subject, t.body_text, t.body_html,
              (select coalesce(json_agg(json_build_object('filename', ta.filename, 'size_bytes', b.size_bytes)
                                order by ta.position, ta.created_at), '[]'::json)
                 from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
                where ta.template_id = t.id) as attachments
         from templates t where t.owner_id = $1 order by t.created_at desc`,
      [ownerId],
    );
    return rows;
  });
}

export type ReviewCheck =
  | { ok: true }
  | { ok: false; kind: "unresolved"; rows: UnresolvedRow[]; total: number; /** 0 = first email, 1..4 = follow-up. */ step: number }
  | { ok: false; kind: "template"; message: string }
  | { ok: false; kind: "setup"; message: string };

/**
 * Read-only version of scheduleCampaign's checks for the Review step, so problems show before
 * the rep presses Schedule. Seeds by campaign_contact id; scheduling re-checks with the real ids.
 */
export function reviewCheck(userId: string, campaignId: string): Promise<ReviewCheck> {
  return withUser(userId, async (c) => {
    const step = await c.query<{ name: string; subject: string; body_text: string; body_html: string | null }>(
      `select t.name, t.subject, t.body_text, t.body_html from campaign_steps s join templates t on t.id = s.template_id
        where s.campaign_id = $1 and s.step_no = 0`,
      [campaignId],
    );
    const tpl = step.rows[0];
    if (!tpl) return { ok: false, kind: "setup", message: new CampaignError("no_template").message };
    // Task 20 fix 1: follow-up templates pass the same checks (body only; their subject is not sent).
    const followups = await c.query<FollowupStepTemplate>(
      `select s.step_no, t.name, t.subject, t.body_text, t.body_html from campaign_steps s join templates t on t.id = s.template_id
        where s.campaign_id = $1 and s.step_no > 0 order by s.step_no`,
      [campaignId],
    );
    try {
      assertSendableTemplate(tpl);
      followups.rows.forEach(assertSendableFollowup);
    } catch (e) {
      return { ok: false, kind: "template", message: e instanceof Error ? e.message : String(e) };
    }
    const { rows } = await c.query(
      `select cc.id as seed, cc.vars as cc_vars, co.email, co.first_name, co.last_name, co.company, co.domain, co.custom
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1 and cc.status = 'active'
        order by cc.created_at, co.email`,
      [campaignId],
    );
    if (rows.length === 0) return { ok: false, kind: "setup", message: new CampaignError("no_contacts").message };
    const steps = [{ step: 0, tpl }, ...followups.rows.map((f) => ({ step: f.step_no, tpl: followupBody(f) }))];
    for (const { step: n, tpl: t } of steps) {
      const check = checkRender(t, rows);
      if (check.unresolved.length) {
        return {
          ok: false,
          kind: "unresolved",
          rows: check.unresolved.slice(0, UNRESOLVED_EXAMPLES),
          total: check.unresolved.length,
          step: n,
        };
      }
      if (check.invalid || check.unsafeHtml) {
        const at = n > 0 ? `${stepLabel(n)}: ` : "";
        return { ok: false, kind: "template", message: `${at}${new CampaignError("template_invalid").message}` };
      }
    }
    return { ok: true };
  });
}

/** The first `n` contacts of the campaign, for the Template step's preview (vars included). */
export function campaignPreviewContacts(
  userId: string,
  campaignId: string,
  n = 3,
): Promise<(TemplateVarSource & { id: string })[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<TemplateVarSource & { id: string }>(
      `select cc.id, co.email, co.first_name, co.last_name, co.company, co.domain, co.custom, cc.vars as cc_vars
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1 and cc.status = 'active'
        order by cc.created_at, co.email
        limit $2`,
      [campaignId, n],
    );
    return rows;
  });
}

export type HomeSummary = {
  contacts: number;
  templates: number;
  /** The newest unfinished draft, for "Finish setting up". */
  draft: { id: string; name: string; hasTemplate: boolean; contacts: number } | null;
  /** Scheduled, running and paused campaigns first, then the latest finished ones; at most 5. */
  campaigns: string[];
  liveCount: number;
};

/**
 * Read-only counts for Home's next step and campaign list (simple-UI Task 2). RLS-scoped like the
 * other queries: a rep sees only their own campaigns and templates; contacts are team-wide.
 */
export function homeSummary(userId: string): Promise<HomeSummary> {
  return withUser(userId, async (c) => {
    const counts = await c.query<{ contacts: number; templates: number }>(
      `select (select count(*)::int from contacts) as contacts,
              (select count(*)::int from templates where owner_id = $1) as templates`,
      [userId],
    );
    const draft = await c.query<{ id: string; name: string; has_template: boolean; contacts: number }>(
      `select ca.id, ca.name,
              exists (select 1 from campaign_steps s where s.campaign_id = ca.id and s.step_no = 0) as has_template,
              (select count(*)::int from campaign_contacts cc where cc.campaign_id = ca.id) as contacts
         from campaigns ca where ca.owner_id = $1 and ca.status = 'draft'
        order by ca.created_at desc limit 1`,
      [userId],
    );
    const camps = await c.query<{ id: string; live: boolean }>(
      `select id, status in ('scheduled', 'running', 'paused') as live
         from campaigns where owner_id = $1 and status <> 'draft'
        order by (status in ('scheduled', 'running', 'paused')) desc, created_at desc
        limit 5`,
      [userId],
    );
    const live = await c.query<{ n: number }>(
      "select count(*)::int as n from campaigns where owner_id = $1 and status in ('scheduled', 'running', 'paused')",
      [userId],
    );
    const d = draft.rows[0];
    return {
      contacts: counts.rows[0].contacts,
      templates: counts.rows[0].templates,
      draft: d ? { id: d.id, name: d.name, hasTemplate: d.has_template, contacts: d.contacts } : null,
      campaigns: camps.rows.map((r) => r.id),
      liveCount: live.rows[0].n,
    };
  });
}

export type AttentionRow = {
  id: string;
  step_no: number;
  email: string;
  name: string | null;
  status: Extract<MessageStatus, "failed" | "unknown">;
  error: string | null;
};

/** Emails that need the rep to look: Gmail refused them or never confirmed them (simple-UI Task 3). */
export function attentionMessages(userId: string, campaignId: string, limit = 50): Promise<AttentionRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<AttentionRow>(
      `select m.id, m.step_no, co.email,
              nullif(trim(concat_ws(' ', co.first_name, co.last_name)), '') as name, m.status, m.error
         from messages m
         join campaign_contacts cc on cc.id = m.campaign_contact_id
         join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1 and m.status in ('failed', 'unknown')
        order by m.status desc, coalesce(m.sent_at, m.claimed_at, m.due_at) desc, co.email
        limit $2`,
      [campaignId, limit],
    );
    return rows;
  });
}
