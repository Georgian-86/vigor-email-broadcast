import type { PoolClient } from "pg";
import { fromZonedTime } from "date-fns-tz";
import { auditWith } from "@/lib/audit";
import { leaveUserRole, withUser } from "@/lib/db/server";
import type { CampaignMode } from "@/lib/db/types";
import { ALWAYS_OPEN, nextWindowStart } from "@/lib/engine/pacing";
import { classifyRow } from "@/lib/import/classify";
import { RECENT_CONTACT_DAYS } from "./recent";
import { ackCovers, classifyCandidates, LATEST_ATTEMPTED_STATUS_SQL, SUPPRESSED_SQL, type Refusal } from "./candidates";
import { CampaignError } from "./schedule";

/**
 * Wizard writes for a draft campaign. Everything runs as the rep under RLS: campaigns are owner
 * (or admin) only and their mailbox must be the actor's own (campaigns_all with_check), and the
 * child rows inherit access from the campaign.
 */

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
export const CAMPAIGN_NAME_MAX = 120;

async function lockDraft(c: PoolClient, campaignId: string): Promise<{ id: string; owner_id: string }> {
  if (!isId(campaignId)) throw new CampaignError("not_found");
  const { rows } = await c.query<{ id: string; status: string; owner_id: string }>(
    "select id, status, owner_id from campaigns where id = $1 for update",
    [campaignId],
  );
  if (!rows[0]) throw new CampaignError("not_found");
  if (rows[0].status !== "draft") throw new CampaignError("not_draft");
  return rows[0];
}

export async function createDraftCampaign(
  userId: string,
  input: { name: string; mailboxId: string },
): Promise<string> {
  const name = String(input.name ?? "").trim().slice(0, CAMPAIGN_NAME_MAX);
  if (!name) throw new Error("Campaign name is required");
  if (!isId(input.mailboxId)) throw new CampaignError("mailbox_not_owned");
  return withUser(userId, async (c) => {
    // A rep's own mailbox only. RLS raises on someone else's; this also covers admins, whose RLS
    // reach is wider: a campaign sends from its owner's mailbox.
    const { rows } = await c.query<{ id: string }>(
      `insert into campaigns (owner_id, mailbox_id, name, mode)
       values ($1, $2, $3, coalesce((select case when auth_mode = 'oauth' then 'send' else 'draft' end
                                       from mailboxes where id = $2), 'draft'))
       returning id`,
      [userId, input.mailboxId, name],
    );
    const owner = await c.query<{ owner_id: string }>("select owner_id from mailboxes where id = $1", [input.mailboxId]);
    if (owner.rows[0]?.owner_id !== userId) throw new CampaignError("mailbox_not_owned");
    await auditWith(c, "campaign.created", "campaign", rows[0].id, {}, userId);
    return rows[0].id;
  });
}

/**
 * Replaces the draft's contact selection with `contactIds` (duplicates ignored). Only contacts the
 * shared classifier accepts are linked (review I2/C1): suppressed, role, queued-elsewhere and
 * unknown-latest contacts without an acknowledgement are refused, and removed if already linked.
 * `ackUnknown` is the wizard's "may already have been delivered" box: it records unknown_ack_at
 * (now) on the rows that need it (scheduleCampaign copies it to the message). An earlier
 * acknowledgement still counts only if it is not older than the contact's current 'unknown'
 * message (review F1); ticking the box again replaces it with now.
 */
export async function setCampaignContacts(
  userId: string,
  campaignId: string,
  contactIds: string[],
  opts: { ackUnknown?: boolean; now?: Date } = {},
): Promise<{ count: number; refused: Refusal[] }> {
  const ids = [...new Set((Array.isArray(contactIds) ? contactIds : []).filter(isId))];
  const now = opts.now ?? new Date();
  return withUser(userId, async (c) => {
    const camp = await lockDraft(c, campaignId);
    // Team-wide checks (other reps' campaigns are invisible under RLS); the draft lock above
    // already authorised the actor.
    await leaveUserRole(c);
    const prior = new Map(
      (
        await c.query<{ contact_id: string; unknown_ack_at: Date }>(
          "select contact_id, unknown_ack_at from campaign_contacts where campaign_id = $1 and unknown_ack_at is not null",
          [camp.id],
        )
      ).rows.map((r) => [r.contact_id, r.unknown_ack_at]),
    );
    const fresh = (unknownAt: Date) => opts.ackUnknown === true && ackCovers(now, unknownAt);
    const { accepted, refused } = await classifyCandidates(c, ids, {
      acked: (id, unknownAt) => fresh(unknownAt) || ackCovers(prior.get(id), unknownAt),
    });
    const keep = accepted.map((a) => a.id);
    await c.query("delete from campaign_contacts where campaign_id = $1 and not (contact_id = any($2::uuid[]))", [
      camp.id,
      keep,
    ]);
    // The acknowledgement each kept row carries: a fresh one (now) when the box was ticked, else
    // the earlier one that still covers the current unknown message; none when nothing is unknown.
    const ackOf = (a: (typeof accepted)[number]) =>
      a.latest_unknown_at === null ? null : fresh(a.latest_unknown_at) ? now : (prior.get(a.id) ?? null);
    await c.query(
      `insert into campaign_contacts (campaign_id, contact_id, unknown_ack_at)
       select $1, x.id, x.ack from unnest($2::uuid[], $3::timestamptz[]) as x(id, ack)
       on conflict (campaign_id, contact_id, round) do update set unknown_ack_at = excluded.unknown_ack_at`,
      [camp.id, keep, accepted.map(ackOf)],
    );
    const { rows } = await c.query<{ n: number }>(
      "select count(*)::int as n from campaign_contacts where campaign_id = $1",
      [camp.id],
    );
    return { count: rows[0].n, refused };
  });
}

