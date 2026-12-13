import { withService } from "@/lib/db/server";

/** Owner choice (Task 13): a contact emailed by anyone on the team this recently gets a warning. */
export const RECENT_CONTACT_DAYS = 14;
/** At most this many messages per contact come back (newest first). */
export const RECENT_MESSAGES_PER_CONTACT = 3;
/** One lookup covers at most this many contacts (the rest are ignored). */
export const RECENT_LOOKUP_MAX = 2000;

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

export type RecentMessage = {
  messageId: string;
  /** ISO timestamp. */
  sentAt: string;
  daysAgo: number;
  /** The sending mailbox owner's name (their profile email when no name is set), and their id. */
  senderName: string;
  senderId: string;
  mailboxEmail: string;
  campaignId: string;
  campaignName: string;
  subject: string | null;
  /** The plain-text part as sent; null when purged (older than 30 days) or sent before Task 13. */
  bodyText: string | null;
};

export type RecentContact = { contactId: string; email: string; messages: RecentMessage[] };

/**
 * The one shared "recently contacted" lookup (import review, wizard, add-contacts): per contact,
 * the latest messages with status 'sent' within `days`, newest first, team-wide. Service role,
 * because other reps' campaigns and profiles are invisible under RLS; callers must have
 * authenticated the user. Contacts with nothing recent are left out.
 */
export async function recentContacts(
  contactIds: string[],
  days: number = RECENT_CONTACT_DAYS,
  now: Date = new Date(),
): Promise<RecentContact[]> {
  const ids = [...new Set(contactIds.filter((id) => typeof id === "string" && UUID.test(id)))].slice(0, RECENT_LOOKUP_MAX);
  if (ids.length === 0) return [];
  const since = new Date(now.getTime() - days * 86_400_000);
  const rows = await withService(async (c) => {
    const res = await c.query<{
      contact_id: string;
      email: string;
      message_id: string;
      sent_at: Date;
      sender_name: string;
      sender_id: string;
      mailbox_email: string;
      campaign_id: string;
      campaign_name: string;
      subject: string | null;
      body_text: string | null;
    }>(
      `select contact_id, email, message_id, sent_at, sender_name, sender_id, mailbox_email, campaign_id, campaign_name,
              subject, body_text
         from (
           select co.id as contact_id, co.email, m.id as message_id, m.sent_at,
                  coalesce(nullif(btrim(p.full_name), ''), p.email) as sender_name, p.id as sender_id,
                  mb.email as mailbox_email, ca.id as campaign_id, ca.name as campaign_name,
                  m.subject, m.body_text,
                  row_number() over (partition by co.id order by m.sent_at desc, m.id) as n
             from contacts co
             join campaign_contacts cc on cc.contact_id = co.id
             join messages m on m.campaign_contact_id = cc.id
             join campaigns ca on ca.id = cc.campaign_id
             join mailboxes mb on mb.id = m.mailbox_id
             join profiles p on p.id = mb.owner_id
            where co.id = any($1::uuid[]) and m.status = 'sent' and m.sent_at > $2
         ) r
        where n <= $3
        order by email, sent_at desc`,
      [ids, since, RECENT_MESSAGES_PER_CONTACT],
    );
    return res.rows;
  });

  const byContact = new Map<string, RecentContact>();
  for (const r of rows) {
    let entry = byContact.get(r.contact_id);
    if (!entry) {
      entry = { contactId: r.contact_id, email: r.email, messages: [] };
      byContact.set(r.contact_id, entry);
    }
    entry.messages.push({
      messageId: r.message_id,
      sentAt: r.sent_at.toISOString(),
      daysAgo: (now.getTime() - r.sent_at.getTime()) / 86_400_000,
      senderName: r.sender_name,
      senderId: r.sender_id,
      mailboxEmail: r.mailbox_email,
      campaignId: r.campaign_id,
      campaignName: r.campaign_name,
      subject: r.subject,
      bodyText: r.body_text,
    });
  }
  return [...byContact.values()];
}
