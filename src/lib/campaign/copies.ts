import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { withUser } from "@/lib/db/server";
import { copyProblemText, parseCopyRecipients, type CopyRecipients } from "./copy-recipients";
import { CampaignError } from "./schedule";

/**
 * CC and BCC writes (owner request 2026-12-15; see migration 0014). The addresses belong to a
 * round: campaigns.cc/bcc hold the latest ones (what the next batch starts from) and each
 * campaign_contacts row is stamped with its round's when the round is queued.
 */

export type CopyInput = { cc: string | readonly string[]; bcc: string | readonly string[] };

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/**
 * Validates `input` for the campaign (as the actor, under RLS) and saves it as the campaign's
 * latest CC and BCC. Throws CampaignError("copies_invalid") with every problem in plain words.
 * The caller holds the campaign row lock.
 */
export async function saveCampaignCopiesWith(
  c: PoolClient,
  camp: { id: string; mailbox_id: string },
  input: CopyInput,
  actorId: string,
): Promise<CopyRecipients> {
  const mb = await c.query<{ email: string }>("select email from mailboxes where id = $1", [camp.mailbox_id]);
  const parsed = parseCopyRecipients(input, mb.rows[0]?.email);
  if (!parsed.ok) throw new CampaignError("copies_invalid", parsed.problems.map(copyProblemText).join(" "));
  const { cc, bcc } = parsed.value;
  const prev = await c.query<{ cc: string[]; bcc: string[] }>(
    "update campaigns c set cc = $2, bcc = $3 from campaigns old where c.id = $1 and old.id = c.id returning old.cc, old.bcc",
    [camp.id, cc, bcc],
  );
  const before = prev.rows[0];
  if (before && (before.cc.join() !== cc.join() || before.bcc.join() !== bcc.join())) {
    // Counts only: no addresses in the audit log.
    await auditWith(c, "campaign.copies_set", "campaign", camp.id, { cc: cc.length, bcc: bcc.length }, actorId);
  }
  return parsed.value;
}

/** The wizard's CC and BCC (draft only). They apply to the first batch when it is scheduled. */
export async function setDraftCopies(userId: string, campaignId: string, input: CopyInput): Promise<CopyRecipients> {
  if (typeof campaignId !== "string" || !UUID.test(campaignId)) throw new CampaignError("not_found");
  return withUser(userId, async (c) => {
    const { rows } = await c.query<{ id: string; mailbox_id: string; status: string }>(
      "select id, mailbox_id, status from campaigns where id = $1 for update",
      [campaignId],
    );
    if (!rows[0]) throw new CampaignError("not_found");
    if (rows[0].status !== "draft") throw new CampaignError("not_draft");
    return saveCampaignCopiesWith(c, rows[0], input, userId);
  });
}
