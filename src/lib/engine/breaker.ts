import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";

/**
 * Circuit breaker (PRD R9c, Phase 2 plan S10). Evaluated after each mailbox's sync.
 *
 * Sends = this mailbox's `status='sent'` messages after `breaker_reset_at`. `unknown` and
 * `drafted` are left out: counting them would dilute the rate, which fails open. Bounces =
 * `bounced_at` set on any of the mailbox's messages in the same window, whatever their status.
 * While fewer than 50 sends exist, the 3-of-50 window is everything since the reset.
 */
export const BREAKER_WINDOW_SENDS = 50;
export const BREAKER_WINDOW_BOUNCES = 3;
export const BREAKER_RATE_MIN_SENDS = 30;
export const BREAKER_RATE = 0.03;

export type BreakerReason = "breaker:3_of_50" | "breaker:rate_7d";

/** Pure rule, for tests and the admin page. */
export function breakerVerdict(a: {
  bouncesInLast50: number;
  sends7d: number;
  bounces7d: number;
}): BreakerReason | null {
  if (a.bouncesInLast50 >= BREAKER_WINDOW_BOUNCES) return "breaker:3_of_50";
  if (a.sends7d >= BREAKER_RATE_MIN_SENDS && a.bounces7d / a.sends7d > BREAKER_RATE) return "breaker:rate_7d";
  return null;
}

/** Evaluates and, on a trip, pauses the mailbox (once) with an audit event. Returns the reason. */
export async function evaluateBreaker(c: PoolClient, mailboxId: string): Promise<BreakerReason | null> {
  const { rows } = await c.query<{ bounces_last50: number; sends_7d: number; bounces_7d: number }>(
    `with mb as (select coalesce(breaker_reset_at, '-infinity'::timestamptz) as reset from mailboxes where id = $1),
          last50 as (
            select sent_at from messages, mb
             where mailbox_id = $1 and status = 'sent' and sent_at > mb.reset
             order by sent_at desc limit ${BREAKER_WINDOW_SENDS}
          ),
          -- Until 50 sends exist, every bounce since the reset counts. Otherwise a mailbox with
          -- only drafted or unknown rows (draft-mode campaigns) could never trip.
          since as (select case when count(*) < ${BREAKER_WINDOW_SENDS} then '-infinity'::timestamptz else min(sent_at) end as t from last50)
     select
       (select count(*)::int from messages, mb, since
         where mailbox_id = $1 and bounced_at is not null
           and coalesce(sent_at, claimed_at) >= since.t and coalesce(sent_at, claimed_at) > mb.reset) as bounces_last50,
       (select count(*)::int from messages, mb
         where mailbox_id = $1 and status = 'sent' and sent_at > greatest(mb.reset, now() - interval '7 days')) as sends_7d,
       (select count(*)::int from messages, mb
         where mailbox_id = $1 and bounced_at is not null
           and coalesce(sent_at, claimed_at) > greatest(mb.reset, now() - interval '7 days')) as bounces_7d`,
    [mailboxId],
  );
  const r = rows[0];
  const reason = breakerVerdict({ bouncesInLast50: r.bounces_last50, sends7d: r.sends_7d, bounces7d: r.bounces_7d });
  if (!reason) return null;
  const tripped = await c.query(
    "update mailboxes set status = 'paused', paused_reason = $2 where id = $1 and status <> 'paused'",
    [mailboxId, reason],
  );
  if (tripped.rowCount) {
    await auditWith(c, "mailbox.breaker_tripped", "mailbox", mailboxId, {
      reason,
      bounces_last50: r.bounces_last50,
      sends_7d: r.sends_7d,
      bounces_7d: r.bounces_7d,
    });
  }
  return tripped.rowCount ? reason : null;
}
