import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  createDraftCampaign,
  listAddableContacts,
  listEligibleContacts,
  setCampaignContacts,
  setCampaignMode,
  setCampaignSchedule,
  setCampaignTemplate,
} from "@/lib/campaign/draft";
import { withUser } from "@/lib/db/server";
import { TemplateLocked, TemplateValidationError, duplicateTemplate, saveTemplate } from "@/lib/template/save";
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

async function inCampaignIds(campaignId: string) {
  const rows = await q<{ contact_id: string }>("select contact_id from campaign_contacts where campaign_id = $1", [campaignId]);
  return rows.map((r) => r.contact_id).sort();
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
     delete from campaign_steps; delete from templates; delete from attachment_blobs; delete from campaigns; delete from contacts;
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
    expect(await setCampaignContacts(rep, id, [a, b])).toEqual({ count: 2, refused: [] });
    expect(await setCampaignContacts(rep, id, [b, c, c])).toEqual({ count: 2, refused: [] });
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
      when: "later",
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

  it("I2/C1: saves only the server-side eligible set; an unknown contact needs the ack", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const ok = await contact("ok@fine.example");
    const blocked = await contact("blocked@fine.example");
    const gone = await contact("gone@fine.example", { status: "unsubscribed" });
    const role = await contact("info@fine.example");
    await q("insert into suppressions (kind, value, reason) values ('email', 'blocked@fine.example', 'manual')");
    const other = await createDraftCampaign(otherRep, { name: "y", mailboxId: otherMailbox });
    const busy = await contact("busy@fine.example");
    const unsure = await contact("unsure@fine.example");
    for (const [cid, status] of [
      [busy, "queued"],
      [unsure, "unknown"],
    ] as const) {
      const [cc] = await q<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
        [other, cid],
      );
      await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status) values ($1, 0, $2, now(), $3)", [
        cc.id,
        otherMailbox,
        status,
      ]);
    }

    const res = await setCampaignContacts(rep, id, [ok, blocked, gone, role, busy, unsure]);
    expect(res.count).toBe(1);
    expect(Object.fromEntries(res.refused.map((r) => [r.email, r.reason]))).toEqual({
      "blocked@fine.example": "suppressed",
      "gone@fine.example": "suppressed",
      "info@fine.example": "role",
      "busy@fine.example": "in_flight",
      "unsure@fine.example": "unknown_unacked",
    });
    expect(await inCampaignIds(id)).toEqual([ok]);

    // With the ack the unknown contact is saved and the ack recorded; a later save keeps it.
    expect(await setCampaignContacts(rep, id, [ok, unsure], { ackUnknown: true })).toMatchObject({ count: 2 });
    expect(await setCampaignContacts(rep, id, [ok, unsure])).toMatchObject({ count: 2, refused: [] });
    const acks = await q<{ contact_id: string; acked: boolean }>(
      "select contact_id, unknown_ack_at is not null as acked from campaign_contacts where campaign_id = $1",
      [id],
    );
    expect(Object.fromEntries(acks.map((a) => [a.contact_id, a.acked]))).toEqual({ [ok]: false, [unsure]: true });
  });

  it("F1: a newer 'unknown' message needs a fresh acknowledgement; re-acknowledging moves unknown_ack_at to now", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const other = await createDraftCampaign(otherRep, { name: "y", mailboxId: otherMailbox });
    const unsure = await contact("unsure@fine.example");
    const unknownAt = async (claimedAt: Date) => {
      const [cc] = await q<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id, round) values ($1, $2, (select coalesce(max(round), 0) + 1 from campaign_contacts where campaign_id = $1 and contact_id = $2)) returning id",
        [other, unsure],
      );
      await q(
        "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, claimed_at) values ($1, 0, $2, now(), 'unknown', $3)",
        [cc.id, otherMailbox, claimedAt],
      );
    };
    const t0 = Date.now();
    await unknownAt(new Date(t0 - 3 * 3_600_000)); // U1
    const ack1 = new Date(t0 - 2 * 3_600_000);
    expect(await setCampaignContacts(rep, id, [unsure], { ackUnknown: true, now: ack1 })).toMatchObject({ count: 1, refused: [] });
    await unknownAt(new Date(t0 - 3_600_000)); // U2, after the first ack
    const res = await setCampaignContacts(rep, id, [unsure]);
    expect(res.refused).toEqual([expect.objectContaining({ contactId: unsure, reason: "unknown_unacked" })]);
    expect(await inCampaignIds(id)).toEqual([]);

    expect(await setCampaignContacts(rep, id, [unsure], { ackUnknown: true, now: ack1 })).toMatchObject({ refused: [expect.anything()] });
    const ack2 = new Date(t0);
    expect(await setCampaignContacts(rep, id, [unsure], { ackUnknown: true, now: ack2 })).toMatchObject({ count: 1, refused: [] });
    // Re-acknowledging an existing row moves the timestamp forward (never kept at the older value).
    const ack3 = new Date(t0 + 60_000);
    await setCampaignContacts(rep, id, [unsure], { ackUnknown: true, now: ack3 });
    const [row] = await q<{ unknown_ack_at: Date }>("select unknown_ack_at from campaign_contacts where campaign_id = $1", [id]);
    expect(row.unknown_ack_at.getTime()).toBe(ack3.getTime());
  });

  it("Send now stores the always-open window in the rep's timezone and no start time", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const later = { when: "later" as const, startDate: "2030-03-04", startTime: "09:30", timezone: "UTC", windowStart: "09:30", windowEnd: "17:30", sendDays: [1] };
    await setCampaignSchedule(rep, id, later);
    // The later-only fields are ignored, even if malformed.
    await setCampaignSchedule(rep, id, { ...later, when: "now", timezone: "Asia/Kolkata", startDate: "", windowEnd: "08:00", sendDays: [] });
    const [row] = await q<Record<string, unknown>>(
      "select timezone, window_start::text, window_end::text, send_days, start_at from campaigns where id = $1",
      [id],
    );
    expect(row).toEqual({
      timezone: "Asia/Kolkata",
      window_start: "00:00:00",
      window_end: "24:00:00",
      send_days: [1, 2, 3, 4, 5, 6, 7],
      start_at: null,
    });
    await expect(setCampaignSchedule(rep, id, { ...later, when: "now", timezone: "Mars/Olympus" })).rejects.toMatchObject({
      code: "invalid_window",
    });
  });

  it("setCampaignMode accepts draft and send on an oauth mailbox", async () => {
    await q("update mailboxes set auth_mode = 'oauth' where id = $1", [mailbox]);
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    await setCampaignMode(rep, id, "draft");
    expect((await q<{ mode: string }>("select mode from campaigns where id = $1", [id]))[0].mode).toBe("draft");
    await setCampaignMode(rep, id, "send");
    expect((await q<{ mode: string }>("select mode from campaigns where id = $1", [id]))[0].mode).toBe("send");
  });

  it("rejects a template the rep cannot see, and a bad schedule", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const { id: theirs } = await saveTemplate(otherRep, TPL);
    await expect(setCampaignTemplate(rep, id, theirs)).rejects.toMatchObject({ code: "no_template" });
    const sched = { when: "later" as const, startDate: "2030-03-04", startTime: "09:00", timezone: "UTC", windowStart: "09:00", windowEnd: "17:00", sendDays: [1] };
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

describe("templates in use are locked (R28)", () => {
  async function inCampaign(templateId: string, status: string) {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    await setCampaignTemplate(rep, id, templateId);
    await q("update campaigns set status = $2 where id = $1", [id, status]);
    return id;
  }

  it.each(["scheduled", "running", "paused"])("refuses to save a template used by a %s campaign", async (status) => {
    const { id } = await saveTemplate(rep, TPL);
    await inCampaign(id, status);
    const err = await saveTemplate(rep, { ...TPL, id, subject: "Changed" }).catch((e) => e);
    expect(err).toBeInstanceOf(TemplateLocked);
    expect(err.message).toBe("Used by 1 live campaign. Duplicate it to make changes.");
    expect((await q<{ subject: string }>("select subject from templates where id = $1", [id]))[0].subject).toBe(TPL.subject);
  });

  it("saves again once no live campaign uses it", async () => {
    const { id } = await saveTemplate(rep, TPL);
    await inCampaign(id, "draft");
    await inCampaign(id, "cancelled");
    await inCampaign(id, "completed");
    await expect(saveTemplate(rep, { ...TPL, id, subject: "Changed" })).resolves.toEqual({ id });
  });

  it("duplicate copies the template into the actor's own templates, unlocked", async () => {
    const { id } = await saveTemplate(rep, { ...TPL, body_html: "<p>Hi</p>" });
    await inCampaign(id, "running");
    const { id: copy } = await duplicateTemplate(rep, id);
    expect(copy).not.toBe(id);
    const [row] = await q("select owner_id, name, subject, body_text, body_html from templates where id = $1", [copy]);
    expect(row).toEqual({ owner_id: rep, name: "Intro (copy)", subject: TPL.subject, body_text: TPL.body_text, body_html: "<p>Hi</p>" });
    await expect(saveTemplate(rep, { ...TPL, id: copy, subject: "Changed" })).resolves.toEqual({ id: copy });
    const ev = await q<{ payload: unknown }>("select payload from events where entity_id = $1 and type = 'template.saved'", [copy]);
    expect(ev[0].payload).toEqual({ created: true, duplicated_from: id });
  });

  it("Task 14: duplicate carries the attachments (same stored files, no new blobs) and the copy is unlocked", async () => {
    const { id } = await saveTemplate(rep, TPL);
    const sha = "d".repeat(64);
    await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 10, 'application/pdf')", [sha]);
    await q("insert into template_attachments (template_id, blob_sha256, filename, position) values ($1, $2, 'deck.pdf', 1)", [id, sha]);
    await inCampaign(id, "running");
    const { id: copy } = await duplicateTemplate(rep, id);
    expect(await q("select blob_sha256, filename, position from template_attachments where template_id = $1", [copy])).toEqual([
      { blob_sha256: sha, filename: "deck.pdf", position: 1 },
    ]);
    expect(await q("select 1 from attachment_blobs")).toHaveLength(1);
    await expect(q("delete from template_attachments where template_id = $1", [copy])).resolves.toBeDefined();
  });

  it("a rep cannot duplicate another rep's template", async () => {
    const { id } = await saveTemplate(otherRep, TPL);
    await expect(duplicateTemplate(rep, id)).rejects.toMatchObject({ code: "not_found" });
  });
});

