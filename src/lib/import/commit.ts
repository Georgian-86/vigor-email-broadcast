import { randomUUID } from "node:crypto";
import { auditWith } from "@/lib/audit";
import { ADD_CONTACTS_MAX } from "@/lib/campaign/add-contacts";
import { classifyCandidates, type Refusal } from "@/lib/campaign/candidates";
import { withService } from "@/lib/db/server";
import type { Row } from "./preview";

export type ImportCounts = {
  new: number;
  /** Rows among `new` that someone on the team emailed in the last 14 days (a warning only). */
  recentlyContacted: number;
  suppressed: number;
  invalid: number;
};
export type CommitResult = {
  saved: number;
  linked: number;
  /**
   * Task 13: the campaign is past draft (scheduled, running, paused or completed), so the contacts
   * were saved but not linked. Their ids, for addContactsToCampaign (rounds, messages, refusals).
   */
  pendingAdd?: string[];
  /** Draft link: contacts saved but not linked (shared classifier; no acknowledgement here). */
  refused?: Refusal[];
};

export class CampaignAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampaignAccessError";
  }
}

/**
 * Saves the `new` rows of a freshly recomputed preview, all in one service-role transaction:
 * campaign check, contacts upsert, campaign link and audit row commit together or not at all.
 * `contacts` is read-only for reps under RLS (admin write only), so the caller must already have
 * authenticated `ownerId`; contacts are team-wide and carry no owner column.
 *
 * Existing contacts keep their status and `last_contacted_*` (set by whichever rep emailed them);
 * only empty name fields are filled in.
 *
 * With a campaign, it must be owned by `ownerId` (admins included). A draft is linked here; the row
 * is locked `for share` until commit, so it cannot be scheduled between the check and the link. A
 * scheduled, running, paused or completed campaign is not linked here: the saved ids come back in
 * `pendingAdd` for addContactsToCampaign. A cancelled campaign refuses.
 */
export async function commitImport(
  rows: Row[],
  ownerId: string,
  campaignId?: string,
  counts?: ImportCounts,
): Promise<CommitResult> {
  if (rows.length === 0) return { saved: 0, linked: 0 };

  return withService(async (c) => {
    let campaignStatus: string | undefined;
    if (campaignId) {
      const { rows: found } = await c.query<{ status: string }>(
        "select status from campaigns where id = $1 and owner_id = $2 for share",
        [campaignId, ownerId],
      );
      if (!found[0])
        throw new CampaignAccessError(
          "Campaign not found, so nothing was saved. Import without a campaign, or open one of your own campaigns.",
        );
      campaignStatus = found[0].status;
      if (found[0].status === "cancelled") {
        throw new CampaignAccessError(
          "This campaign was cancelled, so nothing was saved. Import without a campaign, or start a new one.",
        );
      }
      // Review I3: a live campaign takes at most ADD_CONTACTS_MAX per add; refuse before saving.
      if (found[0].status !== "draft" && rows.length > ADD_CONTACTS_MAX) {
        throw new CampaignAccessError(
          `This file has ${rows.length} contacts to add, more than the ${ADD_CONTACTS_MAX.toLocaleString("en-US")} a campaign takes at once, so nothing was saved. Split the file and import the parts one at a time.`,
        );
      }
    }

    const { rows: saved } = await c.query<{ id: string }>(
      `insert into contacts (email, first_name, last_name, company, domain)
       select * from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[])
       on conflict (email) do update set
         first_name = coalesce(contacts.first_name, excluded.first_name),
         last_name  = coalesce(contacts.last_name, excluded.last_name),
         company    = coalesce(contacts.company, excluded.company),
         domain     = coalesce(contacts.domain, excluded.domain)
       returning id`,
      [
        rows.map((r) => r.email),
        rows.map((r) => r.first_name),
        rows.map((r) => r.last_name),
        rows.map((r) => r.company),
        rows.map((r) => r.email.split("@")[1]),
      ],
    );
    const ids = saved.map((s) => s.id);

    let linked = 0;
    let refused: Refusal[] | undefined;
    const pendingAdd = campaignId && campaignStatus !== "draft" ? ids : undefined;
    if (campaignId && !pendingAdd) {
      // Review C1: the same gate as every other queueing path. An import never acknowledges an
      // unknown delivery; the rep can add those from the wizard with the checkbox.
      const cls = await classifyCandidates(c, ids);
      refused = cls.refused;
      const res = await c.query(
        "insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[]) on conflict (campaign_id, contact_id, round) do nothing",
        [campaignId, cls.accepted.map((a) => a.id)],
      );
      linked = res.rowCount ?? 0;
    }

    await auditWith(
      c,
      "contacts.imported",
      "contacts",
      randomUUID(), // import batch id; the events table has no natural entity row for a batch
      {
        saved: ids.length,
        linked,
        ...(counts && {
          new: counts.new,
          recently_contacted: counts.recentlyContacted,
          suppressed: counts.suppressed,
          invalid: counts.invalid,
        }),
        campaign_id: campaignId ?? null,
      },
      ownerId,
    );
    return { saved: ids.length, linked, ...(pendingAdd ? { pendingAdd } : {}), ...(refused?.length ? { refused } : {}) };
  });
}
