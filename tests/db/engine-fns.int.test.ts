import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { withUser } from "@/lib/db/server";
import {
  closeDb,
  createCampaignWithMessage,
  createMailbox,
  createUser,
  resetDb,
  assertTestDatabaseUrl,
} from "../helpers/db";

let pool: Pool;
let repId: string;
let mailboxId: string;

beforeEach(async () => {
  pool = await resetDb();
  repId = await createUser("rep@example.com");
  mailboxId = await createMailbox(repId);
});

afterAll(async () => {
  const { getPool } = await import("@/lib/db/server");
  await getPool().end();
  await closeDb();
});

const claim = async (mb: string) =>
  (await pool.query("select * from claim_next_message($1)", [mb])).rows[0] as {
    id: string | null;
    status: string | null;
    claimed_at: Date | null;
  };

describe("claim_next_message", () => {
  it("returns the oldest due queued row and sets status 'sending'", async () => {
    const newer = await createCampaignWithMessage({ ownerId: repId, mailboxId, dueIn: "-1 minute" });
    const older = await createCampaignWithMessage({ ownerId: repId, mailboxId, dueIn: "-1 hour" });
    const row = await claim(mailboxId);
    expect(row.id).toBe(older.messageId);
    expect(row.status).toBe("sending");
    expect(row.claimed_at).not.toBeNull();
    const ev = await pool.query("select entity_id from events where type = 'message.claimed'");
    expect(ev.rows).toEqual([{ entity_id: older.messageId }]);
    const { rows } = await pool.query("select status from messages where id = $1", [newer.messageId]);
    expect(rows[0].status).toBe("queued");
  });

  it("two concurrent claims on the same mailbox never return the same row", async () => {
    await createCampaignWithMessage({ ownerId: repId, mailboxId });
    const results = await Promise.all([claim(mailboxId), claim(mailboxId)]);
    expect(results.filter((r) => r.id !== null)).toHaveLength(1);
  });

  it("ignores rows with due_at in the future", async () => {
    await createCampaignWithMessage({ ownerId: repId, mailboxId, dueIn: "1 hour" });
    expect((await claim(mailboxId)).id).toBeNull();
    expect((await pool.query("select 1 from events where type = 'message.claimed'")).rowCount).toBe(0);
  });

  it("skips messages of paused campaigns", async () => {
    await createCampaignWithMessage({ ownerId: repId, mailboxId, campaignStatus: "paused" });
    expect((await claim(mailboxId)).id).toBeNull();
    const ok = await createCampaignWithMessage({ ownerId: repId, mailboxId, campaignStatus: "scheduled" });
    expect((await claim(mailboxId)).id).toBe(ok.messageId);
  });

  it("is not executable by authenticated users", async () => {
    await expect(
      withUser(repId, (c) => c.query("select claim_next_message($1)", [mailboxId])),
    ).rejects.toThrow(/permission denied/);
  });
});

describe("mark_stale_sending_unknown", () => {
  it("moves rows claimed > 10 min ago to 'unknown'", async () => {
    const stale = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    const fresh = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    await pool.query(
      "update messages set status='sending', claimed_at = now() - interval '11 minutes' where id = $1",
      [stale.messageId],
    );
    await pool.query("update messages set status='sending', claimed_at = now() where id = $1", [
      fresh.messageId,
    ]);
    const { rows } = await pool.query("select mark_stale_sending_unknown() as n");
    expect(rows[0].n).toBe(1);
    const s = await pool.query("select id, status from messages where id = any($1)", [
      [stale.messageId, fresh.messageId],
    ]);
    const byId = Object.fromEntries(s.rows.map((r) => [r.id, r.status]));
    expect(byId[stale.messageId]).toBe("unknown");
    expect(byId[fresh.messageId]).toBe("sending");
    const ev = await pool.query(
      "select entity_id, payload from events where type = 'message.unknown'",
    );
    expect(ev.rows).toHaveLength(1);
    expect(ev.rows[0].entity_id).toBe(stale.messageId);
    expect(ev.rows[0].payload.claimed_at).toBeTruthy();
  });
});