describe("database guards (migration 0006)", () => {
  it("rejects over-cap template fields written around the app", async () => {
    const insert = (subject: string, text: string, html: string | null) =>
      q("insert into templates (owner_id, name, subject, body_text, body_html) values ($1, 'x', $2, $3, $4)", [rep, subject, text, html]);
    await expect(insert("s".repeat(301), "ok", null)).rejects.toThrow(/templates_subject_len/);
    await expect(insert("ok", "é".repeat(10241), null)).rejects.toThrow(/templates_body_text_len/); // 20482 bytes
    await expect(insert("ok", "ok", "x".repeat(20481))).rejects.toThrow(/templates_body_html_len/);
    await expect(insert("s".repeat(300), "x".repeat(20480), "x".repeat(20480))).resolves.toBeDefined();
  });

  it("a campaign step cannot use a template owned by someone other than the campaign owner", async () => {
    const admin = await createUser("ada@vigor.test", "admin");
    const camp = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const { id: adminTpl } = await saveTemplate(admin, TPL);
    const { id: otherTpl } = await saveTemplate(otherRep, TPL);
    const { id: ownTpl } = await saveTemplate(rep, TPL);
    const step = (actor: string, tpl: string) =>
      withUser(actor, (c) =>
        c.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [camp, tpl]),
      );
    await expect(step(admin, adminTpl)).rejects.toMatchObject({ code: "42501" });
    await expect(step(admin, otherTpl)).rejects.toMatchObject({ code: "42501" });
    await expect(step(rep, otherTpl)).rejects.toMatchObject({ code: "42501" });
    await expect(step(admin, ownTpl)).resolves.toBeDefined();
    // The app path says why.
    await expect(setCampaignTemplate(admin, camp, adminTpl)).rejects.toMatchObject({ code: "template_not_owned" });
  });
});

