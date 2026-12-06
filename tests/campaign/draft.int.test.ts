import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createDraftCampaign,
  listEligibleContacts,
  setCampaignContacts,
  setCampaignMode,
  setCampaignSchedule,
  setCampaignTemplate,
} from "@/lib/campaign/draft";
import { TemplateValidationError, saveTemplate } from "@/lib/template/save";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let rep: string;
let otherRep: string;
let mailbox: string;
let otherMailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

async function contact(email: string, extra: Record<string, unknown> = {}) {
  const cols = ["email", ...Object.keys(extra)];
  const vals = [email, ...Object.values(extra)];
  const [row] = await q<{ id: string }>(
    `insert into contacts (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
    vals,
  );
  return row.id;
}

const TPL = { name: "Intro", subject: "Hi {{first_name}}", body_text: "Hello {{first_name}}", body_html: null };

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
     delete from campaign_steps; delete from templates; delete from campaigns; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rita@vigor.test");
  otherRep = await createUser("omar@vigor.test");
  mailbox = await createMailbox(rep, { email: "rita@vigor.test" });
  otherMailbox = await createMailbox(otherRep, { email: "omar@vigor.test" });
});

describe("saveTemplate", () => {
  it("creates and updates the rep's own template and audits", async () => {
    const { id } = await saveTemplate(rep, TPL);
    await saveTemplate(rep, { ...TPL, id, name: "Intro v2" });
    const rows = await q<{ name: string; owner_id: string }>("select name, owner_id from templates");
    expect(rows).toEqual([{ name: "Intro v2", owner_id: rep }]);
    const ev = await q<{ type: string }>("select type from events where entity_id = $1", [id]);
    expect(ev.map((e) => e.type)).toEqual(["template.saved", "template.saved"]);
  });

  it("rejects over-cap and tracking html with field errors", async () => {
    const err = await saveTemplate(rep, {
      ...TPL,
      subject: "x".repeat(301),
      body_html: '<p>Hi</p><img src="https://t.example/p.gif">',
    }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TemplateValidationError);
    expect(Object.keys((err as TemplateValidationError).errors).sort()).toEqual(["body_html", "subject"]);
    expect(await q("select id from templates")).toEqual([]);
  });

  it("cannot overwrite another rep's template", async () => {
    const { id } = await saveTemplate(otherRep, TPL);
    await expect(saveTemplate(rep, { ...TPL, id, name: "mine now" })).rejects.toMatchObject({ code: "not_found" });
    expect((await q<{ name: string }>("select name from templates"))[0].name).toBe("Intro");
  });
});

describe("campaign drafts", () => {
  it("creates a draft on the rep's own mailbox", async () => {
    const id = await createDraftCampaign(rep, { name: "  Spring agencies  ", mailboxId: mailbox });
    const [c] = await q<{ name: string; status: string; owner_id: string }>(
      "select name, status, owner_id from campaigns where id = $1",
      [id],
    );
    expect(c).toEqual({ name: "Spring agencies", status: "draft", owner_id: rep });
  });

  it("a rep cannot create a campaign on another rep's mailbox (RLS error)", async () => {
    await expect(createDraftCampaign(rep, { name: "x", mailboxId: otherMailbox })).rejects.toThrow(/row-level security/);
  });

  it("sets contacts (replacing the selection), template, mode and schedule", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const a = await contact("a@one.example");
    const b = await contact("b@two.example");
    const c = await contact("c@three.example");
    expect(await setCampaignContacts(rep, id, [a, b])).toEqual({ count: 2 });
    expect(await setCampaignContacts(rep, id, [b, c, c])).toEqual({ count: 2 });
    const linked = await q<{ contact_id: string }>(
      "select contact_id from campaign_contacts where campaign_id = $1 order by contact_id",
      [id],
    );
    expect(linked.map((r) => r.contact_id).sort()).toEqual([b, c].sort());

    const { id: templateId } = await saveTemplate(rep, TPL);
    await setCampaignTemplate(rep, id, templateId);
    await setCampaignTemplate(rep, id, templateId); // upsert, one step 0
    expect(await q("select step_no from campaign_steps where campaign_id = $1", [id])).toEqual([{ step_no: 0 }]);

    await setCampaignMode(rep, id, "send");
    await setCampaignSchedule(rep, id, {
      startDate: "2030-03-04",
      startTime: "09:30",
      timezone: "America/New_York",
      windowStart: "09:30",
      windowEnd: "17:30",
      sendDays: [1, 2, 3, 4, 5],
    });
    const [row] = await q<Record<string, unknown>>(
      "select mode, timezone, window_start::text, window_end::text, send_days, start_at from campaigns where id = $1",
      [id],
    );
    expect(row).toEqual({
      mode: "send",
      timezone: "America/New_York",
      window_start: "09:30:00",
      window_end: "17:30:00",
      send_days: [1, 2, 3, 4, 5],
      start_at: new Date("2030-03-04T14:30:00Z"),
    });
  });

  it("rejects a template the rep cannot see, and a bad schedule", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const { id: theirs } = await saveTemplate(otherRep, TPL);
    await expect(setCampaignTemplate(rep, id, theirs)).rejects.toMatchObject({ code: "no_template" });
    const sched = { startDate: "2030-03-04", startTime: "09:00", timezone: "UTC", windowStart: "09:00", windowEnd: "17:00", sendDays: [1] };
    await expect(setCampaignSchedule(rep, id, { ...sched, timezone: "Mars/Olympus" })).rejects.toMatchObject({ code: "invalid_window" });
    await expect(setCampaignSchedule(rep, id, { ...sched, windowEnd: "08:00" })).rejects.toMatchObject({ code: "invalid_window" });
    await expect(setCampaignSchedule(rep, id, { ...sched, sendDays: [] })).rejects.toMatchObject({ code: "invalid_window" });
    await expect(setCampaignSchedule(rep, id, { ...sched, sendDays: [8] })).rejects.toMatchObject({ code: "invalid_window" });
  });

  it("only edits the rep's own drafts", async () => {
    const theirs = await createDraftCampaign(otherRep, { name: "x", mailboxId: otherMailbox });
    await expect(setCampaignMode(rep, theirs, "send")).rejects.toMatchObject({ code: "not_found" });
    await expect(setCampaignContacts(rep, theirs, [])).rejects.toMatchObject({ code: "not_found" });
    const mine = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    await q("update campaigns set status = 'scheduled' where id = $1", [mine]);
    await expect(setCampaignMode(rep, mine, "send")).rejects.toMatchObject({ code: "not_draft" });
  });
});

describe("listEligibleContacts", () => {
  it("lists only contacts that can be emailed now", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const ok = await contact("ok@fine.example", { first_name: "Ines", company: "Halyard" });
    await contact("done@fine.example", { status: "contacted", last_contacted_at: new Date() });
    await contact("gone@fine.example", { status: "unsubscribed" });
    await contact("blocked@fine.example");
    await contact("x@eu.suppressed.example", { domain: "eu.suppressed.example" });
    await q(
      "insert into suppressions (kind, value, reason) values ('email', 'blocked@fine.example', 'manual'), ('domain', 'suppressed.example', 'client')",
    );
    // Already queued in someone else's live campaign.
    const busy = await contact("busy@fine.example");
    const live = await createDraftCampaign(otherRep, { name: "y", mailboxId: otherMailbox });
    await q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [live, busy]);
    await q("update campaigns set status = 'running' where id = $1", [live]);
    // Linked to this draft already (e.g. via import ?campaign=).
    const linked = await contact("linked@fine.example");
    await q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [id, linked]);

    const rows = await listEligibleContacts(rep, id);
    expect(rows.map((r) => [r.email, r.selected])).toEqual([
      ["linked@fine.example", true],
      ["ok@fine.example", false],
    ]);
    expect(rows[1]).toMatchObject({ id: ok, first_name: "Ines", company: "Halyard" });
  });
});
