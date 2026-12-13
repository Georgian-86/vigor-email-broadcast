import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addContactsToCampaign, ADD_CONTACTS_MAX } from "@/lib/campaign/add-contacts";
import { CampaignError, UnresolvedPlaceholders } from "@/lib/campaign/schedule";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

let pool: Pool;
let rep: string;
let otherRep: string;
let mailbox: string;
let otherMailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

let seq = 0;
async function contact(opts: { email?: string; first_name?: string | null; status?: string } = {}): Promise<string> {
  const [co] = await q<{ id: string }>(
    "insert into contacts (email, first_name, company, status) values ($1, $2, 'Halyard', $3) returning id",
    [
      opts.email ?? `p${seq++}@prospect-${seq}.example`,
      opts.first_name === undefined ? "ines" : opts.first_name,
      opts.status ?? "new",
    ],
  );
  return co.id;
}

/** A campaign with a step-0 template; `contacts` linked as round 1, each with a sent message. */
async function campaign(
  opts: { owner?: string; mailboxId?: string; status?: string; startAt?: Date | null; contacts?: string[]; text?: string } = {},
) {
  const owner = opts.owner ?? rep;
  const mb = opts.mailboxId ?? mailbox;
  const [c] = await q<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, $3, 'send', 'draft', 'UTC', '00:00', '23:59:59', $4, $5) returning id`,
    [owner, mb, `Camp ${seq++}`, ALL_DAYS, opts.startAt === undefined ? null : opts.startAt],
  );
  const [t] = await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, 'Intro', 'Hello {{first_name}}', $2) returning id",
    [owner, opts.text ?? "Hi {{first_name}}, a note about {{company}}."],
  );
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c.id, t.id]);
  // Step 0 is locked outside draft (0013): add it first, then set the status.
  await q("update campaigns set status = $2 where id = $1", [c.id, opts.status ?? "completed"]);
  for (const co of opts.contacts ?? []) {
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [c.id, co],
    );
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at) values ($1, 0, $2, now(), 'sent', now() - interval '2 days')",
      [cc.id, mb],
    );
  }
  return c.id;
}

const rows = (campaignId: string) =>
  q<{ contact_id: string; round: number; message_id: string | null; mstatus: string | null; ack: Date | null; due_at: Date | null }>(
    `select cc.contact_id, cc.round, m.id as message_id, m.status as mstatus, m.recent_contact_ack_at as ack, m.due_at
       from campaign_contacts cc left join messages m on m.campaign_contact_id = cc.id
      where cc.campaign_id = $1 order by cc.created_at, cc.round`,
    [campaignId],
  );
const status = async (id: string) => (await q<{ status: string }>("select status from campaigns where id = $1", [id]))[0].status;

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
    `delete from events; delete from suppressions; delete from messages; delete from campaign_contacts;
     delete from campaigns; delete from templates; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rep@vigor.test");
  otherRep = await createUser("bob@vigor.test");
  await pool.query("update profiles set full_name = 'Bob Rep' where id = $1", [otherRep]);
  mailbox = await createMailbox(rep, { email: "rep@vigor.test" });
  otherMailbox = await createMailbox(otherRep, { email: "bob@vigor.test" });
});

