import { auditWith } from "@/lib/audit";
import type { PoolClient } from "pg";
import { withService } from "@/lib/db/server";

export type UnsubscribeSource = "one_click" | "link" | "reply" | "manual";

/**
 * Suppresses the address and stops pending outreach, in one transaction. Idempotent.
 * Messages already claimed for sending ('sending') are left alone: the send-time suppression
 * re-check stops them, and touching them could break at-most-once delivery.
 */
export async function unsubscribe(email: string, source: UnsubscribeSource): Promise<void> {
  await withService((c) => unsubscribeWith(c, email, source));
}

/**
 * The same, in the caller's transaction (the reply/bounce sync). Contact status precedence
 * (Phase 2 S7): unsubscribed > bounced > replied > contacted > new, so an unsubscribe overrides a
 * bounce.
 */
export async function unsubscribeWith(c: PoolClient, email: string, source: UnsubscribeSource): Promise<void> {
  const address = email.trim().toLowerCase();
  const inserted = await c.query(
    `insert into suppressions (kind, value, reason) values ('email', $1, 'unsubscribe')
     on conflict (kind, value) do nothing returning id`,
    [address],
  );
  const contact = await c.query<{ id: string }>("select id from contacts where email = $1", [address]);
  const contactId = contact.rows[0]?.id;
  if (!contactId) return;

  await c.query(
    `update messages set status = 'cancelled', error = 'unsubscribed'
      where status = 'queued'
        and campaign_contact_id in (select id from campaign_contacts where contact_id = $1)`,
    [contactId],
  );
  await c.query(
    // Only active ones: a campaign contact's replied/bounced outcome is kept for metrics.
    "update campaign_contacts set status = 'unsubscribed' where contact_id = $1 and status = 'active'",
    [contactId],
  );
  await c.query("update contacts set status = 'unsubscribed' where id = $1", [contactId]);
  if (inserted.rowCount) await auditWith(c, "contact.unsubscribed", "contact", contactId, { source });
}
