import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { ADD_CONTACTS_MAX } from "@/lib/campaign/add-contacts";
import { commitImport } from "@/lib/import/commit";
import type { Row } from "@/lib/import/preview";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Awaited<ReturnType<typeof resetDb>>;
let me: string;
let maya: string;

const r = (email: string, row = 1, extra: Partial<Row> = {}): Row => ({
  row,
  email,
  first_name: "Dana",
  last_name: "Reyes",
  company: "Northwind Studio",
  ...extra,
});

beforeEach(async () => {
  pool = await resetDb();
  me = await createUser("rep@vigor.example");
  maya = await createUser("maya@vigor.example");
});
afterAll(closeDb);

async function draftCampaign(owner: string, status = "draft"): Promise<string> {
  const mb = await createMailbox(owner);
  const { rows } = await pool.query<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, status) values ($1, $2, 'Q1 outreach', $3) returning id",
    [owner, mb, status],
  );
  return rows[0].id;
}

describe("commitImport", () => {
  it("inserts new contacts with their domain", async () => {
    const res = await commitImport(
      [r("dana@fabrikam-labs.com"), r("lee@globex-media.com", 2)],
      me,
    );
    expect(res).toMatchObject({ saved: 2, linked: 0 });
    const { rows } = await pool.query(
      "select email, first_name, domain, status from contacts order by email",
    );
    expect(rows).toEqual([
      {
        email: "dana@fabrikam-labs.com",
        first_name: "Dana",
        domain: "fabrikam-labs.com",
        status: "new",
      },
      {
        email: "lee@globex-media.com",
        first_name: "Dana",
        domain: "globex-media.com",
        status: "new",
      },
    ]);
  });

  it("never overwrites last_contacted_* or status of an existing contact", async () => {
    const at = new Date(Date.now() - 200 * 86_400_000);
    await pool.query(
      "insert into contacts (email, first_name, status, last_contacted_at, last_contacted_by) values ('dana@fabrikam-labs.com', null, 'contacted', $1, $2)",
      [at, maya],
    );
    const res = await commitImport([r("dana@fabrikam-labs.com")], me);
    expect(res.saved).toBe(1);
    const { rows } = await pool.query(
      "select first_name, status, last_contacted_at, last_contacted_by from contacts where email = 'dana@fabrikam-labs.com'",
    );
    expect(rows[0].status).toBe("contacted");
    expect(rows[0].last_contacted_by).toBe(maya);
    expect(rows[0].last_contacted_at.getTime()).toBe(at.getTime());
    expect(rows[0].first_name).toBe("Dana"); // gaps are filled
  });

  it("keeps existing names rather than replacing them", async () => {
    await pool.query(
      "insert into contacts (email, first_name) values ('dana@fabrikam-labs.com', 'Danielle')",
    );
    await commitImport([r("dana@fabrikam-labs.com")], me);
    const { rows } = await pool.query(
      "select first_name, last_name from contacts",
    );
    expect(rows[0]).toEqual({ first_name: "Danielle", last_name: "Reyes" });
  });

  it("adds contacts to the rep's own draft campaign, once", async () => {
    const campaignId = await draftCampaign(me);
    const first = await commitImport(
      [r("dana@fabrikam-labs.com")],
      me,
      campaignId,
    );
    expect(first.linked).toBe(1);
    const again = await commitImport(
      [r("dana@fabrikam-labs.com")],
      me,
      campaignId,
    );
    expect(again.linked).toBe(0);
    const { rows } = await pool.query(
      "select count(*)::int as n from campaign_contacts where campaign_id = $1",
      [campaignId],
    );
    expect(rows[0].n).toBe(1);
  });

  it("refuses another rep's campaign and saves nothing", async () => {
    const campaignId = await draftCampaign(maya);
    await expect(
      commitImport([r("dana@fabrikam-labs.com")], me, campaignId),
    ).rejects.toThrow(/campaign/i);
    expect((await pool.query("select 1 from contacts")).rowCount).toBe(0);
  });

  it("Task 13: a live or completed campaign saves the contacts unlinked and hands their ids back for addContactsToCampaign", async () => {
    for (const status of ["scheduled", "running", "paused", "completed"]) {
      const campaignId = await draftCampaign(me, status);
      const res = await commitImport([r(`dana-${status}@fabrikam-labs.com`)], me, campaignId);
      expect(res.saved).toBe(1);
      expect(res.linked).toBe(0);
      expect(res.pendingAdd).toHaveLength(1);
      expect((await pool.query("select 1 from campaign_contacts where campaign_id = $1", [campaignId])).rowCount).toBe(0);
    }
  });

  it("I3: a live campaign over ADD_CONTACTS_MAX is refused before anything is saved", async () => {
    const campaignId = await draftCampaign(me, "running");
    const rows = Array.from({ length: ADD_CONTACTS_MAX + 1 }, (_, i) => r(`p${i}@fabrikam-labs.com`, i + 1));
    await expect(commitImport(rows, me, campaignId)).rejects.toThrow(/more than the 2,000 a campaign takes at once, so nothing was saved/);
    expect((await pool.query("select 1 from contacts")).rowCount).toBe(0);
  });

  it("C1: a draft import links only contacts the classifier accepts (unknown latest needs the wizard ack)", async () => {
    const campaignId = await draftCampaign(me);
    const other = await draftCampaign(maya, "running");
    const { rows: c } = await pool.query<{ id: string }>(
      "insert into contacts (email, domain) values ('unsure@fabrikam-labs.com', 'fabrikam-labs.com') returning id",
    );
    const { rows: cc } = await pool.query<{ id: string; mailbox_id: string }>(
      `insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)
       returning id, (select mailbox_id from campaigns where id = $1) as mailbox_id`,
      [other, c[0].id],
    );
    await pool.query(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status) values ($1, 0, $2, now(), 'unknown')",
      [cc[0].id, cc[0].mailbox_id],
    );
    const res = await commitImport([r("unsure@fabrikam-labs.com"), r("new@fabrikam-labs.com", 2)], me, campaignId);
    expect(res.saved).toBe(2);
    expect(res.linked).toBe(1);
    expect(res.refused).toEqual([expect.objectContaining({ email: "unsure@fabrikam-labs.com", reason: "unknown_unacked" })]);
    const { rows: linked } = await pool.query<{ email: string }>(
      "select co.email from campaign_contacts cc join contacts co on co.id = cc.contact_id where cc.campaign_id = $1",
      [campaignId],
    );
    expect(linked).toEqual([{ email: "new@fabrikam-labs.com" }]);
  });

  it("refuses a cancelled campaign and saves nothing", async () => {
    const campaignId = await draftCampaign(me, "cancelled");
    await expect(
      commitImport([r("dana@fabrikam-labs.com")], me, campaignId),
    ).rejects.toThrow(/cancelled/i);
    expect((await pool.query("select 1 from contacts")).rowCount).toBe(0);
  });

  it("restricts even admins to their own draft campaigns", async () => {
    const admin = await createUser("boss@vigor.example", "admin");
    const campaignId = await draftCampaign(maya);
    await expect(
      commitImport([r("dana@fabrikam-labs.com")], admin, campaignId),
    ).rejects.toThrow(/campaign/i);
    expect((await pool.query("select 1 from contacts")).rowCount).toBe(0);
  });

  it("is all-or-nothing: a failing link rolls back contacts and writes no audit row", async () => {
    const campaignId = await draftCampaign(me);
    await pool.query(
      `create function fail_link() returns trigger language plpgsql as $$ begin raise exception 'link failed'; end $$`,
    );
    await pool.query(
      "create trigger fail_link before insert on campaign_contacts for each row execute function fail_link()",
    );
    await expect(
      commitImport([r("dana@fabrikam-labs.com")], me, campaignId),
    ).rejects.toThrow(/link failed/);
    for (const t of ["contacts", "campaign_contacts", "events"]) {
      expect((await pool.query(`select 1 from ${t}`)).rowCount).toBe(0);
    }
  });

  it("writes contacts.imported with counts and no email addresses", async () => {
    await commitImport([r("dana@fabrikam-labs.com")], me, undefined, {
      new: 1,
      recentlyContacted: 2,
      suppressed: 3,
      invalid: 4,
    });
    const { rows } = await pool.query(
      "select type, entity, actor_id, payload from events",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      type: "contacts.imported",
      entity: "contacts",
      actor_id: me,
    });
    expect(rows[0].payload).toMatchObject({
      saved: 1,
      new: 1,
      recently_contacted: 2,
      suppressed: 3,
      invalid: 4,
    });
    expect(JSON.stringify(rows[0].payload)).not.toContain("@");
  });

  it("does nothing for an empty list", async () => {
    expect(await commitImport([], me)).toEqual({ saved: 0, linked: 0 });
    expect((await pool.query("select 1 from events")).rowCount).toBe(0);
  });
});
