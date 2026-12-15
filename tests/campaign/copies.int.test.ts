import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addContactsToCampaign } from "@/lib/campaign/add-contacts";
import { setDraftCopies } from "@/lib/campaign/copies";
import { getCampaign } from "@/lib/campaign/queries";
import { CampaignError, scheduleCampaign } from "@/lib/campaign/schedule";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

/** CC and BCC per batch of contacts (owner request 2026-12-15; migration 0014). */

const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
let pool: Pool;
let rep: string;
let otherRep: string;
let mailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

let seq = 0;
async function contact(): Promise<string> {
  const [co] = await q<{ id: string }>(
    "insert into contacts (email, first_name, company) values ($1, 'ines', 'Halyard') returning id",
    [`p${seq++}@prospect-${seq}.example`],
  );
  return co.id;
}

/** A send-mode draft with a step-0 template and `contacts` linked (round 1, no messages). */
async function draft(contacts: string[] = []): Promise<string> {
  const [c] = await q<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days)
     values ($1, $2, $3, 'send', 'draft', 'UTC', '00:00', '23:59:59', $4) returning id`,
    [rep, mailbox, `Camp ${seq++}`, ALL_DAYS],
  );
  const [t] = await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, 'Intro', 'Hello', 'Hi {{first_name}}') returning id",
    [rep],
  );
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c.id, t.id]);
  for (const co of contacts) await q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [c.id, co]);
  return c.id;
}

const stamps = (campaignId: string) =>
  q<{ contact_id: string; cc: string[] | null; bcc: string[] | null }>(
    "select contact_id, cc, bcc from campaign_contacts where campaign_id = $1 order by created_at",
    [campaignId],
  );
const latest = async (id: string) => (await q<{ cc: string[]; bcc: string[] }>("select cc, bcc from campaigns where id = $1", [id]))[0];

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
  mailbox = await createMailbox(rep, { email: "rep@vigor.test" });
});

describe("migration 0014 shape checks", () => {
  it("defaults to none and refuses bad lists on campaigns and campaign_contacts", async () => {
    const id = await draft([await contact()]);
    expect(await latest(id)).toEqual({ cc: [], bcc: [] });
    expect((await stamps(id))[0]).toMatchObject({ cc: null, bcc: null });
    for (const [cc, bcc] of [
      [["Upper@vigor.test"], []],
      [["not-an-address"], []],
      [["a@vigor.test", "a@vigor.test"], []],
      [["a@vigor.test"], ["a@vigor.test"]],
      [["1@x.co", "2@x.co", "3@x.co", "4@x.co", "5@x.co", "6@x.co"], []],
      [["Sam <sam@vigor.test>"], []],
    ]) {
      await expect(q("update campaigns set cc = $2, bcc = $3 where id = $1", [id, cc, bcc]), JSON.stringify(cc)).rejects.toThrow(
        /check constraint/,
      );
      await expect(
        q("update campaign_contacts set cc = $2, bcc = $3 where campaign_id = $1", [id, cc, bcc]),
      ).rejects.toThrow(/check constraint/);
    }
    await q("update campaigns set cc = $2, bcc = $3 where id = $1", [id, ["a@vigor.test"], ["crm@logs.example.com"]]);
  });
});

describe("setDraftCopies (the wizard)", () => {
  it("saves the cleaned lists and audits counts only", async () => {
    const id = await draft();
    const v = await setDraftCopies(rep, id, { cc: "Sam@Vigor.test, lee@vigor.test", bcc: "crm@logs.example.com" });
    expect(v).toEqual({ cc: ["sam@vigor.test", "lee@vigor.test"], bcc: ["crm@logs.example.com"] });
    expect(await latest(id)).toEqual(v);
    const ev = await q<{ payload: unknown }>("select payload from events where type = 'campaign.copies_set'");
    expect(ev.map((e) => e.payload)).toEqual([{ cc: 2, bcc: 1 }]);
    // Saving the same again is not a change.
    await setDraftCopies(rep, id, { cc: "sam@vigor.test,lee@vigor.test", bcc: "crm@logs.example.com" });
    expect(await q("select 1 from events where type = 'campaign.copies_set'")).toHaveLength(1);
    // Clearing works.
    await setDraftCopies(rep, id, { cc: "", bcc: "" });
    expect(await latest(id)).toEqual({ cc: [], bcc: [] });
  });

  it("refuses bad input in plain words, the sending mailbox included; nothing changes", async () => {
    const id = await draft();
    await setDraftCopies(rep, id, { cc: "keep@vigor.test", bcc: "" });
    const err = await setDraftCopies(rep, id, { cc: "rep@vigor.test, nope", bcc: "" }).catch((e) => e);
    expect(err).toBeInstanceOf(CampaignError);
    expect(err.code).toBe("copies_invalid");
    expect(err.message).toContain('CC: "nope" is not an email address.');
    expect(err.message).toContain("rep@vigor.test is the mailbox this campaign sends from.");
    expect(await latest(id)).toEqual({ cc: ["keep@vigor.test"], bcc: [] });
  });

  it("only on the owner's draft", async () => {
    const id = await draft();
    await expect(setDraftCopies(otherRep, id, { cc: "a@vigor.test", bcc: "" })).rejects.toMatchObject({ code: "not_found" });
    await q("update campaigns set status = 'scheduled' where id = $1", [id]);
    await expect(setDraftCopies(rep, id, { cc: "a@vigor.test", bcc: "" })).rejects.toMatchObject({ code: "not_draft" });
  });
});

describe("batches: scheduling and adding contacts later", () => {
  it("scheduling stamps the first batch with the wizard's CC and BCC", async () => {
    const id = await draft([await contact(), await contact()]);
    await setDraftCopies(rep, id, { cc: "sam@vigor.test", bcc: "crm@logs.example.com" });
    await scheduleCampaign(id, rep);
    for (const r of await stamps(id)) expect(r).toMatchObject({ cc: ["sam@vigor.test"], bcc: ["crm@logs.example.com"] });
  });

  it("a later batch keeps, edits or clears them for itself only; earlier batches keep theirs", async () => {
    const first = await contact();
    const id = await draft([first]);
    await setDraftCopies(rep, id, { cc: "sam@vigor.test", bcc: "crm@logs.example.com" });
    await scheduleCampaign(id, rep);

    // Kept: no copies given = the campaign's latest.
    const kept = await contact();
    await addContactsToCampaign(rep, id, [kept]);
    // Edited.
    const edited = await contact();
    await addContactsToCampaign(rep, id, [edited], { copies: { cc: "lee@vigor.test", bcc: "" } });
    expect(await latest(id)).toEqual({ cc: ["lee@vigor.test"], bcc: [] });
    // Cleared.
    const cleared = await contact();
    await addContactsToCampaign(rep, id, [cleared], { copies: { cc: "", bcc: "" } });

    const by = new Map((await stamps(id)).map((r) => [r.contact_id, { cc: r.cc, bcc: r.bcc }]));
    expect(by.get(first)).toEqual({ cc: ["sam@vigor.test"], bcc: ["crm@logs.example.com"] });
    expect(by.get(kept)).toEqual({ cc: ["sam@vigor.test"], bcc: ["crm@logs.example.com"] });
    expect(by.get(edited)).toEqual({ cc: ["lee@vigor.test"], bcc: [] });
    expect(by.get(cleared)).toEqual({ cc: [], bcc: [] });

    const view = await getCampaign(rep, id);
    expect(view).toMatchObject({ copies: { cc: [], bcc: [] }, copiesVary: true });
  });

  it("invalid copies refuse the whole add: nothing added, latest unchanged", async () => {
    const id = await draft([await contact()]);
    await scheduleCampaign(id, rep);
    const err = await addContactsToCampaign(rep, id, [await contact()], { copies: { cc: "x", bcc: "" } }).catch((e) => e);
    expect(err).toMatchObject({ code: "copies_invalid" });
    expect(await stamps(id)).toHaveLength(1);
    expect(await latest(id)).toEqual({ cc: [], bcc: [] });
  });

  it("getCampaign: copiesVary is false while every batch matches the latest", async () => {
    const id = await draft([await contact()]);
    await setDraftCopies(rep, id, { cc: "sam@vigor.test", bcc: "" });
    await scheduleCampaign(id, rep);
    expect(await getCampaign(rep, id)).toMatchObject({ copies: { cc: ["sam@vigor.test"], bcc: [] }, copiesVary: false });
  });
});
