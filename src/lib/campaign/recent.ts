import { withService } from "@/lib/db/server";

/** Owner choice (Task 13): a contact emailed by anyone on the team this recently gets a warning. */
export const RECENT_CONTACT_DAYS = 14;
/** At most this many messages per contact come back (newest first). */
export const RECENT_MESSAGES_PER_CONTACT = 3;
/** Contacts per database round trip; longer lists are looked up in batches of this size. */
export const RECENT_LOOKUP_BATCH = 2000;

/**
 * Which messages count as "recently contacted" (Task 13 review M3): sent, drafted in Gmail (the
 * rep may have sent the draft by hand), and unknown (may have been delivered). Queued, cancelled
 * and failed messages never reached anyone and are left out.
 */
export const RECENT_KINDS = ["sent", "drafted", "unknown"] as const;
export type RecentKind = (typeof RECENT_KINDS)[number];

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

export type RecentMessage = {
  /** Internal; never sent to the browser. */
  messageId: string;
  kind: RecentKind;
  /** ISO timestamp: when it was sent, or claimed for drafted/unknown messages. */
  sentAt: string;
  daysAgo: number;
  /** The sending mailbox owner's name (their profile email when no name is set). */
  senderName: string;
  /** Internal: who owns the campaign, so callers can decide whether to link it. */
  campaignOwnerId: string;
  mailboxEmail: string;
  campaignId: string;
  campaignName: string;
  subject: string | null;
  /** The plain-text part as sent; null when purged (older than 30 days) or sent before Task 13. */
  bodyText: string | null;
};

type RecentRow = {
  contact_id: string;
  email: string;
  message_id: string;
  kind: RecentKind;
  at: Date;
  sender_name: string;
  campaign_owner_id: string;
  mailbox_email: string;
  campaign_id: string;
  campaign_name: string;
  subject: string | null;
  body_text: string | null;
};

export type RecentContact = { contactId: string; email: string; messages: RecentMessage[] };

/**
 * The one shared "recently contacted" lookup (import review, wizard, add-contacts): per contact,
 * the latest sent, drafted or unknown messages within `days`, newest first, team-wide. Service
 * role, because other reps' campaigns and profiles are invisible under RLS (an owner-approved
 * exception, see docs/02-architecture.md); callers must have authenticated the user. Contacts
 * with nothing recent are left out. Any number of ids, looked up in batches.
 */
export async function recentContacts(
  contactIds: string[],
  days: number = RECENT_CONTACT_DAYS,
  now: Date = new Date(),
): Promise<RecentContact[]> {
  const ids = [...new Set(contactIds.filter((id) => typeof id === "string" && UUID.test(id)))];
  if (ids.length === 0) return [];
  const since = new Date(now.getTime() - days * 86_400_000);
  const rows = await withService(async (c) => {
    const all: RecentRow[] = [];
    for (let i = 0; i < ids.length; i += RECENT_LOOKUP_BATCH) {
      const res = await c.query<RecentRow>(
        `select contact_id, email, message_id, kind, at, sender_name, campaign_owner_id, mailbox_email, campaign_id,
                campaign_name, subject, body_text
           from (
             select co.id as contact_id, co.email, m.id as message_id, m.status as kind,
                    coalesce(m.sent_at, m.claimed_at, m.created_at) as at,
                    coalesce(nullif(btrim(p.full_name), ''), p.email) as sender_name,
                    ca.owner_id as campaign_owner_id,
                    mb.email as mailbox_email, ca.id as campaign_id, ca.name as campaign_name,
                    m.subject, m.body_text,
                    row_number() over (
                      partition by co.id order by coalesce(m.sent_at, m.claimed_at, m.created_at) desc, m.id
                    ) as n
               from contacts co
               join campaign_contacts cc on cc.contact_id = co.id
               join messages m on m.campaign_contact_id = cc.id
               join campaigns ca on ca.id = cc.campaign_id
               join mailboxes mb on mb.id = m.mailbox_id
               join profiles p on p.id = mb.owner_id
              where co.id = any($1::uuid[]) and m.status = any($4::text[])
                and coalesce(m.sent_at, m.claimed_at, m.created_at) > $2
           ) r
          where n <= $3
          order by email, at desc`,
        [ids.slice(i, i + RECENT_LOOKUP_BATCH), since, RECENT_MESSAGES_PER_CONTACT, RECENT_KINDS],
      );
      all.push(...res.rows);
    }
    return all;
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
      kind: r.kind,
      sentAt: r.at.toISOString(),
      daysAgo: (now.getTime() - r.at.getTime()) / 86_400_000,
      senderName: r.sender_name,
      campaignOwnerId: r.campaign_owner_id,
      mailboxEmail: r.mailbox_email,
      campaignId: r.campaign_id,
      campaignName: r.campaign_name,
      subject: r.subject,
      bodyText: r.body_text,
    });
  }
  return [...byContact.values()].sort((a, b) => (a.email < b.email ? -1 : a.email > b.email ? 1 : 0));
}