describe("listEligibleContacts", () => {
  it("lists only contacts that can be emailed now (Task 13: already contacted is listed, with its last send)", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    const ok = await contact("ok@fine.example", { first_name: "Ines", company: "Halyard" });
    await contact("gone@fine.example", { status: "unsubscribed" });
    await contact("bounced@fine.example", { status: "bounced" });
    await contact("blocked@fine.example");
    await contact("x@eu.suppressed.example", { domain: "eu.suppressed.example" });
    await q(
      "insert into suppressions (kind, value, reason) values ('email', 'blocked@fine.example', 'manual'), ('domain', 'suppressed.example', 'client')",
    );
    // Emailed by a teammate 3 days ago, in a campaign that is still running: listed, flagged.
    const done = await contact("done@fine.example", { status: "contacted", last_contacted_at: new Date() });
    const live = await createDraftCampaign(otherRep, { name: "y", mailboxId: otherMailbox });
    const [doneCc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [live, done],
    );
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at) values ($1, 0, $2, now(), 'sent', now() - interval '3 days')",
      [doneCc.id, otherMailbox],
    );
    await q("update campaigns set status = 'running' where id = $1", [live]);
    // Queued in someone else's campaign: left out (it would be refused).
    const busy = await contact("busy@fine.example");
    const [busyCc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [live, busy],
    );
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now())", [busyCc.id, otherMailbox]);
    // Latest message 'unknown' (may have been delivered): listed, flagged; saving it needs the ack.
    const unsure = await contact("unsure@fine.example");
    const [unsureCc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [live, unsure],
    );
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status) values ($1, 0, $2, now(), 'unknown')", [
      unsureCc.id,
      otherMailbox,
    ]);
    // Linked to this draft already (e.g. via import ?campaign=).
    const linked = await contact("linked@fine.example");
    await q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [id, linked]);

    const rows = await listEligibleContacts(rep, id);
    expect(rows.map((r) => [r.email, r.selected])).toEqual([
      ["linked@fine.example", true],
      ["done@fine.example", false],
      ["ok@fine.example", false],
      ["unsure@fine.example", false],
    ]);
    expect(rows[2]).toMatchObject({ id: ok, first_name: "Ines", company: "Halyard", recent_at: null, latest_unknown: false });
    expect(rows[3]).toMatchObject({ id: unsure, latest_unknown: true });
    expect(rows[1].recent_at).toBeTruthy();
    expect(Math.round((Date.now() - new Date(rows[1].recent_at!).getTime()) / 86_400_000)).toBe(3);
  });

  it("listAddableContacts (add-contacts flow) also lists contacts whose latest message is unknown, flagged", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    await q("update campaigns set status = 'completed' where id = $1", [id]);
    const unsure = await contact("unsure@fine.example");
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [id, unsure],
    );
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status) values ($1, 0, $2, now(), 'unknown')", [
      cc.id,
      mailbox,
    ]);
    await contact("ok@fine.example");
    const rows = await listAddableContacts(rep, id);
    expect(rows.map((r) => [r.email, r.latest_unknown, r.in_campaign])).toEqual([
      ["ok@fine.example", false, false],
      ["unsure@fine.example", true, true],
    ]);
    await q("update campaigns set status = 'cancelled' where id = $1", [id]);
    await expect(listAddableContacts(rep, id)).rejects.toMatchObject({ code: "not_addable" });
  });

  it("matches parent-domain suppressions literally: '_' and '%' are not wildcards (Minor 8)", async () => {
    const id = await createDraftCampaign(rep, { name: "x", mailboxId: mailbox });
    await q(
      "insert into suppressions (kind, value, reason) values ('domain', 'ac_e.example', 'client'), ('domain', 'b%.example', 'client')",
    );
    await contact("a@sub.acme.example"); // would match '%.ac_e.example' as a LIKE pattern
    await contact("b@sub.bzz.example"); // would match '%.b%.example'
    await contact("c@sub.ac_e.example"); // a real subdomain of a suppressed domain
    await contact("d@ac_e.example"); // the suppressed domain itself
    await contact("e@xac_e.example"); // not a subdomain: no dot boundary
    const rows = await listEligibleContacts(rep, id);
    expect(rows.map((r) => r.email)).toEqual(["a@sub.acme.example", "b@sub.bzz.example", "e@xac_e.example"]);
  });
});
