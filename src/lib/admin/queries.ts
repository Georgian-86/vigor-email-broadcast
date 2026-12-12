import { withService } from "@/lib/db/server";
import type { MailboxAuthMode, MailboxOauthStatus, MailboxStatus, SuppressionKind, SuppressionReason } from "@/lib/db/types";

export interface MailboxRow {
  id: string;
  email: string;
  owner_email: string;
  status: MailboxStatus;
  max_daily: number;
  warmup_started_on: string | null;
  paused_reason: string | null;
  sent: number;
  auth_mode: MailboxAuthMode;
  oauth_status: MailboxOauthStatus | null;
  /** Scheduled or running campaigns on this mailbox (shown before a sign-in type change, review I2). */
  active_campaigns: number;
}

/** Admin view of every mailbox with today's count (service role: sent_today is service-only). */
export async function listMailboxes(): Promise<MailboxRow[]> {
  return withService(async (c) => {
    const { rows } = await c.query<MailboxRow>(
      `select m.id, m.email, p.email as owner_email, m.status, m.max_daily,
              m.warmup_started_on::text as warmup_started_on, m.paused_reason,
              sent_today(m.id, 'UTC') as sent, m.auth_mode, m.oauth_status,
              (select count(*)::int from campaigns c
                where c.mailbox_id = m.id and c.status in ('scheduled', 'running')) as active_campaigns
         from mailboxes m join profiles p on p.id = m.owner_id order by m.created_at`,
    );
    return rows;
  });
}

export interface OwnerOption {
  id: string;
  email: string;
}

export async function listOwners(): Promise<OwnerOption[]> {
  return withService(async (c) => (await c.query<OwnerOption>("select id, email from profiles order by email")).rows);
}

export interface SuppressionRow {
  id: string;
  created_at: Date;
  kind: SuppressionKind;
  value: string;
  reason: SuppressionReason;
}

export const PAGE_SIZE = 50;

export async function listSuppressions(
  page: number,
  search: string,
): Promise<{ rows: SuppressionRow[]; total: number }> {
  const like = `%${search.replace(/[\\%_]/g, "\\$&").toLowerCase()}%`;
  return withService(async (c) => {
    const total = (
      await c.query<{ n: number }>("select count(*)::int as n from suppressions where value like $1", [like])
    ).rows[0].n;
    const { rows } = await c.query<SuppressionRow>(
      `select id, created_at, kind, value, reason from suppressions where value like $1
        order by created_at desc, value limit $2 offset $3`,
      [like, PAGE_SIZE, Math.max(0, page - 1) * PAGE_SIZE],
    );
    return { rows, total };
  });
}