/** Phase 1 is single-step: the template becomes step 0. */
export async function setCampaignTemplate(userId: string, campaignId: string, templateId: string): Promise<void> {
  await withUser(userId, (c) => setCampaignTemplateWith(c, campaignId, templateId));
}

/** setCampaignTemplate inside the caller's transaction (as the actor; RLS applies). */
export async function setCampaignTemplateWith(c: PoolClient, campaignId: string, templateId: string): Promise<void> {
  const camp = await lockDraft(c, campaignId);
  // templates RLS limits this to templates the actor can see (their own; admins any).
  const t = isId(templateId)
    ? await c.query<{ owner_id: string }>("select owner_id from templates where id = $1", [templateId])
    : { rows: [] };
  if (!t.rows[0]) throw new CampaignError("no_template");
  // R28: an admin editing a rep's draft cannot attach the admin's (or another rep's) template.
  if (t.rows[0].owner_id !== camp.owner_id) throw new CampaignError("template_not_owned");
  await c.query(
    `insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)
     on conflict (campaign_id, step_no) do update set template_id = excluded.template_id`,
    [camp.id, templateId],
  );
}

export async function setCampaignMode(userId: string, campaignId: string, mode: CampaignMode): Promise<void> {
  if (mode !== "draft" && mode !== "send") throw new Error("mode must be draft or send");
  await withUser(userId, async (c) => {
    const camp = await lockDraft(c, campaignId);
    await c.query("update campaigns set mode = $2 where id = $1", [camp.id, mode]);
    // Draft-mode campaigns have no follow-ups (no send time to count from; the 0013 guard refuses
    // adding them), so switching to drafts drops any the rep had set.
    if (mode === "draft") await c.query("delete from campaign_steps where campaign_id = $1 and step_no > 0", [camp.id]);
  });
}

export type ScheduleInput = {
  /**
   * "now" (the default): start as soon as the campaign is scheduled, any hour, every day; the
   * fields below except `timezone` are ignored. "later": the start time and window below apply.
   * Pacing is the same either way (caps, 25-35 s gaps, suppression re-check).
   */
  when: "now" | "later";
  /** YYYY-MM-DD in `timezone` */
  startDate: string;
  /** HH:MM in `timezone` */
  startTime: string;
  timezone: string;
  windowStart: string;
  windowEnd: string;
  /** ISO weekdays 1 = Monday .. 7 = Sunday */
  sendDays: number[];
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

/** Validates the window with the engine's own rules, so a saved schedule can always send. */
export function parseSchedule(input: ScheduleInput): {
  window: { timezone: string; window_start: string; window_end: string; send_days: number[] };
  startAt: Date | null;
} {
  if (input.when === "now") {
    const window = { timezone: String(input.timezone), ...ALWAYS_OPEN, send_days: [...ALWAYS_OPEN.send_days] };
    try {
      nextWindowStart(new Date(), window); // throws on a bad timezone
    } catch {
      throw new CampaignError("invalid_window");
    }
    // No start_at: scheduleCampaign starts it at the moment the rep presses the button.
    return { window, startAt: null };
  }
  if (input.when !== "later") throw new CampaignError("invalid_window");
  const sendDays = [...new Set(Array.isArray(input.sendDays) ? input.sendDays : [])].sort();
  if (
    !DATE.test(input.startDate) ||
    !TIME.test(input.startTime) ||
    !TIME.test(input.windowStart) ||
    !TIME.test(input.windowEnd) ||
    sendDays.length === 0 ||
    sendDays.some((d) => !Number.isInteger(d) || d < 1 || d > 7)
  ) {
    throw new CampaignError("invalid_window");
  }
  const window = {
    timezone: String(input.timezone),
    window_start: input.windowStart,
    window_end: input.windowEnd,
    send_days: sendDays,
  };
  let startAt: Date;
  try {
    startAt = fromZonedTime(`${input.startDate}T${input.startTime}:00`, window.timezone);
    if (Number.isNaN(startAt.getTime())) throw new Error("bad date");
    nextWindowStart(startAt, window); // throws on a bad timezone, inverted window or no day
  } catch {
    throw new CampaignError("invalid_window");
  }
  return { window, startAt };
}

export async function setCampaignSchedule(userId: string, campaignId: string, input: ScheduleInput): Promise<void> {
  const { window, startAt } = parseSchedule(input);
  await withUser(userId, async (c) => {
    const camp = await lockDraft(c, campaignId);
    await c.query(
      `update campaigns set timezone = $2, window_start = $3, window_end = $4, send_days = $5, start_at = $6
        where id = $1`,
      [camp.id, window.timezone, window.window_start, window.window_end, window.send_days, startAt],
    );
  });
}

export type EligibleContact = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  selected: boolean;
  /**
   * ISO time of the latest sent, drafted or unknown message to this contact within
   * RECENT_CONTACT_DAYS (Task 13 warning), else null.
   */
  recent_at: string | null;
  /** Their latest attempted message is 'unknown': adding needs the explicit acknowledgement. */
  latest_unknown: boolean;
};

