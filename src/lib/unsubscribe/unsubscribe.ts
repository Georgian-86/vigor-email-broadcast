import { auditWith } from "@/lib/audit";
import { withService } from "@/lib/db/server";

export type UnsubscribeSource = "one_click" | "link" | "reply" | "manual";

/**
 * Suppresses the address and stops pending outreach, in one transaction. Idempotent.
 * Messages already claimed for sending ('sending') are left alone: the send-time suppression
 * re-check stops them, and touching them could break at-most-once delivery.
 */
export async function unsubscribe(email: string, source: UnsubscribeSource): Promise<void> {
  const address = email.trim().toLowerCase();
  await withService(async (c) => {
    const inserted = await c.query(
      `insert into suppressions (kind, value, reason) values ('email', $1, 'unsubscribe')
       on conflict (kind, value) do nothing returning id`,
      [address],
    );
    const contact = await c.query<{ id: string }>("select id from contacts where email = $1", [address]);
    const contactId = contact.rows[0]?.id;
    if (!contactId) return;

    await c.query(
      `update messages set status = 'cancelled'
        where status = 'queued'
          and campaign_contact_id in (select id from campaign_contacts where contact_id = $1)`,
      [contactId],
    );
    await c.query(
      "update campaign_contacts set status = 'unsubscribed' where contact_id = $1 and status = 'active'",
      [contactId],
    );
    await c.query("update contacts set status = 'unsubscribed' where id = $1", [contactId]);
    if (inserted.rowCount) await auditWith(c, "contact.unsubscribed", "contact", contactId, { source });
  });
}
