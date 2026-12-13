import { withUser } from "@/lib/db/server";
import type { Campaign, CampaignStatus, Mailbox, MessageStatus } from "@/lib/db/types";
import type { TemplateVarSource } from "@/lib/template/vars";
import { CampaignError, UNRESOLVED_EXAMPLES, assertSendableTemplate, checkRender, type UnresolvedRow } from "./schedule";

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

export type CampaignView = Campaign & {
  mailbox: MailboxOption & { min_gap_s: number; max_gap_s: number };
  /** Step 0's template, with its attachments (Task 14: name and size, in send order). */
  template: { id: string; name: string; attachments: AttachmentSummary[] } | null;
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
    const tpl = await c.query<{ id: string; name: string; attachments: AttachmentSummary[] }>(
      `select t.id, t.name,
              (select coalesce(json_agg(json_build_object('filename', ta.filename, 'size_bytes', b.size_bytes)
                                order by ta.position, ta.created_at), '[]'::json)
                 from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
                where ta.template_id = t.id) as attachments
         from campaign_steps s join templates t on t.id = s.template_id
        where s.campaign_id = $1 and s.step_no = 0`,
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
      contacts: contacts.rows[0].n,
      counts: Object.fromEntries(counts.rows.map((r) => [r.status, r.n])),
      attachmentFailures: attachmentFailures.rows[0].n,
    };
  });
}

export type MessageRow = {
  id: string;
  email: string;
  status: MessageStatus;
  due_at: Date;
  sent_at: Date | null;
  error: string | null;
};

export function recentMessages(userId: string, campaignId: string, limit = 25): Promise<MessageRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<MessageRow>(
      `select m.id, co.email, m.status, m.due_at, m.sent_at, m.error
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

export type TemplateOption = {
  id: string;
  name: string;
  subject: string;
  body_text: string;
  body_html: string | null;
  attachments: AttachmentSummary[];
};

export function myTemplateOptions(userId: string): Promise<TemplateOption[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<TemplateOption>(
      `select t.id, t.name, t.subject, t.body_text, t.body_html,
              (select coalesce(json_agg(json_build_object('filename', ta.filename, 'size_bytes', b.size_bytes)
                                order by ta.position, ta.created_at), '[]'::json)
                 from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256
                where ta.template_id = t.id) as attachments
         from templates t where t.owner_id = $1 order by t.created_at desc`,
      [userId],
    );
    return rows;
  });
}

export type ReviewCheck =
  | { ok: true }
  | { ok: false; kind: "unresolved"; rows: UnresolvedRow[]; total: number }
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
    try {
      assertSendableTemplate(tpl);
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
    const check = checkRender(tpl, rows);
    if (check.unresolved.length) {
      return {
        ok: false,
        kind: "unresolved",
        rows: check.unresolved.slice(0, UNRESOLVED_EXAMPLES),
        total: check.unresolved.length,
      };
    }
    if (check.invalid || check.unsafeHtml) {
      return { ok: false, kind: "template", message: new CampaignError("template_invalid").message };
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
