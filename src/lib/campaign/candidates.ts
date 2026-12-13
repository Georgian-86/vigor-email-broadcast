import type { PoolClient } from "pg";
import { classifyRow } from "@/lib/import/classify";
import type { TemplateVarSource } from "@/lib/template/vars";

/**
 * Task 13 (review C1/I1/I2): the one server-side gate every path that links or queues a contact
 * runs (addContactsToCampaign, setCampaignContacts, commitImport into a draft, scheduleCampaign).
 * Refuses, in this order:
 *  - suppressed: the address, its domain or a parent domain, or an unsubscribed/bounced contact;
 *  - role: a shared inbox (info@, sales@);
 *  - in_flight: a message to the contact is queued or sending anywhere on the team (other than the
 *    campaign_contacts rows in `ownRows`, e.g. the row being scheduled);
 *  - unknown_unacked: the contact's latest *attempted* message (sending, sent, drafted, unknown,
 *    newest by coalesce(claimed_at, created_at)) is 'unknown' and the caller has no acknowledgement
 *    given at or after that message was claimed (review F1: an old ack never covers a newer unknown).
 * Recently contacted is never refused (a warning in the UI).
 *
 * Must run as service role (other reps' campaigns, messages and profiles are invisible under RLS);
 * the caller authorises the actor first.
 */

export type RefusalReason = "suppressed" | "role" | "in_flight" | "unknown_unacked";

export type Refusal = {
  contactId: string;
  email: string;
  reason: RefusalReason;
  /** Rep-facing copy: what happened and what to do. */
  message: string;
  /** in_flight: who owns the campaign the contact is queued in, and its name. */
  by?: string;
  campaignName?: string;
};

export type Candidate = TemplateVarSource & {
  id: string;
  /** The latest attempted message is 'unknown' (accepted only with an acknowledgement). */
  latest_unknown: boolean;
  /** When that 'unknown' message was claimed (null unless latest_unknown). */
  latest_unknown_at: Date | null;
};

type Row = Omit<Candidate, "latest_unknown"> & {
  status: string;
  suppressed: boolean;
  busy_by: string | null;
  busy_campaign: string | null;
};

/** SQL: the status of the contact's latest attempted message (I1: cancelled/failed never hide an unknown). */
export const LATEST_ATTEMPTED_STATUS_SQL = (contactExpr: string) =>
  `(select m.status from messages m join campaign_contacts x on x.id = m.campaign_contact_id
     where x.contact_id = ${contactExpr} and m.status in ('sending', 'sent', 'drafted', 'unknown')
     order by coalesce(m.claimed_at, m.created_at) desc, m.id desc limit 1)`;

/** SQL: when the contact's latest attempted message is 'unknown', the time it was claimed; else null. */
export const LATEST_UNKNOWN_AT_SQL = (contactExpr: string) =>
  `(select case when m.status = 'unknown' then coalesce(m.claimed_at, m.created_at) end
      from messages m join campaign_contacts x on x.id = m.campaign_contact_id
     where x.contact_id = ${contactExpr} and m.status in ('sending', 'sent', 'drafted', 'unknown')
     order by coalesce(m.claimed_at, m.created_at) desc, m.id desc limit 1)`;

/** SQL: true when a suppression covers the contact's address or (parent) domain. */
export const SUPPRESSED_SQL = (emailExpr: string) =>
  `exists (
     select 1 from suppressions s
      where (s.kind = 'email' and s.value = ${emailExpr})
         or (s.kind = 'domain' and (split_part(${emailExpr}, '@', 2) = s.value
             -- parent-domain match by suffix, not LIKE ('_'/'%' are literal)
             or right(split_part(${emailExpr}, '@', 2), length(s.value) + 1) = '.' || s.value)))`;

export async function classifyCandidates(
  c: PoolClient,
  contactIds: string[],
  opts: {
    /**
     * Whether the caller holds an acknowledgement for this contact's unknown latest message, which
     * was claimed at `unknownAt`. Use `ackCovers` so an acknowledgement older than it never counts.
     */
    acked?: (contactId: string, unknownAt: Date) => boolean;
    /** campaign_contacts rows whose own queued messages do not count as in flight. */
    ownRows?: string[];
  } = {},
): Promise<{ accepted: Candidate[]; refused: Refusal[] }> {
  if (contactIds.length === 0) return { accepted: [], refused: [] };
  const { rows } = await c.query<Row>(
    `select co.id, co.email, co.first_name, co.last_name, co.company, co.domain, co.custom, co.status,
            null::jsonb as cc_vars,
            ${SUPPRESSED_SQL("co.email")} as suppressed,
            busy.by_name as busy_by, busy.campaign_name as busy_campaign,
            ${LATEST_UNKNOWN_AT_SQL("co.id")} as latest_unknown_at
       from contacts co
       left join lateral (
         select coalesce(nullif(btrim(p.full_name), ''), p.email) as by_name, ca.name as campaign_name
           from messages m
           join campaign_contacts x on x.id = m.campaign_contact_id
           join campaigns ca on ca.id = x.campaign_id
           join profiles p on p.id = ca.owner_id
          where x.contact_id = co.id and m.status in ('queued', 'sending')
            and not (x.id = any($2::uuid[]))
          order by m.created_at limit 1
       ) busy on true
      where co.id = any($1::uuid[])
      order by co.email`,
    [contactIds, opts.ownRows ?? []],
  );

  const accepted: Candidate[] = [];
  const refused: Refusal[] = [];
  for (const r of rows) {
    const latest_unknown = r.latest_unknown_at !== null;
    const refuse = (reason: RefusalReason, message: string, extra: Partial<Refusal> = {}) =>
      refused.push({ contactId: r.id, email: r.email, reason, message, ...extra });
    if (r.suppressed || r.status === "unsubscribed" || r.status === "bounced") {
      refuse("suppressed", "On the suppression list (unsubscribed, bounced or blocked). It cannot be emailed.");
    } else if (classifyRow(r.email) === "role") {
      refuse("role", "A shared inbox (info@, sales@). Campaigns only email people.");
    } else if (r.busy_by !== null) {
      refuse(
        "in_flight",
        `Already queued in "${r.busy_campaign}" by ${r.busy_by}. Wait until that email goes out, or ask them to cancel it.`,
        { by: r.busy_by, campaignName: r.busy_campaign ?? undefined },
      );
    } else if (r.latest_unknown_at !== null && !opts.acked?.(r.id, r.latest_unknown_at)) {
      refuse(
        "unknown_unacked",
        "Their last email may already have been delivered (Gmail did not confirm). Check Sent in Gmail, then confirm to add them again.",
      );
    } else {
      const { id, email, first_name, last_name, company, domain, custom, cc_vars, latest_unknown_at } = r;
      accepted.push({ id, email, first_name, last_name, company, domain, custom, cc_vars, latest_unknown, latest_unknown_at });
    }
  }
  return { accepted, refused };
}

/** Review F1: an acknowledgement covers an 'unknown' message only if given at or after its claim. */
export const ackCovers = (ackAt: Date | null | undefined, unknownAt: Date): boolean =>
  ackAt != null && ackAt.getTime() >= unknownAt.getTime();
