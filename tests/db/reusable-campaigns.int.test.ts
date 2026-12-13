import { readFileSync } from "node:fs";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let owner: string;
let mailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  await closeDb();
});
beforeEach(async () => {
  await pool.query(
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns;
     delete from contacts; delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  owner = await createUser("rep@vigor.test");
  mailbox = await createMailbox(owner);
});

describe("0011 reusable campaigns", () => {
  it("a contact can be in a campaign once per round", async () => {
    const s = await createCampaignWithMessage({ ownerId: owner, mailboxId: mailbox });
    expect((await q<{ round: number }>("select round from campaign_contacts where id = $1", [s.campaignContactId]))[0].round).toBe(1);
    await expect(
      q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [s.campaignId, s.contactId]),
    ).rejects.toMatchObject({ code: "23505" });
    await q("insert into campaign_contacts (campaign_id, contact_id, round) values ($1, $2, 2)", [s.campaignId, s.contactId]);
    await expect(
      q("insert into campaign_contacts (campaign_id, contact_id, round) values ($1, $2, 0)", [s.campaignId, s.contactId]),
    ).rejects.toMatchObject({ code: "23514" });
  });

  it("messages gain body_text and recent_contact_ack_at (both nullable)", async () => {
    const s = await createCampaignWithMessage({ ownerId: owner, mailboxId: mailbox });
    const [m] = await q<{ body_text: string | null; recent_contact_ack_at: Date | null }>(
      "select body_text, recent_contact_ack_at from messages where id = $1",
      [s.messageId],
    );
    expect(m).toEqual({ body_text: null, recent_contact_ack_at: null });
  });

  it("purge_message_bodies clears bodies older than 30 days (sent_at, else claimed_at, else created_at)", async () => {
    const mk = async (sql: string) => {
      const s = await createCampaignWithMessage({ ownerId: owner, mailboxId: mailbox });
      await q(`update messages set body_text = 'Hi', ${sql} where id = $1`, [s.messageId]);
      return s.messageId;
    };
    const oldSent = await mk("status = 'sent', sent_at = now() - interval '31 days'");
    const newSent = await mk("status = 'sent', sent_at = now() - interval '29 days', created_at = now() - interval '60 days'");
    const oldClaimed = await mk("status = 'unknown', claimed_at = now() - interval '40 days'");
    const oldCreated = await mk("status = 'failed', created_at = now() - interval '45 days'");
    const fresh = await mk("status = 'sending', claimed_at = now()");
    const [{ n }] = await q<{ n: number }>("select purge_message_bodies() as n");
    expect(n).toBe(3);
    const bodies = Object.fromEntries(
      (await q<{ id: string; body_text: string | null }>("select id, body_text from messages")).map((r) => [r.id, r.body_text]),
    );
    expect(bodies[oldSent]).toBeNull();
    expect(bodies[oldClaimed]).toBeNull();
    expect(bodies[oldCreated]).toBeNull();
    expect(bodies[newSent]).toBe("Hi");
    expect(bodies[fresh]).toBe("Hi");
    expect((await q<{ n: number }>("select purge_message_bodies() as n"))[0].n).toBe(0);
  });

  it("purge_message_bodies is service-role only", async () => {
    const grants = await q<{ grantee: string }>(
      `select grantee from information_schema.routine_privileges
        where routine_name = 'purge_message_bodies' and privilege_type = 'EXECUTE'`,
    );
    const who = grants.map((g) => g.grantee);
    expect(who).toContain("service_role");
    expect(who).not.toContain("authenticated");
    expect(who).not.toContain("anon");
    expect(who).not.toContain("PUBLIC");
  });

  it("schedules the daily purge behind the same cron guard as 0010, and is re-runnable", async () => {
    const sql = readFileSync(path.resolve(__dirname, "../../supabase/migrations/0011_reusable_campaigns.sql"), "utf8");
    expect(sql).toContain("pg_available_extensions where name = 'pg_cron'");
    expect(sql).toContain("nspname = 'vault'");
    expect(sql).toMatch(/cron\.schedule\(\s*'purge-message-bodies'/);
    expect(sql).toContain("select purge_message_bodies()");
    await pool.query(sql); // no cron here: the guard skips it, and the rest is idempotent
  });
});
