import { withService } from "@/lib/db/server";
import type { MailboxStatus } from "@/lib/db/types";
import { dailyCap } from "@/lib/engine/pacing";
import { DAILY_LIMIT_TOTAL, WARMUP_HELP, warmupWeek } from "@/lib/copy/plain";
import type { Quota } from "@/components/shell/quota-card";

/**
 * Today's (UTC day, as the engine counts it) sent-vs-cap across the rep's own mailboxes,
 * or null when they have none. `sent_today` is service-only, so this reads as the service role
 * but only ever for `userId`'s own mailboxes.
 */
export async function repQuota(userId: string, now: Date = new Date()): Promise<Quota> {
  const rows = await withService(async (c) => {
    const res = await c.query<{
      status: MailboxStatus;
      max_daily: number;
      warmup_started_on: string | null;
      sent: number;
    }>(
      `select status, max_daily, warmup_started_on::text as warmup_started_on, sent_today(id, 'UTC') as sent
         from mailboxes where owner_id = $1`,
      [userId],
    );
    return res.rows;
  });
  if (!rows.length) return null;
  const status: MailboxStatus = rows.every((r) => r.status === "paused")
    ? "paused"
    : rows.some((r) => r.status === "warming")
      ? "warming"
      : "active";
  const cap = rows.reduce((n, r) => n + dailyCap(r, now), 0);
  const quota = { sent: rows.reduce((n, r) => n + r.sent, 0), cap, status };
  if (status !== "warming") return quota;
  // The "Building up" badge's help: with several mailboxes the cap is a total, as on Home.
  const help =
    rows.length > 1 ? DAILY_LIMIT_TOTAL(cap) : WARMUP_HELP(dailyCap(rows[0], now), warmupWeek(rows[0].warmup_started_on, now));
  return { ...quota, help };
}
