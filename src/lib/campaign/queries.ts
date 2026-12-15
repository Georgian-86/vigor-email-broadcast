import { withService, withUser } from "@/lib/db/server";
import type { Campaign, CampaignContactStatus, CampaignStatus, Mailbox, MessageStatus } from "@/lib/db/types";
import { READONLY_SCOPE } from "@/lib/gmail/oauth";
import { dailyCap, type MailboxPacingInput, type WindowConfig } from "@/lib/engine/pacing";
import { warmupWeek } from "@/lib/copy/plain";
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
  /** Cancelled messages: they leave the progress total until the campaign is stopped (progressTotal). */
  cancelled: number;
};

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
};

export function getCampaign(userId: string, id: string): Promise<CampaignView | null> {
  if (!UUID.test(id)) return Promise.resolve(null);
  return withUser(userId, async (c) => {
    const { rows } = await c.query<Campaign>(
      `select id, created_at, owner_id, mailbox_id, name, mode, status, timezone,
              to_char(window_start, 'HH24:MI') as window_start, to_char(window_end, 'HH24:MI') as window_end,
              send_days, start_at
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
    return {
      ...camp,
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

export type AttentionRow = {
  id: string;
  step_no: number;
  status: Extract<MessageStatus, "failed" | "unknown">;
  error: string | null;
  email: string;
  /** "First Last" from the contact, or null when the contact has no name. */
  name: string | null;
};
export type CampaignAttention = {
  rows: AttentionRow[];
  /** People whose latest round replied, or unsubscribed or bounced (the reply check and unsubscribe page set these). */
  facts: { replied: number; unsubscribedOrBounced: number };
};

/**
 * Simple UI Task 3, read-only under RLS: the emails that need a look (failed or unconfirmed),
 * newest first, and the reply and unsubscribe counts shown under the status sentence.
 */
export function campaignAttention(userId: string, campaignId: string, limit = 100): Promise<CampaignAttention> {
  const none: CampaignAttention = { rows: [], facts: { replied: 0, unsubscribedOrBounced: 0 } };
  if (!UUID.test(campaignId)) return Promise.resolve(none);
  return withUser(userId, async (c) => {
    const rows = await c.query<AttentionRow>(
      `select m.id, m.step_no, m.status, m.error, co.email,
              nullif(trim(concat_ws(' ', co.first_name, co.last_name)), '') as name
         from messages m
         join campaign_contacts cc on cc.id = m.campaign_contact_id
         join contacts co on co.id = cc.contact_id
        where cc.campaign_id = $1 and m.status in ('failed', 'unknown')
        order by coalesce(m.sent_at, m.claimed_at, m.due_at) desc, co.email
        limit $2`,
      [campaignId, limit],
    );
    const facts = await c.query<{ replied: number; stopped: number }>(
      `select count(*) filter (where cc.status = 'replied')::int as replied,
              count(*) filter (where cc.status in ('unsubscribed', 'bounced'))::int as stopped
         from campaign_contacts cc
        where cc.campaign_id = $1
          and not exists (select 1 from campaign_contacts newer
                           where newer.campaign_id = cc.campaign_id and newer.contact_id = cc.contact_id
                             and newer.round > cc.round)`,
      [campaignId],
    );
    return {
      rows: rows.rows,
      facts: { replied: facts.rows[0]?.replied ?? 0, unsubscribedOrBounced: facts.rows[0]?.stopped ?? 0 },
    };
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

export type HomeCampaignRow = CampaignListRow &
  WindowConfig & {
    min_gap_s: number;
    max_gap_s: number;
    counts: Partial<Record<MessageStatus, number>>;
    /** Whether the campaign's mailbox can send (same rules as followupAccess). */
    access: FollowupAccess;
    /** Today's sends and cap for the campaign's mailbox (UTC day, as the engine counts). */
    daily: { sent: number; cap: number };
  };

export type HomeSummary = {
  /** The user's profile name, for the greeting; null when unset. */
  fullName: string | null;
  hasMailbox: boolean;
  /** The least usable state across the user's own mailboxes; null without a mailbox. */
  gmailAccess: FollowupAccess | null;
  /** The team-wide contact pool the user can pick from. */
  contacts: number;
  templates: number;
  drafts: { id: string; name: string; contacts: number; hasTemplate: boolean }[];
  /** Scheduled, running and paused campaigns, most recent first, at most 5. */
  live: HomeCampaignRow[];
  sentToday: number;
  capToday: number;
  /** People who replied to an email of the user's sent in the last 7 days (the reply check; no tracking). */
  repliesLast7d: number;
  /** How many mailboxes the user owns: with more than one, "of {capToday}" is a sum, not one mailbox's limit. */
  mailboxCount: number;
  /**
   * The user's first warming mailbox: its 1-based warm-up week and its own cap today, for
   * WARMUP_HELP; null when none is warming.
   */
  warmup: { week: number; cap: number } | null;
  /** Delegated (domain-wide) mailboxes: always connected, nothing for the user to do. */
  delegated: { id: string; email: string }[];
};

/** A campaign with what its status sentence needs (window, mailbox gaps, message counts by status). */
type CampaignRowRaw = Omit<HomeCampaignRow, "access" | "daily" | "counts"> & {
  mailbox_id: string;
  counts: { status: MessageStatus; n: number }[];
};

/** The select for campaign rows (Home and the campaigns list); callers add where/order/limit. */
const CAMPAIGN_ROW_SELECT = `select ca.id, ca.name, ca.status, ca.mode, ca.created_at, ca.start_at, ca.timezone, ca.mailbox_id,
              to_char(ca.window_start, 'HH24:MI') as window_start, to_char(ca.window_end, 'HH24:MI') as window_end,
              ca.send_days,
              (ca.window_start = '00:00' and ca.window_end = '24:00' and ca.send_days @> '{1,2,3,4,5,6,7}') as send_now,
              mb.email as mailbox_email, mb.min_gap_s, mb.max_gap_s,
              (select count(*)::int from campaign_contacts cc where cc.campaign_id = ca.id) as contacts,
              coalesce(m.total, 0) as messages, coalesce(m.done, 0) as done, coalesce(m.cancelled, 0) as cancelled,
              (select coalesce(json_agg(json_build_object('status', x.status, 'n', x.n)), '[]'::json)
                 from (select ms.status, count(*)::int as n
                         from messages ms join campaign_contacts cc on cc.id = ms.campaign_contact_id
                        where cc.campaign_id = ca.id group by ms.status) x) as counts
         from campaigns ca
         join mailboxes mb on mb.id = ca.mailbox_id
         left join lateral (
           select count(*)::int as total, count(*) filter (where ms.status in ('sent', 'drafted'))::int as done,
                  count(*) filter (where ms.status = 'cancelled')::int as cancelled
             from messages ms join campaign_contacts cc on cc.id = ms.campaign_contact_id
            where cc.campaign_id = ca.id) m on true`;

type OwnMailbox = MailboxPacingInput & Pick<Mailbox, "id" | "email" | "auth_mode" | "oauth_status"> & { created_at: Date };
const OWN_MAILBOXES_SQL = `select id, email, auth_mode, oauth_status, status, max_daily, warmup_started_on::text as warmup_started_on, created_at
         from mailboxes where owner_id = $1 order by created_at`;
type MailboxState = { access: FollowupAccess; sent: number; cap: number };

/**
 * Each of the user's own mailboxes: whether it can send (same rules as followupAccess), today's
 * sends and its cap today. Today's count and the OAuth grant's scopes are service-only, so that read
 * uses the service role, limited to these mailbox ids and returning numbers and booleans only.
 */
async function mailboxStates(mailboxes: OwnMailbox[], now: Date): Promise<Map<string, MailboxState>> {
  const ids = mailboxes.map((m) => m.id);
  // Service-only reads, for the user's own mailbox ids only: today's count and two booleans.
  const service = ids.length
    ? await withService(async (c) => {
        const { rows } = await c.query<{ id: string; sent: number; has_token: boolean; readonly: boolean }>(
          `select mb.id, sent_today(mb.id, 'UTC') as sent,
                  t.mailbox_id is not null as has_token, coalesce($2 = any(t.scopes), false) as readonly
             from mailboxes mb left join private.mailbox_oauth_tokens t on t.mailbox_id = mb.id
            where mb.id = any($1::uuid[])`,
          [ids, READONLY_SCOPE],
        );
        return new Map(rows.map((r) => [r.id, r]));
      })
    : new Map<string, { sent: number; has_token: boolean; readonly: boolean }>();

  return new Map(
    mailboxes.map((m) => {
      const s = service.get(m.id);
      let access: FollowupAccess = "ok";
      if (m.auth_mode === "oauth") {
        if (m.oauth_status === "needs_reconnect") access = "needs_reconnect";
        else if (!s?.has_token || m.oauth_status !== "connected") access = "not_connected";
        else access = s.readonly ? "ok" : "no_readonly";
      }
      return [m.id, { access, sent: s?.sent ?? 0, cap: dailyCap(m, now) }] as const;
    }),
  );
}

/** A raw campaign row with its message counts keyed by status and its mailbox's state. */
function withMailboxState({ mailbox_id, counts, ...row }: CampaignRowRaw, perMailbox: Map<string, MailboxState>): HomeCampaignRow {
  // A teammate's mailbox never appears here: campaigns are filtered to the owner's own.
  const mb = perMailbox.get(mailbox_id) ?? { access: "ok" as const, sent: 0, cap: 0 };
  return {
    ...row,
    counts: Object.fromEntries(counts.map((x) => [x.status, x.n])),
    access: mb.access,
    daily: { sent: mb.sent, cap: mb.cap },
  };
}

/**
 * The campaigns list (simple UI Task 6): every campaign of the user's, most recent first, with what
 * its CampaignRow sentence needs. Read-only, the same reads as homeSummary's rows.
 */
export async function listCampaignRows(userId: string, now: Date = new Date()): Promise<HomeCampaignRow[]> {
  const mine = await withUser(userId, async (c) => {
    const mailboxes = await c.query<OwnMailbox>(OWN_MAILBOXES_SQL, [userId]);
    const rows = await c.query<CampaignRowRaw>(
      `${CAMPAIGN_ROW_SELECT}
        where ca.owner_id = $1
        order by ca.created_at desc, ca.id`,
      [userId],
    );
    return { mailboxes: mailboxes.rows, rows: rows.rows };
  });
  const perMailbox = await mailboxStates(mine.mailboxes, now);
  return mine.rows.map((row) => withMailboxState(row, perMailbox));
}

const HOME_LIVE_LIMIT = 5;
/** Worst first: the Home card asks about the mailbox that needs the most help. */
const ACCESS_RANK: Record<FollowupAccess, number> = { needs_reconnect: 0, not_connected: 1, no_readonly: 2, ok: 3 };

/**
 * Everything the Home page shows, read-only. Rows come from withUser (RLS); today's send counts and
 * the OAuth grant's scopes are service-only, so those two reads use the service role, limited to
 * the user's own mailboxes and returning numbers and booleans only (as repQuota and followupAccess do).
 */
export async function homeSummary(userId: string, now: Date = new Date()): Promise<HomeSummary> {
  const mine = await withUser(userId, async (c) => {
    const mailboxes = await c.query<OwnMailbox>(OWN_MAILBOXES_SQL, [userId]);
    const profile = await c.query<{ full_name: string | null }>("select full_name from profiles where id = $1", [userId]);
    const contacts = await c.query<{ n: number }>("select count(*)::int as n from contacts");
    const templates = await c.query<{ n: number }>("select count(*)::int as n from templates where owner_id = $1", [
      userId,
    ]);
    const drafts = await c.query<HomeSummary["drafts"][number]>(
      `select ca.id, ca.name,
              (select count(*)::int from campaign_contacts cc where cc.campaign_id = ca.id) as contacts,
              exists (select 1 from campaign_steps s where s.campaign_id = ca.id and s.step_no = 0) as "hasTemplate"
         from campaigns ca
        where ca.owner_id = $1 and ca.status = 'draft'
        order by ca.created_at desc, ca.id`,
      [userId],
    );
    const live = await c.query<CampaignRowRaw>(
      `${CAMPAIGN_ROW_SELECT}
        where ca.owner_id = $1 and ca.status in ('scheduled', 'running', 'paused')
        order by ca.created_at desc, ca.id
        limit $2`,
      [userId, HOME_LIVE_LIMIT],
    );
    const replies = await c.query<{ n: number }>(
      `select count(distinct cc.id)::int as n
         from campaign_contacts cc join campaigns ca on ca.id = cc.campaign_id
        where ca.owner_id = $1 and cc.status = 'replied'
          and exists (select 1 from messages m
                       where m.campaign_contact_id = cc.id and m.status = 'sent'
                         and m.sent_at >= now() - interval '7 days')`,
      [userId],
    );
    return {
      fullName: profile.rows[0]?.full_name?.trim() || null,
      mailboxes: mailboxes.rows,
      contacts: contacts.rows[0].n,
      templates: templates.rows[0].n,
      drafts: drafts.rows,
      live: live.rows,
      replies: replies.rows[0].n,
    };
  });

  const perMailbox = await mailboxStates(mine.mailboxes, now);

  const all = [...perMailbox.values()];
  const warming = mine.mailboxes.find((m) => m.status === "warming");
  return {
    fullName: mine.fullName,
    hasMailbox: all.length > 0,
    gmailAccess: all.length
      ? all.map((m) => m.access).reduce((a, b) => (ACCESS_RANK[b] < ACCESS_RANK[a] ? b : a))
      : null,
    contacts: mine.contacts,
    templates: mine.templates,
    drafts: mine.drafts,
    live: mine.live.map((row) => withMailboxState(row, perMailbox)),
    sentToday: all.reduce((n, m) => n + m.sent, 0),
    capToday: all.reduce((n, m) => n + m.cap, 0),
    repliesLast7d: mine.replies,
    mailboxCount: all.length,
    warmup: warming ? { week: warmupWeek(warming.warmup_started_on, now), cap: dailyCap(warming, now) } : null,
    delegated: mine.mailboxes.filter((m) => m.auth_mode !== "oauth").map((m) => ({ id: m.id, email: m.email })),
  };
}
