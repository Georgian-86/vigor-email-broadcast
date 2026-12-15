import { randomUUID } from "node:crypto";
import { auditWith } from "@/lib/audit";
import { leaveUserRole, withUser } from "@/lib/db/server";
import type { CampaignStatus } from "@/lib/db/types";
import { nextWindowStart } from "@/lib/engine/pacing";
import { ackCovers, classifyCandidates, type Candidate, type Refusal, type RefusalReason } from "./candidates";
import { saveCampaignCopiesWith, type CopyInput } from "./copies";
import type { CopyRecipients } from "./copy-recipients";
import { CampaignError, assertFollowupsRender, assertRenders, loadFollowupSetup, loadSendSetup, lockCampaign } from "./schedule";

/** One call adds at most this many contacts (the wizard's list limit). */
export const ADD_CONTACTS_MAX = 2000;

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

export type AddRefusalReason = RefusalReason;
export type AddRefusal = Refusal;

export type AddContactsResult = {
  /** New campaign_contacts rows. */
  added: number;
  /** Messages queued for them (0 for a draft: scheduling queues them). */
  queued: number;
  refused: AddRefusal[];
  status: CampaignStatus;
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
 *
 * CC and BCC (owner request 2026-12-15): `copies` is this batch's CC and BCC, prefilled in the form
 * with the campaign's latest (keep, edit or clear). They become the campaign's latest and are
 * stamped on the new rows only; earlier batches keep theirs. Omitted = keep the campaign's latest.
 * A draft only saves them: scheduling stamps every row of the first batch.
 */
export async function addContactsToCampaign(
  userId: string,
  campaignId: string,
  contactIds: string[],
  opts: { ackUnknown?: boolean; now?: Date; copies?: CopyInput } = {},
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
    // Validated before anything else is written (refused = nothing added).
    let copies: CopyRecipients;
    if (opts.copies) {
      copies = await saveCampaignCopiesWith(c, camp, opts.copies, userId);
    } else {
      const cur = await c.query<CopyRecipients>("select cc, bcc from campaigns where id = $1", [camp.id]);
      copies = cur.rows[0] ?? { cc: [], bcc: [] };
    }

    const tpl = isDraft ? null : await loadSendSetup(c, camp);
    const followups = isDraft ? [] : await loadFollowupSetup(c, camp.id);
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
    const { accepted: ok, refused } = await classifyCandidates(c, ids, {
      acked: (_id, unknownAt) => opts.ackUnknown === true && ackCovers(now, unknownAt),
    });
    const rounds = new Map(
      (
        await c.query<{ contact_id: string; max_round: number }>(
          `select contact_id, max(round)::int as max_round from campaign_contacts
            where campaign_id = $1 and contact_id = any($2::uuid[]) group by contact_id`,
          [camp.id, ok.map((a) => a.id)],
        )
      ).rows.map((r) => [r.contact_id, r.max_round]),
    );
    const accepted: (Candidate & { round: number; ack: boolean })[] = [];
    for (const r of ok) {
      const max = rounds.get(r.id);
      if (isDraft && max !== undefined) {
        // A draft has no messages yet: the contact is already in it. Record the fresh acknowledgement
        // (review F1: it replaces an older one, which may predate the current unknown message).
        if (r.latest_unknown) {
          await c.query(
            "update campaign_contacts set unknown_ack_at = $3 where campaign_id = $1 and contact_id = $2",
            [camp.id, r.id, now],
          );
        }
        continue;
      }
      accepted.push({ ...r, round: (max ?? 0) + 1, ack: r.latest_unknown });
    }

    let queued = 0;
    if (accepted.length) {
      const ccIds = accepted.map(() => randomUUID());
      await c.query(
        `insert into campaign_contacts (id, campaign_id, contact_id, round, unknown_ack_at, cc, bcc)
         select unnest($1::uuid[]), $2, unnest($3::uuid[]), unnest($4::int[]), unnest($5::timestamptz[]), $6, $7`,
        [
          ccIds,
          camp.id,
          accepted.map((a) => a.id),
          accepted.map((a) => a.round),
          accepted.map((a) => (a.ack ? now : null)),
          // A draft's rows are stamped when it is scheduled (with the campaign's latest then).
          isDraft ? null : copies.cc,
          isDraft ? null : copies.bcc,
        ],
      );
      if (tpl && dueAt) {
        // Message ids are the spintax seed, so the render check uses the seed the tick will.
        const pending = accepted.map((a, i) => ({ ...a, seed: randomUUID(), ccId: ccIds[i] }));
        assertRenders(tpl, pending);
        assertFollowupsRender(followups, pending);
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
        cc: copies.cc.length,
        bcc: copies.bcc.length,
        from,
        to,
      },
      userId,
    );
    return { added: accepted.length, queued, refused, status: to };
  });
}