export type AddableContact = Omit<EligibleContact, "selected"> & {
  /** Already in this campaign (adding again starts a new round). */
  in_campaign: boolean;
};

export const ELIGIBLE_LIMIT = 2000;

type ContactRowSql = Omit<AddableContact, "recent_at"> & { selected: boolean; recent_at: Date | null };

/**
 * Team contacts a campaign could email now (shared by the wizard and the add-contacts flow):
 * not unsubscribed, bounced or replied, not suppressed by address, domain or a parent domain
 * (R14), and with no message queued or sending anywhere on the team. Task 13: contacts emailed
 * before are listed (with `recent_at` when within 14 days) - a warning, never a block. Service
 * role: other reps' campaigns are invisible under RLS but still decide who is busy. The tick
 * re-checks suppression at send time.
 */
async function eligibleRows(c: PoolClient, campaignId: string): Promise<ContactRowSql[]> {
  const { rows } = await c.query<ContactRowSql>(
    `select co.id, co.email, co.first_name, co.last_name, co.company,
            exists (select 1 from campaign_contacts mine
                     where mine.campaign_id = $1 and mine.contact_id = co.id) as selected,
            exists (select 1 from campaign_contacts mine
                     where mine.campaign_id = $1 and mine.contact_id = co.id) as in_campaign,
            (select max(coalesce(m.sent_at, m.claimed_at)) from messages m
               join campaign_contacts x on x.id = m.campaign_contact_id
              where x.contact_id = co.id and m.status in ('sent', 'drafted', 'unknown')
                and coalesce(m.sent_at, m.claimed_at) > $3) as recent_at,
            coalesce(${LATEST_ATTEMPTED_STATUS_SQL("co.id")} = 'unknown', false) as latest_unknown
       from contacts co
      where co.status not in ('unsubscribed', 'bounced', 'replied')
        and not ${SUPPRESSED_SQL("co.email")}
        and not exists (
          select 1 from messages m join campaign_contacts x on x.id = m.campaign_contact_id
           where x.contact_id = co.id and m.status in ('queued', 'sending'))
      order by selected desc, co.email
      limit $2`,
    [campaignId, ELIGIBLE_LIMIT, new Date(Date.now() - RECENT_CONTACT_DAYS * 86_400_000)],
  );
  // Role addresses are refused by the classifier too; leave them out of the list.
  return rows.filter((r) => classifyRow(r.email) !== "role");
}

/**
 * The wizard's list for a draft (eligibleRows). Contacts whose latest attempted message is
 * 'unknown' are listed and flagged: selecting them needs the "may already have been delivered"
 * box (setCampaignContacts refuses them otherwise). Linked contacts come first, marked selected.
 */
export async function listEligibleContacts(userId: string, campaignId: string): Promise<EligibleContact[]> {
  return withUser(userId, async (c) => {
    if (!isId(campaignId)) throw new CampaignError("not_found");
    const camp = await c.query("select 1 from campaigns where id = $1", [campaignId]);
    if (!camp.rowCount) throw new CampaignError("not_found");
    await leaveUserRole(c);
    return (await eligibleRows(c, campaignId)).map(
      ({ id, email, first_name, last_name, company, selected, recent_at, latest_unknown }) => ({
        id,
        email,
        first_name,
        last_name,
        company,
        selected,
        latest_unknown,
        recent_at: recent_at?.toISOString() ?? null,
      }),
    );
  });
}

/** The add-contacts flow's list for a campaign past draft (never a cancelled one). */
export async function listAddableContacts(userId: string, campaignId: string): Promise<AddableContact[]> {
  return withUser(userId, async (c) => {
    if (!isId(campaignId)) throw new CampaignError("not_found");
    const camp = await c.query<{ status: string }>("select status from campaigns where id = $1", [campaignId]);
    if (!camp.rows[0]) throw new CampaignError("not_found");
    if (camp.rows[0].status === "cancelled") throw new CampaignError("not_addable");
    await leaveUserRole(c);
    return (await eligibleRows(c, campaignId))
      .map(({ id, email, first_name, last_name, company, in_campaign, latest_unknown, recent_at }) => ({
        id,
        email,
        first_name,
        last_name,
        company,
        in_campaign,
        latest_unknown,
        recent_at: recent_at?.toISOString() ?? null,
      }))
      .sort((a, b) => a.email.localeCompare(b.email));
  });
}
