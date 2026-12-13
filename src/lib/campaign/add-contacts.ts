import { randomUUID } from "node:crypto";
import { auditWith } from "@/lib/audit";
import { leaveUserRole, withUser } from "@/lib/db/server";
import type { CampaignStatus } from "@/lib/db/types";
import { nextWindowStart } from "@/lib/engine/pacing";
import { classifyRow } from "@/lib/import/classify";
import type { TemplateVarSource } from "@/lib/template/vars";
import { CampaignError, assertRenders, loadSendSetup, lockCampaign } from "./schedule";

/** One call adds at most this many contacts (the wizard's list limit). */
export const ADD_CONTACTS_MAX = 2000;

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

export type AddRefusalReason = "suppressed" | "role" | "in_flight" | "unknown_unacked";

export type AddRefusal = {
  contactId: string;
  email: string;
  reason: AddRefusalReason;
  /** Rep-facing copy: what happened and what to do. */
  message: string;
  /** in_flight: who owns the campaign the contact is queued in, and its name. */
  by?: string;
  campaignName?: string;
};

export type AddContactsResult = {
  /** New campaign_contacts rows. */
  added: number;
  /** Messages queued for them (0 for a draft: scheduling queues them). */
  queued: number;
  refused: AddRefusal[];
  status: CampaignStatus;
};

type Candidate = TemplateVarSource & {
  id: string;
  status: string;
  suppressed: boolean;
  busy_by: string | null;
  busy_campaign: string | null;
  latest_status: string | null;
  max_round: number | null;
};

/**
 * Task 13: adds contacts to an existing campaign (draft, scheduled, running, paused or completed;
 * never cancelled), under the campaign row lock. Each contact gets a new campaign_contacts row with
 * round = its last round in this campaign + 1 (1 if new), and, outside a draft, a step-0 message
 * built exactly as scheduleCampaign builds them (same template, window and mailbox). Existing rows
 * are untouched. Completed reopens (running, or scheduled while its start is ahead); paused stays
 * paused; draft only gets the rows.
 *
 * Refused per contact (the rest are still added): suppressed (address, a parent domain, or an
 * unsubscribed/bounced contact), a role address, a contact with a queued or sending message anywhere
 * on the team, and a contact whose latest message is 'unknown' unless `ackUnknown` (then the new
 * message records recent_contact_ack_at). Recently contacted is never refused: the UI warns.
 * The tick re-checks suppression before each send and cancels a simultaneous duplicate.
 */
