import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { campaignAttention } from "@/lib/campaign/queries";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Simple UI Task 3: the campaign page's "Needs a look" list and its reply/unsubscribe facts.
// Read-only and RLS-scoped (withUser) like its siblings.
let pool: Pool;
let rep: string;
let other: string;
let mailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

async function campaign(owner: string, mb: string) {
  const [c] = await q<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'C', 'send', 'running') returning id",
    [owner, mb],
  );
  return c.id;
}

async function person(
  campaignId: string,
  status: string,
  opts: { error?: string | null; first?: string | null; last?: string | null; ccStatus?: string; contactId?: string; round?: number } = {},
) {
  const contactId =
    opts.contactId ??
    (
      await q<{ id: string }>("insert into contacts (email, first_name, last_name) values ($1, $2, $3) returning id", [
        `p${seq++}@example.com`,
        opts.first ?? null,
        opts.last ?? null,
      ])
    )[0].id;
  const [cc] = await q<{ id: string }>(
    "insert into campaign_contacts (campaign_id, contact_id, status, round) values ($1, $2, $3, $4) returning id",
    [campaignId, contactId, opts.ccStatus ?? "active", opts.round ?? 1],
  );
  await q(
    `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, error)
     values ($1, 0, $2, now() - interval '1 hour' + make_interval(secs => $3), $4, $5)`,
    [cc.id, mailbox, seq, status, opts.error ?? null],
  );
  return contactId;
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
    `delete from events; delete from messages; delete from campaign_contacts;
     delete from campaigns; delete from templates; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rita@example.com");
  other = await createUser("omar@example.com");
  mailbox = await createMailbox(rep, { email: "rita@example.com" });
});

describe("campaignAttention", () => {
  it("lists only failed and unconfirmed emails, with the person's name, newest first", async () => {
    const c = await campaign(rep, mailbox);
    await person(c, "sent");
    await person(c, "queued");
    await person(c, "cancelled", { error: "campaign_cancelled" });
    await person(c, "failed", { error: "gmail_400:invalidArgument", first: "Yuki", last: "Mori" });
    await person(c, "unknown", { error: "gmail_ambiguous:503", first: "Elena" });

    const a = await campaignAttention(rep, c);
    expect(a.rows.map((r) => [r.name, r.status, r.error])).toEqual([
      ["Elena", "unknown", "gmail_ambiguous:503"],
      ["Yuki Mori", "failed", "gmail_400:invalidArgument"],
    ]);
    expect(a.rows[0].email).toMatch(/@example\.com$/);
    expect(a.rows[0].step_no).toBe(0);
  });

  it("a contact without a name has a null name (the list shows the email alone)", async () => {
    const c = await campaign(rep, mailbox);
    await person(c, "failed", { error: "attachment_unavailable" });
    expect((await campaignAttention(rep, c)).rows[0].name).toBeNull();
  });

  it("counts replied and unsubscribed or bounced people by their latest round", async () => {
    const c = await campaign(rep, mailbox);
    await person(c, "sent", { ccStatus: "replied" });
    await person(c, "sent", { ccStatus: "replied" });
    await person(c, "sent", { ccStatus: "unsubscribed" });
    await person(c, "failed", { ccStatus: "bounced" });
    // Replied in round 1, added again: round 2 is the one that counts.
    const again = await person(c, "sent", { ccStatus: "replied" });
    await person(c, "queued", { contactId: again, round: 2 });

    expect((await campaignAttention(rep, c)).facts).toEqual({ replied: 2, unsubscribedOrBounced: 2 });
  });

  it("sees nothing of another rep's campaign (RLS)", async () => {
    const otherMailbox = await createMailbox(other, { email: "omar@example.com" });
    const c = await campaign(other, otherMailbox);
    mailbox = otherMailbox;
    await person(c, "failed", { error: "gmail_400:x", ccStatus: "replied" });
    expect(await campaignAttention(rep, c)).toEqual({ rows: [], facts: { replied: 0, unsubscribedOrBounced: 0 } });
  });
});
