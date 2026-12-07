import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { AuthUser } from "@/lib/auth/require";
import { AdminValidationError, setMailboxStatus } from "@/lib/admin/mailboxes";
import { breakerVerdict, evaluateBreaker } from "@/lib/engine/breaker";
import { withService } from "@/lib/db/server";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let ownerId: string;
let mailboxId: string;
let admin: AuthUser;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

/** n sent messages for the mailbox, `ago` minutes apart going back; the first `bounced` carry bounced_at. */
async function sends(n: number, opts: { bounced?: number; status?: string; agoStart?: number } = {}) {
  for (let i = 0; i < n; i++) {
    const c = await createCampaignWithMessage({ ownerId, mailboxId });
    await pool.query(
      `update messages set status = $2, sent_at = now() - make_interval(mins => $3), claimed_at = now() - make_interval(mins => $3),
         bounced_at = case when $4 then now() else null end where id = $1`,
      [c.messageId, opts.status ?? "sent", (opts.agoStart ?? 0) + i, i < (opts.bounced ?? 0)],
    );
  }
}
const mb = async () =>
  (await q<{ status: string; paused_reason: string | null; breaker_reset_at: Date | null }>(
    "select status, paused_reason, breaker_reset_at from mailboxes where id = $1",
    [mailboxId],
  ))[0];
const evaluate = () => withService((c) => evaluateBreaker(c, mailboxId));

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});
beforeEach(async () => {
  await pool.query(
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  ownerId = await createUser("rep@vigor.test");
  admin = { id: await createUser("boss@vigor.test", "admin"), email: "boss@vigor.test", role: "admin" };
  mailboxId = await createMailbox(ownerId, { email: "rita@vigor.test", status: "active" });
});

describe("breakerVerdict", () => {
  it.each([
    [{ bouncesInLast50: 3, sends7d: 50, bounces7d: 3 }, "breaker:3_of_50"],
    [{ bouncesInLast50: 2, sends7d: 30, bounces7d: 1 }, "breaker:rate_7d"], // 3.3% > 3%
    [{ bouncesInLast50: 1, sends7d: 34, bounces7d: 1 }, null], // 2.9%
    [{ bouncesInLast50: 2, sends7d: 70, bounces7d: 2 }, null], // 2.9%
    [{ bouncesInLast50: 2, sends7d: 30, bounces7d: 2 }, "breaker:rate_7d"],
    [{ bouncesInLast50: 1, sends7d: 29, bounces7d: 2 }, null],
  ])("%j -> %s", (a, want) => {
    expect(breakerVerdict(a)).toBe(want);
  });
});

describe("evaluateBreaker", () => {
  it("3 hard bounces in the last 50 sends pauses the mailbox once, with an event", async () => {
    await sends(10, { bounced: 3 });
    expect(await evaluate()).toBe("breaker:3_of_50");
    expect(await mb()).toMatchObject({ status: "paused", paused_reason: "breaker:3_of_50" });
    expect(await evaluate()).toBeNull();
    const ev = await q<{ payload: Record<string, unknown> }>("select payload from events where type = 'mailbox.breaker_tripped'");
    expect(ev).toHaveLength(1);
    expect(ev[0].payload).toMatchObject({ reason: "breaker:3_of_50", bounces_last50: 3 });
  });

  it.each(["drafted", "unknown"])("3 bounces on %s rows trip even with no 'sent' rows at all", async (status) => {
    await sends(3, { bounced: 3, status });
    expect(await evaluate()).toBe("breaker:3_of_50");
  });

  it("with fewer than 50 sends, every bounce since the last reset counts", async () => {
    await sends(5);
    await sends(3, { bounced: 3, status: "unknown", agoStart: 60 });
    expect(await evaluate()).toBe("breaker:3_of_50");
  });

  it("bounces older than the last 50 sends do not count toward 3-of-50", async () => {
    await sends(50, { agoStart: 0 });
    // Older than both windows: before the last 50 sends and more than 7 days ago.
    await sends(3, { bounced: 3, agoStart: 8 * 24 * 60 });
    expect(await evaluate()).toBeNull();
    expect((await mb()).status).toBe("active");
  });

  it("unknown and drafted messages are not in the denominator (no dilution)", async () => {
    await sends(30, { bounced: 2 });
    await sends(200, { status: "unknown", agoStart: 40 });
    await sends(200, { status: "drafted", agoStart: 300 });
    // 2/30 = 6.7% over 7 days: trips on the rate rule whatever the unknown/drafted volume.
    expect(await evaluate()).toBe("breaker:rate_7d");
  });

  it("an admin unpause resets the window: old bounces cannot trip it again", async () => {
    await sends(5, { bounced: 3 });
    await evaluate();
    await setMailboxStatus(admin, mailboxId, { status: "active", reason: "List cleaned, bounces were a stale import" });
    expect(await mb()).toMatchObject({ status: "active", paused_reason: null });
    expect((await mb()).breaker_reset_at).not.toBeNull();
    expect(await evaluate()).toBeNull();
  });
});

describe("setMailboxStatus", () => {
  it("rep is forbidden", async () => {
    const rep: AuthUser = { id: ownerId, email: "rep@vigor.test", role: "rep" };
    await expect(setMailboxStatus(rep, mailboxId, { status: "paused", reason: "x".repeat(10) })).rejects.toMatchObject({ status: 403 });
  });

  it("a reason is required and may not hold an address", async () => {
    await expect(setMailboxStatus(admin, mailboxId, { status: "paused", reason: "  " })).rejects.toBeInstanceOf(AdminValidationError);
    await expect(setMailboxStatus(admin, mailboxId, { status: "paused", reason: "asked by a@b.com" })).rejects.toBeInstanceOf(
      AdminValidationError,
    );
  });

  it("manual pause records paused_reason 'manual' and audits from/to/reason with the actor", async () => {
    await setMailboxStatus(admin, mailboxId, { status: "paused", reason: "Rep on leave this week" });
    expect(await mb()).toMatchObject({ status: "paused", paused_reason: "manual" });
    const [ev] = await q<{ actor_id: string; payload: Record<string, unknown> }>(
      "select actor_id, payload from events where type = 'mailbox.status_changed'",
    );
    expect(ev).toEqual({ actor_id: admin.id, payload: { from: "active", to: "paused", reason: "Rep on leave this week" } });
  });

  it("unpausing a manually paused mailbox does not reset the breaker window", async () => {
    await setMailboxStatus(admin, mailboxId, { status: "paused", reason: "Rep on leave this week" });
    await setMailboxStatus(admin, mailboxId, { status: "warming", reason: "Back from leave" });
    expect(await mb()).toMatchObject({ status: "warming", breaker_reset_at: null });
  });
});
