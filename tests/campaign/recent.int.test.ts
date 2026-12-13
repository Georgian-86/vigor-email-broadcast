import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { RECENT_CONTACT_DAYS, recentContacts } from "@/lib/campaign/recent";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let rita: string;
let bob: string;
let ritaMb: string;
let bobMb: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

let seq = 0;
async function contact(email = `p${seq++}@prospect.example`): Promise<string> {
  return (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [email]))[0].id;
}

/** One campaign row per call; a message to `contactId` with the given status and age. */
async function message(opts: {
  owner: string;
  mailbox: string;
  contactId: string;
  status?: string;
  sentDaysAgo?: number | null;
  subject?: string;
  body?: string | null;
  campaignName?: string;
}) {
  const [camp] = await q<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', 'running') returning id",
    [opts.owner, opts.mailbox, opts.campaignName ?? `Camp ${seq++}`],
  );
  const [cc] = await q<{ id: string }>(
    "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
    [camp.id, opts.contactId],
  );
  const sentAt = opts.sentDaysAgo === null || opts.sentDaysAgo === undefined ? null : new Date(Date.now() - opts.sentDaysAgo * 86_400_000);
  const [m] = await q<{ id: string }>(
    `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, subject, body_text)
     values ($1, 0, $2, now(), $3, $4, $5, $6) returning id`,
    [cc.id, opts.mailbox, opts.status ?? "sent", sentAt, opts.subject ?? "Hello", opts.body === undefined ? "Hi there" : opts.body],
  );
  return { campaignId: camp.id, messageId: m.id };
}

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
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns;
     delete from contacts; delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rita = await createUser("rita@vigor.test");
  bob = await createUser("bob@vigor.test");
  await pool.query("update profiles set full_name = 'Rita Rep' where id = $1", [rita]);
  await pool.query("update profiles set full_name = '' where id = $1", [bob]);
  ritaMb = await createMailbox(rita, { email: "rita@vigor.test" });
  bobMb = await createMailbox(bob, { email: "bob@vigor.test" });
});

describe("recentContacts", () => {
  it("defaults to a 14-day window", () => {
    expect(RECENT_CONTACT_DAYS).toBe(14);
  });

  it("returns the sent messages within the window, newest first, with sender, campaign, subject and body", async () => {
    const co = await contact("asha@acme.example");
    const old = await message({ owner: rita, mailbox: ritaMb, contactId: co, sentDaysAgo: 10, subject: "First", campaignName: "Q1" });
    const recent = await message({
      owner: bob,
      mailbox: bobMb,
      contactId: co,
      sentDaysAgo: 2,
      subject: "Second",
      body: "Hi Asha,\n<b>not html</b>",
      campaignName: "Q2",
    });
    const res = await recentContacts([co]);
    expect(res).toHaveLength(1);
    expect(res[0]).toMatchObject({ contactId: co, email: "asha@acme.example" });
    expect(res[0].messages.map((m) => m.messageId)).toEqual([recent.messageId, old.messageId]);
    expect(res[0].messages[0]).toMatchObject({
      senderName: "bob@vigor.test", // blank full_name falls back to the profile email
      mailboxEmail: "bob@vigor.test",
      campaignId: recent.campaignId,
      campaignName: "Q2",
      subject: "Second",
      bodyText: "Hi Asha,\n<b>not html</b>",
    });
    expect(res[0].messages[1]).toMatchObject({ senderName: "Rita Rep", campaignName: "Q1", subject: "First" });
    expect(Math.round(res[0].messages[0].daysAgo)).toBe(2);
    expect(typeof res[0].messages[0].sentAt).toBe("string");
  });

  it("respects the window boundary", async () => {
    const inside = await contact();
    const outside = await contact();
    await message({ owner: rita, mailbox: ritaMb, contactId: inside, sentDaysAgo: 13.9 });
    await message({ owner: rita, mailbox: ritaMb, contactId: outside, sentDaysAgo: 14.1 });
    const res = await recentContacts([inside, outside]);
    expect(res.map((r) => r.contactId)).toEqual([inside]);
    const wider = await recentContacts([inside, outside], 30);
    expect(wider.map((r) => r.contactId).sort()).toEqual([inside, outside].sort());
  });

  it("M3: counts sent, drafted and unknown (with their kind), never queued, sending, failed or cancelled", async () => {
    const co = await contact();
    for (const status of ["queued", "sending", "failed", "cancelled"]) {
      await message({ owner: rita, mailbox: ritaMb, contactId: co, status, sentDaysAgo: null });
    }
    expect(await recentContacts([co])).toEqual([]);

    const drafted = await message({ owner: rita, mailbox: ritaMb, contactId: co, status: "drafted", sentDaysAgo: 3 });
    const unknown = await message({ owner: bob, mailbox: bobMb, contactId: co, status: "unknown", sentDaysAgo: null });
    await q("update messages set claimed_at = now() - interval '1 day' where id = $1", [unknown.messageId]);
    const [res] = await recentContacts([co]);
    expect(res.messages.map((m) => [m.messageId, m.kind, Math.round(m.daysAgo)])).toEqual([
      [unknown.messageId, "unknown", 1],
      [drafted.messageId, "drafted", 3],
    ]);
    expect(res.messages[0].campaignOwnerId).toBe(bob);
  });

  it("I3: looks up any number of ids in batches instead of truncating", async () => {
    const ids = (
      await q<{ id: string }>(
        "insert into contacts (email) select 'bulk' || g || '@prospect.example' from generate_series(1, 4500) g returning id",
      )
    ).map((r) => r.id);
    const last = ids[ids.length - 1];
    const first = ids[0];
    await message({ owner: rita, mailbox: ritaMb, contactId: first, sentDaysAgo: 1 });
    await message({ owner: rita, mailbox: ritaMb, contactId: last, sentDaysAgo: 1 });
    const res = await recentContacts(ids);
    expect(res.map((r) => r.contactId).sort()).toEqual([first, last].sort());
  });

  it("returns a null body when it was purged, and nothing for unknown ids or an empty list", async () => {
    const co = await contact();
    await message({ owner: rita, mailbox: ritaMb, contactId: co, sentDaysAgo: 1, body: null });
    const res = await recentContacts([co, "00000000-0000-4000-8000-000000000000", "not-a-uuid"]);
    expect(res).toHaveLength(1);
    expect(res[0].messages[0].bodyText).toBeNull();
    expect(await recentContacts([])).toEqual([]);
  });
});
