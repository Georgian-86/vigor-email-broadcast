import { randomUUID } from "node:crypto";
import { audit } from "@/lib/audit";
import { withService, withUser } from "@/lib/db/server";
import type { Row } from "./preview";

export type ImportCounts = { new: number; alreadyContacted: number; suppressed: number; invalid: number };
export type CommitResult = { saved: number; linked: number };

export class CampaignAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CampaignAccessError";
  }
}

/**
 * Saves the `new` rows of a freshly recomputed preview. `contacts` is read-only for reps under
 * RLS (admin write only), so the upsert runs as the service role. The caller must already have
 * authenticated `ownerId`; contacts are team-wide and carry no owner column.
 *
 * Existing contacts keep their status and `last_contacted_*` (set by whichever rep emailed them);
 * only empty name fields are filled in.
 */
export async function commitImport(
  rows: Row[],
  ownerId: string,
  campaignId?: string,
  counts?: ImportCounts,
): Promise<CommitResult> {
  if (rows.length === 0) return { saved: 0, linked: 0 };

  // Check campaign access first, as the rep, so a bad id saves nothing. RLS hides other reps' campaigns.
  if (campaignId) {
    const status = await withUser(ownerId, async (c) => {
      const { rows: r } = await c.query<{ status: string }>("select status from campaigns where id = $1", [campaignId]);
      return r[0]?.status;
    });
    if (!status) throw new CampaignAccessError("Campaign not found");
    if (status !== "draft") throw new CampaignAccessError("Contacts can only be added to a draft campaign");
  }

  const ids = await withService(async (c) => {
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
    return saved.map((s) => s.id);
  });

  let linked = 0;
  if (campaignId) {
    // Under RLS: campaign_contacts policy requires the campaign to be the rep's own.
    linked = await withUser(ownerId, async (c) => {
      const res = await c.query(
        "insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[]) on conflict (campaign_id, contact_id) do nothing",
        [campaignId, ids],
      );
      return res.rowCount ?? 0;
    });
  }

  await audit(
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
}
