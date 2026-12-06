import { randomUUID } from "node:crypto";
import { auditWith } from "@/lib/audit";
import { withService } from "@/lib/db/server";
import type { Row } from "./preview";

export type ImportCounts = {
  new: number;
  alreadyContacted: number;
  suppressed: number;
  invalid: number;
};
export type CommitResult = { saved: number; linked: number };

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
 * With a campaign, it must be a draft owned by `ownerId` (admins included). The row is locked
 * `for share` until commit, so it cannot be scheduled between the check and the link.
 */
export async function commitImport(
  rows: Row[],
  ownerId: string,
  campaignId?: string,
  counts?: ImportCounts,
): Promise<CommitResult> {
  if (rows.length === 0) return { saved: 0, linked: 0 };

  return withService(async (c) => {
    if (campaignId) {
      const { rows: found } = await c.query<{ status: string }>(
        "select status from campaigns where id = $1 and owner_id = $2 for share",
        [campaignId, ownerId],
      );
      if (!found[0])
        throw new CampaignAccessError(
          "Campaign not found, so nothing was saved. Import without a campaign, or open one of your own drafts.",
        );
      if (found[0].status !== "draft") {
        throw new CampaignAccessError(
          "This campaign is no longer a draft, so nothing was saved. Import without a campaign, or start a new draft.",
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
    if (campaignId) {
      const res = await c.query(
        "insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[]) on conflict (campaign_id, contact_id) do nothing",
        [campaignId, ids],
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
          already_contacted: counts.alreadyContacted,
          suppressed: counts.suppressed,
          invalid: counts.invalid,
        }),
        campaign_id: campaignId ?? null,
      },
      ownerId,
    );
    return { saved: ids.length, linked };
  });
}