export async function addContactsToCampaign(
  userId: string,
  campaignId: string,
  contactIds: string[],
  opts: { ackUnknown?: boolean; now?: Date } = {},
): Promise<AddContactsResult> {
  if (typeof campaignId !== "string" || !UUID.test(campaignId)) throw new CampaignError("not_found");
  const ids = [...new Set((Array.isArray(contactIds) ? contactIds : []).filter((v) => typeof v === "string" && UUID.test(v)))];
  if (ids.length > ADD_CONTACTS_MAX) throw new CampaignError("too_many_contacts");
  const now = opts.now ?? new Date();

  return withUser(userId, async (c) => {
    // RLS: only the owner (or an admin) sees the campaign; invisible = not found.
    const camp = await lockCampaign(c, campaignId);
    const from = camp.status as CampaignStatus;
    if (from === "cancelled") throw new CampaignError("not_addable");
    const isDraft = from === "draft";

    const tpl = isDraft ? null : await loadSendSetup(c, camp);
    let dueAt: Date | null = null;
    if (!isDraft) {
      const startFrom = camp.start_at && camp.start_at > now ? camp.start_at : now;
      try {
        dueAt = nextWindowStart(startFrom, camp);
      } catch {
        throw new CampaignError("invalid_window");
      }
    }

    // Team-wide reads: other reps' campaigns and profiles are invisible under RLS.
    await leaveUserRole(c);
    const { rows: found } = await c.query<Candidate>(
      `select co.id, co.email, co.first_name, co.last_name, co.company, co.domain, co.custom, co.status,
              null::jsonb as cc_vars,
              exists (
                select 1 from suppressions s
                 where (s.kind = 'email' and s.value = co.email)
                    or (s.kind = 'domain' and (split_part(co.email, '@', 2) = s.value
                        -- parent-domain match by suffix, not LIKE ('_'/'%' are literal)
                        or right(split_part(co.email, '@', 2), length(s.value) + 1) = '.' || s.value))
              ) as suppressed,
              busy.by_name as busy_by, busy.campaign_name as busy_campaign,
              (select m.status from messages m join campaign_contacts x on x.id = m.campaign_contact_id
                where x.contact_id = co.id order by m.created_at desc, m.id desc limit 1) as latest_status,
              (select max(round) from campaign_contacts x where x.campaign_id = $2 and x.contact_id = co.id) as max_round
         from contacts co
         left join lateral (
           select coalesce(nullif(btrim(p.full_name), ''), p.email) as by_name, ca.name as campaign_name
             from messages m
             join campaign_contacts x on x.id = m.campaign_contact_id
             join campaigns ca on ca.id = x.campaign_id
             join profiles p on p.id = ca.owner_id
            where x.contact_id = co.id and m.status in ('queued', 'sending')
            order by m.created_at limit 1
         ) busy on true
        where co.id = any($1::uuid[])
        order by co.email`,
      [ids, camp.id],
    );

    const refused: AddRefusal[] = [];
    const accepted: (Candidate & { round: number; ack: boolean })[] = [];
    for (const r of found) {
      const refuse = (reason: AddRefusalReason, message: string, extra: Partial<AddRefusal> = {}) =>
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
      } else if (r.latest_status === "unknown" && !opts.ackUnknown) {
        refuse(
          "unknown_unacked",
          "Their last email may already have been delivered (Gmail did not confirm). Check Sent in Gmail, then confirm to add them again.",
        );
      } else if (isDraft && r.max_round !== null) {
        // A draft has no messages yet: the contact is already in it, nothing to add.
        continue;
      } else {
        accepted.push({ ...r, round: (r.max_round ?? 0) + 1, ack: r.latest_status === "unknown" });
      }
    }

    let queued = 0;
    if (accepted.length) {
      const ccIds = accepted.map(() => randomUUID());
      await c.query(
        `insert into campaign_contacts (id, campaign_id, contact_id, round)
         select unnest($1::uuid[]), $2, unnest($3::uuid[]), unnest($4::int[])`,
        [ccIds, camp.id, accepted.map((a) => a.id), accepted.map((a) => a.round)],
      );
      if (tpl && dueAt) {
        // Message ids are the spintax seed, so the render check uses the seed the tick will.
        const pending = accepted.map((a, i) => ({ ...a, seed: randomUUID(), ccId: ccIds[i] }));
        assertRenders(tpl, pending);
        const res = await c.query(
          `insert into messages (id, campaign_contact_id, step_no, mailbox_id, due_at, recent_contact_ack_at)
           select unnest($1::uuid[]), unnest($2::uuid[]), 0, $3, $4, unnest($5::timestamptz[])`,
          [
            pending.map((p) => p.seed),
            pending.map((p) => p.ccId),
            camp.mailbox_id,
            dueAt,
            pending.map((p) => (p.ack ? now : null)),
          ],
        );
        queued = res.rowCount ?? 0;
      }
    }

    // Completed reopens only when something was queued. loadSendSetup already checked, as the
    // actor, that the campaign sends from its owner's mailbox.
    let to: CampaignStatus = from;
    if (from === "completed" && queued > 0) {
      to = camp.start_at && camp.start_at > now ? "scheduled" : "running";
      await c.query("update campaigns set status = $2 where id = $1", [camp.id, to]);
    }

    await auditWith(
      c,
      "campaign.contacts_added",
      "campaign",
      camp.id,
      {
        added: accepted.length,
        queued,
        refused: refused.length,
        acknowledged_unknown: accepted.filter((a) => a.ack).length,
        from,
        to,
      },
      userId,
    );
    return { added: accepted.length, queued, refused, status: to };
  });
}