describe("addContactsToCampaign", () => {
  it("reopens a completed campaign and queues messages only for the new rows", async () => {
    const old = await contact();
    const id = await campaign({ contacts: [old] });
    const a = await contact();
    const b = await contact();
    const res = await addContactsToCampaign(rep, id, [a, b]);
    expect(res).toMatchObject({ added: 2, queued: 2, refused: [], status: "running" });
    expect(await status(id)).toBe("running");
    const r = await rows(id);
    expect(r).toHaveLength(3);
    expect(r[0]).toMatchObject({ contact_id: old, round: 1, mstatus: "sent" });
    expect(r.slice(1).map((x) => [x.round, x.mstatus])).toEqual([
      [1, "queued"],
      [1, "queued"],
    ]);
    const ev = await q<{ payload: Record<string, unknown> }>("select payload from events where type = 'campaign.contacts_added'");
    expect(ev[0].payload).toMatchObject({ added: 2, queued: 2, refused: 0, from: "completed", to: "running" });
  });

  it("a completed campaign whose start is still ahead becomes scheduled; due_at follows the start", async () => {
    const start = new Date(Date.now() + 3 * 86_400_000);
    const id = await campaign({ startAt: start });
    const res = await addContactsToCampaign(rep, id, [await contact()]);
    expect(res.status).toBe("scheduled");
    expect((await rows(id))[0].due_at!.getTime()).toBeGreaterThanOrEqual(start.getTime() - 1000);
  });

  it("paused stays paused (messages queued for resume); running and scheduled keep their status", async () => {
    for (const s of ["paused", "running", "scheduled"]) {
      const id = await campaign({ status: s });
      const res = await addContactsToCampaign(rep, id, [await contact()]);
      expect(res).toMatchObject({ added: 1, queued: 1, status: s });
      expect(await status(id)).toBe(s);
    }
  });

  it("a draft only gets the rows (messages come when it is scheduled); re-adding is a no-op there", async () => {
    const id = await campaign({ status: "draft" });
    const co = await contact();
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 1, queued: 0, status: "draft" });
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 0, queued: 0 });
    const r = await rows(id);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ round: 1, message_id: null });
  });

  it("F1: re-adding an unknown contact to a draft with a fresh acknowledgement moves unknown_ack_at to now", async () => {
    const co = await contact();
    await campaign({ contacts: [co] });
    await q("update messages set status = 'unknown', sent_at = null, claimed_at = now() - interval '3 hours'");
    const id = await campaign({ status: "draft" });
    const t1 = new Date(Date.now() - 2 * 3_600_000);
    await addContactsToCampaign(rep, id, [co], { ackUnknown: true, now: t1 });
    const t2 = new Date();
    await addContactsToCampaign(rep, id, [co], { ackUnknown: true, now: t2 });
    const [row] = await q<{ unknown_ack_at: Date }>("select unknown_ack_at from campaign_contacts where campaign_id = $1", [id]);
    expect(row.unknown_ack_at.getTime()).toBe(t2.getTime());
  });

  it("a cancelled campaign refuses", async () => {
    const id = await campaign({ status: "cancelled" });
    await expect(addContactsToCampaign(rep, id, [await contact()])).rejects.toMatchObject({ code: "not_addable" });
    expect(await rows(id)).toHaveLength(0);
  });

  it("re-adding a contact already in the campaign creates round 2 with its own message", async () => {
    const co = await contact();
    const id = await campaign({ contacts: [co] });
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 1, queued: 1 });
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 0, refused: [{ reason: "in_flight" }] });
    await q("update messages set status = 'sent', sent_at = now() where status = 'queued'");
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 1, queued: 1 });
    expect((await rows(id)).map((r) => [r.round, r.mstatus])).toEqual([
      [1, "sent"],
      [2, "sent"],
      [3, "queued"],
    ]);
  });

  it("refuses a contact queued or sending anywhere on the team, naming who and which campaign", async () => {
    const co = await contact({ email: "busy@prospect.example" });
    const other = await campaign({ owner: otherRep, mailboxId: otherMailbox, status: "running" });
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [other, co],
    );
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now())", [cc.id, otherMailbox]);
    const otherName = (await q<{ name: string }>("select name from campaigns where id = $1", [other]))[0].name;
    const id = await campaign();
    const fine = await contact();
    const res = await addContactsToCampaign(rep, id, [co, fine]);
    expect(res.added).toBe(1);
    expect(res.refused).toEqual([
      expect.objectContaining({ contactId: co, email: "busy@prospect.example", reason: "in_flight", by: "Bob Rep", campaignName: otherName }),
    ]);
    expect(res.refused[0].message).toContain("Bob Rep");
    expect(res.refused[0].message).toContain(otherName);

    await q("update messages set status = 'sending', claimed_at = now() where campaign_contact_id = $1", [cc.id]);
    expect((await addContactsToCampaign(rep, id, [co])).refused[0].reason).toBe("in_flight");
  });

  it("a contact whose latest message is 'unknown' needs the explicit acknowledgement, which is recorded", async () => {
    const co = await contact();
    const id = await campaign({ contacts: [co] });
    await q("update messages set status = 'unknown', sent_at = null, claimed_at = now() - interval '1 hour'");
    const refused = await addContactsToCampaign(rep, id, [co]);
    expect(refused).toMatchObject({ added: 0, refused: [{ contactId: co, reason: "unknown_unacked" }] });

    const res = await addContactsToCampaign(rep, id, [co], { ackUnknown: true });
    expect(res).toMatchObject({ added: 1, queued: 1, refused: [] });
    const r = await rows(id);
    expect(r[1]).toMatchObject({ round: 2, mstatus: "queued" });
    expect(r[1].ack).toBeInstanceOf(Date);
    // Contacts without an unknown latest message carry no ack even when the box was ticked.
    const plain = await contact();
    await addContactsToCampaign(rep, id, [plain], { ackUnknown: true });
    expect((await rows(id))[2].ack).toBeNull();
  });

  it("an older 'unknown' followed by a later sent message needs no acknowledgement", async () => {
    const co = await contact();
    const id = await campaign({ contacts: [co] });
    await q("update messages set status = 'unknown', created_at = now() - interval '5 days'");
    const second = await campaign({ contacts: [co] });
    expect(second).toBeTruthy();
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 1, refused: [] });
  });

  it("I1: an 'unknown' followed by a later cancelled (race_duplicate) or failed message still needs the acknowledgement", async () => {
    const co = await contact();
    const id = await campaign({ contacts: [co] });
    await q("update messages set status = 'unknown', sent_at = null, claimed_at = now() - interval '2 hours'");
    // Later rows that never reached Gmail must not hide the unknown one.
    const later = await campaign({ contacts: [co] });
    await q(
      `update messages set status = 'cancelled', sent_at = null, claimed_at = null, error = 'race_duplicate'
        where campaign_contact_id in (select id from campaign_contacts where campaign_id = $1)`,
      [later],
    );
    const failed = await campaign({ contacts: [co] });
    await q(
      `update messages set status = 'failed', sent_at = null, claimed_at = null
        where campaign_contact_id in (select id from campaign_contacts where campaign_id = $1)`,
      [failed],
    );
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({
      added: 0,
      refused: [{ contactId: co, reason: "unknown_unacked" }],
    });
    expect(await addContactsToCampaign(rep, id, [co], { ackUnknown: true })).toMatchObject({ added: 1, refused: [] });
  });

  it("refuses suppressed contacts (address, parent domain, unsubscribed or bounced status) and role addresses", async () => {
    const byEmail = await contact({ email: "gone@prospect.example" });
    const byDomain = await contact({ email: "x@mail.blocked.example" });
    const unsub = await contact({ status: "unsubscribed" });
    const bounced = await contact({ status: "bounced" });
    const role = await contact({ email: "info@prospect.example" });
    await q(
      "insert into suppressions (kind, value, reason) values ('email', 'gone@prospect.example', 'unsubscribe'), ('domain', 'blocked.example', 'manual')",
    );
    const id = await campaign();
    const ok = await contact();
    const res = await addContactsToCampaign(rep, id, [byEmail, byDomain, unsub, bounced, role, ok]);
    expect(res.added).toBe(1);
    const reasons = Object.fromEntries(res.refused.map((r) => [r.contactId, r.reason]));
    expect(reasons).toEqual({
      [byEmail]: "suppressed",
      [byDomain]: "suppressed",
      [unsub]: "suppressed",
      [bounced]: "suppressed",
      [role]: "role",
    });
  });

  it("recently contacted contacts are added (a warning in the UI, never a block)", async () => {
    const co = await contact();
    await campaign({ owner: otherRep, mailboxId: otherMailbox, contacts: [co] }); // sent 2 days ago by Bob
    const id = await campaign();
    expect(await addContactsToCampaign(rep, id, [co])).toMatchObject({ added: 1, queued: 1, refused: [] });
  });

  it("validates like scheduling: a missing placeholder fails the whole call and nothing is written", async () => {
    const id = await campaign({ status: "running" });
    const noName = await contact({ first_name: null });
    await expect(addContactsToCampaign(rep, id, [noName, await contact()])).rejects.toBeInstanceOf(UnresolvedPlaceholders);
    expect(await rows(id)).toHaveLength(0);
  });

  it("only the owner (or an admin) can add: someone else's campaign is not found", async () => {
    const id = await campaign({ owner: otherRep, mailboxId: otherMailbox });
    const err = await addContactsToCampaign(rep, id, [await contact()]).catch((e) => e);
    expect(err).toBeInstanceOf(CampaignError);
    expect(err.code).toBe("not_found");
  });

  it("ignores unknown ids and caps one call at ADD_CONTACTS_MAX", async () => {
    const id = await campaign();
    const res = await addContactsToCampaign(rep, id, ["00000000-0000-4000-8000-000000000000", "nope"]);
    expect(res).toMatchObject({ added: 0, queued: 0, refused: [] });
    const many = Array.from({ length: ADD_CONTACTS_MAX + 1 }, () => "00000000-0000-4000-8000-000000000000");
    await expect(addContactsToCampaign(rep, id, many.map((_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`))).rejects.toMatchObject({
      code: "too_many_contacts",
    });
  });
});