describe("sent_today / domain_sent_today", () => {
  it("counts sent and drafted since local midnight only", async () => {
    const a = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    const b = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    const c = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    await pool.query("update messages set status='sent', sent_at = now() where id = $1", [a.messageId]);
    await pool.query("update messages set status='drafted', sent_at = now() where id = $1", [b.messageId]);
    await pool.query("update messages set status='sent', sent_at = now() - interval '2 days' where id = $1", [
      c.messageId,
    ]);
    expect((await pool.query("select sent_today($1, 'UTC') as n", [mailboxId])).rows[0].n).toBe(2);
    expect((await pool.query("select domain_sent_today('UTC') as n")).rows[0].n).toBe(2);
  });
});

describe("constraints", () => {
  it("mailboxes.max_daily check rejects 101", async () => {
    await expect(createMailbox(repId, { maxDaily: 101 })).rejects.toThrow(/max_daily/);
  });

  it("suppressions unique(kind, value) rejects duplicate", async () => {
    const ins = () =>
      pool.query("insert into suppressions (kind, value, reason) values ('email', 'x@y.com', 'manual')");
    await ins();
    await expect(ins()).rejects.toThrow(/duplicate key/);
  });

  it("handle_new_user creates a rep profile", async () => {
    const { rows } = await pool.query("select role, email from profiles where id = $1", [repId]);
    expect(rows[0]).toEqual({ role: "rep", email: "rep@example.com" });
  });
});

describe("RLS", () => {
  it("a rep cannot see another rep's campaign via withUser", async () => {
    const other = await createUser("other@example.com");
    const otherMb = await createMailbox(other);
    const mine = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    const theirs = await createCampaignWithMessage({ ownerId: other, mailboxId: otherMb });
    const ids = await withUser(repId, async (c) =>
      (await c.query("select id from campaigns")).rows.map((r) => r.id),
    );
    expect(ids).toEqual([mine.campaignId]);
    const msgs = await withUser(repId, async (c) =>
      (await c.query("select id from messages")).rows.map((r) => r.id),
    );
    expect(msgs).toEqual([mine.messageId]);
    expect(ids).not.toContain(theirs.campaignId);
  });

  it("admin sees all campaigns", async () => {
    const other = await createUser("other@example.com");
    const otherMb = await createMailbox(other);
    const admin = await createUser("admin@example.com", "admin");
    await createCampaignWithMessage({ ownerId: repId, mailboxId });
    await createCampaignWithMessage({ ownerId: other, mailboxId: otherMb });
    const n = await withUser(admin, async (c) => (await c.query("select id from campaigns")).rowCount);
    expect(n).toBe(2);
  });

  it("a rep cannot create a campaign on another rep's mailbox", async () => {
    const other = await createUser("other@example.com");
    const otherMb = await createMailbox(other);
    await expect(
      withUser(repId, (c) =>
        c.query("insert into campaigns (owner_id, mailbox_id, name) values ($1, $2, 'x')", [repId, otherMb]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("events are insert-only for authenticated users", async () => {
    await withUser(repId, (c) =>
      c.query("insert into events (type, actor_id, entity) values ('t', $1, 'campaign')", [repId]),
    );
    await expect(
      withUser(repId, (c) => c.query("update events set type = 'x'")),
    ).rejects.toThrow(/permission denied/);
    await expect(withUser(repId, (c) => c.query("delete from events"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("a rep cannot promote themselves to admin", async () => {
    await expect(
      withUser(repId, (c) => c.query("update profiles set role = 'admin' where id = $1", [repId])),
    ).rejects.toThrow(/permission denied/);
  });
});

describe("resetDb safety", () => {
  it("refuses a database whose name does not end in _test", () => {
    expect(() => assertTestDatabaseUrl("postgresql://postgres:postgres@localhost:5432/vigor")).toThrow(
      /must end in _test/,
    );
    expect(() => assertTestDatabaseUrl("postgresql://u:p@h/vigor_test")).not.toThrow();
  });

  it("resetDb throws before connecting when TEST_DATABASE_URL targets 'vigor'", async () => {
    const prev = process.env.TEST_DATABASE_URL;
    process.env.TEST_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/vigor";
    try {
      await expect(resetDb()).rejects.toThrow(/must end in _test/);
    } finally {
      if (prev === undefined) delete process.env.TEST_DATABASE_URL;
      else process.env.TEST_DATABASE_URL = prev;
    }
  });
});
