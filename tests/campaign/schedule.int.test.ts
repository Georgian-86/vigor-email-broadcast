import { createDraftCampaign } from "@/lib/campaign/draft";
import { getCampaign } from "@/lib/campaign/queries";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Sender } from "@/lib/gmail/client";
import { runTick, type TickDeps } from "@/lib/engine/tick";
import {
  CampaignError,
  UnresolvedPlaceholders,
  cancelCampaign,
  pauseCampaign,
  resumeCampaign,
  scheduleCampaign,
} from "@/lib/campaign/schedule";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

const ENV = {
  ALLOWED_DOMAIN: "vigor.test",
  APP_BASE_URL: "https://test.invalid",
  UNSUBSCRIBE_SECRET: "u".repeat(32),
  SENDING_ENABLED: "true",
};
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

let pool: Pool;
let rep: string;
let otherRep: string;
let admin: string;
let mailbox: string;
let otherMailbox: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

function fakeSender() {
  const sent: string[] = [];
  const senderFor = (mb: string): Sender => ({
    dryRun: false,
    async send() {
      sent.push(mb);
      return { id: `gm_${sent.length}`, threadId: `th_${sent.length}` };
    },
    async createDraft() {
      sent.push(mb);
      return { id: `dr_${sent.length}`, messageId: `gm_${sent.length}`, threadId: `th_${sent.length}` };
    },
    async sendMime() {
      sent.push(mb);
      return { id: `gm_${sent.length}`, threadId: `th_${sent.length}` };
    },
    async createDraftMime() {
      sent.push(mb);
      return { id: `dr_${sent.length}`, messageId: `gm_${sent.length}`, threadId: `th_${sent.length}` };
    },
    async threadReplyState() {
      return "none";
    },
  });
  return { sent, senderFor };
}
const tickDeps = (senderFor: TickDeps["senderFor"]): TickDeps => ({
  senderFor,
  now: () => new Date(),
  rng: () => 0.5,
  env: ENV,
});

let seq = 0;
/** A draft campaign with a step-0 template and `contacts` linked contacts (all-day window, every day). */
async function draft(
  opts: {
    owner?: string;
    mailboxId?: string;
    contacts?: { company?: string | null; first_name?: string | null }[];
    subject?: string;
    text?: string;
    html?: string | null;
    startAt?: Date | null;
    window?: [string, string];
    sendDays?: number[];
    status?: string;
  } = {},
) {
  const owner = opts.owner ?? rep;
  const [c] = await q<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, 'Q1 agencies', 'send', 'draft', 'UTC', $3, $4, $5, $6) returning id`,
    [
      owner,
      opts.mailboxId ?? mailbox,
      opts.window?.[0] ?? "00:00",
      opts.window?.[1] ?? "23:59:59",
      opts.sendDays ?? ALL_DAYS,
      opts.startAt === undefined ? null : opts.startAt,
    ],
  );
  const [t] = await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text, body_html) values ($1, 'Intro', $2, $3, $4) returning id",
    [
      owner,
      opts.subject ?? "Hello {{first_name}}",
      opts.text ?? "Hi {{first_name}}, a note about {{company}}.",
      opts.html ?? null,
    ],
  );
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c.id, t.id]);
  // Step 0 is locked outside draft (0013): add it first, then set the status.
  await q("update campaigns set status = $2 where id = $1", [c.id, opts.status ?? "draft"]);
  const emails: string[] = [];
  for (const contact of opts.contacts ?? [{}, {}, {}]) {
    const email = `p${seq++}@prospect-${seq}.example`;
    emails.push(email);
    const [co] = await q<{ id: string }>(
      "insert into contacts (email, first_name, company) values ($1, $2, $3) returning id",
      [email, contact.first_name === undefined ? "ines" : contact.first_name, contact.company === undefined ? "Halyard" : contact.company],
    );
    await q("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2)", [c.id, co.id]);
  }
  return { id: c.id, templateId: t.id, emails };
}

const messages = (campaignId: string) =>
  q<{ id: string; status: string; due_at: Date; step_no: number; mailbox_id: string; error: string | null }>(
    `select m.* from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
      where cc.campaign_id = $1 order by m.created_at`,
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
     delete from campaigns; delete from attachments; delete from templates; delete from attachment_blobs;
     delete from contacts; delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rita@vigor.test");
  otherRep = await createUser("omar@vigor.test");
  admin = await createUser("ada@vigor.test", "admin");
  await pool.query("update profiles set full_name = initcap(split_part(email, '@', 1))");
  mailbox = await createMailbox(rep, { email: "rita@vigor.test" });
  otherMailbox = await createMailbox(otherRep, { email: "omar@vigor.test" });
});

describe("scheduleCampaign", () => {
  it("schedules a draft-mode campaign on an oauth mailbox", async () => {
    await q("update mailboxes set auth_mode = 'oauth' where id = $1", [mailbox]);
    const c = await draft();
    await q("update campaigns set mode = 'draft' where id = $1", [c.id]);
    await scheduleCampaign(c.id, rep);
    expect(await status(c.id)).toBe("scheduled");
    expect(await messages(c.id)).toHaveLength(c.emails.length);
  });

  it("a campaign created on an oauth mailbox defaults to mode send; dwd stays draft", async () => {
    const dwd = await createDraftCampaign(rep, { name: "a", mailboxId: mailbox });
    await q("update mailboxes set auth_mode = 'oauth' where id = $1", [mailbox]);
    const oauth = await createDraftCampaign(rep, { name: "b", mailboxId: mailbox });
    const rows = await q<{ id: string; mode: string }>("select id, mode from campaigns where id = any($1)", [[dwd, oauth]]);
    expect(rows.find((r) => r.id === dwd)?.mode).toBe("draft");
    expect(rows.find((r) => r.id === oauth)?.mode).toBe("send");
  });

  it("throws UnresolvedPlaceholders when a row is missing company and has no fallback", async () => {
    const c = await draft({ contacts: [{}, { company: null }, { company: "  " }] });
    const err = await scheduleCampaign(c.id, rep).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    const u = err as UnresolvedPlaceholders;
    expect(u.total).toBe(2);
    expect(u.rows).toEqual([
      { email: c.emails[1], missing: ["company"] },
      { email: c.emails[2], missing: ["company"] },
    ]);
    // Nothing was queued and the campaign is still a draft (one transaction).
    expect(await messages(c.id)).toEqual([]);
    expect(await status(c.id)).toBe("draft");
  });

  it("reports at most 10 example rows but the full total", async () => {
    const c = await draft({ contacts: Array.from({ length: 12 }, () => ({ company: null })) });
    const err = (await scheduleCampaign(c.id, rep).catch((e: unknown) => e)) as UnresolvedPlaceholders;
    expect(err.rows).toHaveLength(10);
    expect(err.total).toBe(12);
  });

  it("checks the html part too, and a fallback resolves a missing field", async () => {
    const c = await draft({
      contacts: [{ company: null }],
      text: "Hi {{first_name}}, about {{company|your team}}.",
      html: "<p>Hi {{first_name}} at {{company}}</p>",
    });
    const err = (await scheduleCampaign(c.id, rep).catch((e: unknown) => e)) as UnresolvedPlaceholders;
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    expect(err.rows[0].missing).toEqual(["company"]);

    await q("update templates set body_html = '<p>Hi {{first_name}} at {{company|your team}}</p>' where id = $1", [
      c.templateId,
    ]);
    expect(await scheduleCampaign(c.id, rep)).toMatchObject({ queued: 1, refused: [] });
  });

  it("queues one step-0 message per contact, due no earlier than start_at, and audits", async () => {
    const startAt = new Date(Date.now() + 3 * 86_400_000);
    const c = await draft({ startAt });
    expect(await scheduleCampaign(c.id, rep)).toMatchObject({ queued: 3, refused: [] });
    const rows = await messages(c.id);
    expect(rows).toHaveLength(3);
    for (const m of rows) {
      expect(m).toMatchObject({ status: "queued", step_no: 0, mailbox_id: mailbox });
      expect(m.due_at.getTime()).toBeGreaterThanOrEqual(startAt.getTime());
    }
    expect(await status(c.id)).toBe("scheduled");
    const ev = await q<{ actor_id: string; payload: Record<string, unknown> }>(
      "select actor_id, payload from events where type = 'campaign.scheduled' and entity_id = $1",
      [c.id],
    );
    expect(ev).toEqual([{ actor_id: rep, payload: { queued: 3, contacts: 3, refused: 0 } }]);
  });

  it("moves due_at to the next sending window", async () => {
    // Window 09:00-10:00 UTC on Mondays only; start on a Tuesday afternoon.
    const startAt = new Date("2030-01-01T15:00:00Z"); // Tuesday
    const c = await draft({ startAt, window: ["09:00", "10:00"], sendDays: [1], contacts: [{}] });
    await scheduleCampaign(c.id, rep, new Date("2029-12-30T00:00:00Z"));
    const [m] = await messages(c.id);
    expect(m.due_at.toISOString()).toBe("2030-01-07T09:00:00.000Z");
  });

  it("uses now when start_at is empty or in the past", async () => {
    const now = new Date();
    const c = await draft({ startAt: new Date(now.getTime() - 86_400_000), contacts: [{}] });
    await scheduleCampaign(c.id, rep, now);
    const [m] = await messages(c.id);
    expect(m.due_at.getTime()).toBeGreaterThanOrEqual(now.getTime() - 1000);
  });

  it("is idempotent: scheduling again does not duplicate messages", async () => {
    const c = await draft();
    await scheduleCampaign(c.id, rep);
    expect(await scheduleCampaign(c.id, rep)).toMatchObject({ queued: 0, refused: [] });
    expect(await messages(c.id)).toHaveLength(3);
    const results = await Promise.all([scheduleCampaign(c.id, rep), scheduleCampaign(c.id, rep)]);
    expect(results).toEqual([{ queued: 0, refused: [] }, { queued: 0, refused: [] }]);
    expect(await messages(c.id)).toHaveLength(3);
  });

  it("concurrent first schedules queue each contact once", async () => {
    const c = await draft();
    const results = await Promise.all([scheduleCampaign(c.id, rep), scheduleCampaign(c.id, rep)]);
    expect(results.map((r) => r.queued).sort()).toEqual([0, 3]);
    expect(await messages(c.id)).toHaveLength(3);
  });

  it("a rep cannot schedule on another rep's mailbox (RLS error)", async () => {
    const c = await draft({ mailboxId: otherMailbox });
    await expect(scheduleCampaign(c.id, rep)).rejects.toThrow(/row-level security/);
    expect(await messages(c.id)).toEqual([]);
    expect(await status(c.id)).toBe("draft");
  });

  it("a rep cannot schedule another rep's campaign", async () => {
    const c = await draft({ owner: otherRep, mailboxId: otherMailbox });
    await expect(scheduleCampaign(c.id, rep)).rejects.toMatchObject({ code: "not_found" });
    expect(await messages(c.id)).toEqual([]);
  });

  it("an admin schedules a rep's campaign, but only on the owner's own mailbox", async () => {
    const ok = await draft({ contacts: [{}] });
    expect(await scheduleCampaign(ok.id, admin)).toEqual({ queued: 1, refused: [] });
    const crossed = await draft({ mailboxId: otherMailbox, contacts: [{}] });
    await expect(scheduleCampaign(crossed.id, admin)).rejects.toMatchObject({ code: "mailbox_not_owned" });
  });

  it("rejects tracking markup in the html part (R26), even if saved around the editor", async () => {
    const c = await draft({ html: '<p>Hi {{first_name}}</p><img src="https://t.example/p.gif">' });
    await expect(scheduleCampaign(c.id, rep)).rejects.toMatchObject({ code: "template_invalid" });
    const spun = await draft({ html: "<p>Hi</p><{im|im}g src=x>" });
    await expect(scheduleCampaign(spun.id, rep)).rejects.toMatchObject({ code: "template_invalid" });
    expect(await messages(c.id)).toEqual([]);
  });

  it("refuses a step template owned by someone other than the campaign owner (R28)", async () => {
    const c = await draft({ contacts: [{}] });
    const [t] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Theirs', 'Hi', 'Hello') returning id",
      [otherRep],
    );
    await q("update campaign_steps set template_id = $2 where campaign_id = $1", [c.id, t.id]); // around RLS
    await expect(scheduleCampaign(c.id, admin)).rejects.toMatchObject({ code: "template_not_owned" });
    expect(await messages(c.id)).toEqual([]);
  });

  it("rejects fields validateTemplate refuses (R25), though the database caps lengths too (0006)", async () => {
    await expect(draft({ subject: "s".repeat(301) })).rejects.toThrow(/templates_subject_len/);
    const blank = await draft({ text: "   " });
    await expect(scheduleCampaign(blank.id, rep)).rejects.toMatchObject({ code: "template_invalid" });
  });

  it("rejects malformed placeholders the tick would fail on", async () => {
    const c = await draft({ text: "Hi {{first name}}" });
    await expect(scheduleCampaign(c.id, rep)).rejects.toMatchObject({ code: "template_invalid" });
  });

  it("refuses campaigns with no contacts, no template or a non-draft status (attachments no longer refused)", async () => {
    const empty = await draft({ contacts: [] });
    await expect(scheduleCampaign(empty.id, rep)).rejects.toMatchObject({ code: "no_contacts" });

    const noStep = await draft();
    await q("delete from campaign_steps where campaign_id = $1", [noStep.id]);
    await expect(scheduleCampaign(noStep.id, rep)).rejects.toMatchObject({ code: "no_template" });

    // Task 14: attachments are supported now (template attachments); the phase-1 table is ignored.
    const attached = await draft();
    await q(
      "insert into attachments (campaign_id, storage_path, filename, mime, size_bytes) values ($1, 'x', 'deck.pdf', 'application/pdf', 1)",
      [attached.id],
    );
    await expect(scheduleCampaign(attached.id, rep)).resolves.toMatchObject({ queued: 3, refused: [] });

    const done = await draft({ status: "cancelled" });
    await expect(scheduleCampaign(done.id, rep)).rejects.toMatchObject({ code: "not_schedulable" });
    expect(new CampaignError("not_found").message).toMatch(/not found/i);
  });

  it("Task 14: a template with attachments schedules, and its attachments are then frozen (R28 lock)", async () => {
    const c = await draft();
    const [{ template_id }] = await q<{ template_id: string }>("select template_id from campaign_steps where campaign_id = $1", [c.id]);
    const sha = "c".repeat(64);
    await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 10, 'application/pdf')", [sha]);
    await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [template_id, sha]);
    await expect(scheduleCampaign(c.id, rep)).resolves.toMatchObject({ queued: 3, refused: [] });
    await expect(q("delete from template_attachments where template_id = $1", [template_id])).rejects.toThrow(/template_locked/);
  });

  it("Task 14 I2: the campaign view counts messages not sent because an attachment was unavailable", async () => {
    const c = await draft();
    await scheduleCampaign(c.id, rep);
    expect((await getCampaign(rep, c.id))?.attachmentFailures).toBe(0);
    await q(
      `update messages set status = 'failed', error = 'attachment_unavailable'
        where id = (select m.id from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
                     where cc.campaign_id = $1 limit 1)`,
      [c.id],
    );
    expect((await getCampaign(rep, c.id))?.attachmentFailures).toBe(1);
  });

  it("refuses a window that can never send", async () => {
    const c = await draft({ window: ["17:00", "09:00"] });
    await expect(scheduleCampaign(c.id, rep)).rejects.toMatchObject({ code: "invalid_window" });
    const empty = await draft({ window: ["09:00", "09:00"] });
    await expect(scheduleCampaign(empty.id, rep)).rejects.toMatchObject({ code: "invalid_window" });
  });

  it("Send now (always-open window, no start_at) queues due now at any local hour and records the start", async () => {
    // Asia/Kolkata is UTC+5:30: local 00:00, 12:00 and 23:59:59 on a Sunday.
    for (const nowIso of ["2026-12-05T18:30:00Z", "2026-12-06T06:30:00Z", "2026-12-06T18:29:59Z"]) {
      const now = new Date(nowIso);
      const c = await draft({ window: ["00:00", "24:00"], contacts: [{}, {}] });
      await q("update campaigns set timezone = 'Asia/Kolkata' where id = $1", [c.id]);
      expect(await scheduleCampaign(c.id, rep, now)).toEqual({ queued: 2, refused: [] });
      for (const m of await messages(c.id)) expect(m.due_at).toEqual(now);
      const [row] = await q<{ start_at: Date; window_end: string }>(
        "select start_at, window_end::text as window_end from campaigns where id = $1",
        [c.id],
      );
      expect(row).toEqual({ start_at: now, window_end: "24:00:00" });
    }
  });

  it("keeps a start_at the rep chose", async () => {
    const startAt = new Date("2030-01-07T10:00:00Z");
    const c = await draft({ startAt, contacts: [{}] });
    await scheduleCampaign(c.id, rep, new Date("2029-12-30T00:00:00Z"));
    const [row] = await q<{ start_at: Date }>("select start_at from campaigns where id = $1", [c.id]);
    expect(row.start_at).toEqual(startAt);
  });
});

describe("the tick re-checks the template before sending (R27)", () => {
  const failedEvents = (id: string) =>
    q<{ payload: { error: string } }>("select payload from events where type = 'message.failed' and entity_id = $1", [id]);

  it.each([
    ['<{img|img} s{r|r}c="https://t.example/p.gif">', "a generated tag in the stored source"],
    ['<p>Hi</p>{<|<}img src="https://t.example/p.gif">', "markup that only appears after spintax"],
    ['<p style="background:u&#114;l(https://t.example/p.gif)">Hi</p>', "an inline style"],
  ])("a template changed after scheduling to %s fails the message without calling Gmail (%s)", async (html) => {
    const c = await draft({ contacts: [{}], html: "<p>Hi {{first_name}}</p>" });
    await scheduleCampaign(c.id, rep);
    await q("update templates set body_html = $2 where id = $1", [c.templateId, html]);

    const fake = fakeSender();
    await runTick(tickDeps(fake.senderFor));
    expect(fake.sent).toEqual([]);
    const [m] = await messages(c.id);
    expect(m).toMatchObject({ status: "failed", error: "template_policy" });
    expect(await failedEvents(m.id)).toEqual([{ payload: { error: "template_policy" } }]);
  });
});

describe("pause, resume and cancel", () => {
  it("pause stops the tick from sending; resume lets it send", async () => {
    const c = await draft({ contacts: [{}] });
    await scheduleCampaign(c.id, rep);
    await pauseCampaign(c.id, rep);
    expect(await status(c.id)).toBe("paused");

    const fake = fakeSender();
    await runTick(tickDeps(fake.senderFor));
    expect(fake.sent).toEqual([]);
    expect((await messages(c.id))[0].status).toBe("queued");

    await resumeCampaign(c.id, rep);
    expect(await status(c.id)).toBe("scheduled");
    await runTick(tickDeps(fake.senderFor));
    expect(fake.sent).toEqual(["rita@vigor.test"]);
    expect((await messages(c.id))[0].status).toBe("sent");
    expect(await status(c.id)).toBe("running");
  });

  it("resume returns a campaign that already sent to running", async () => {
    const c = await draft({ contacts: [{}, {}] });
    await scheduleCampaign(c.id, rep);
    const fake = fakeSender();
    await runTick(tickDeps(fake.senderFor));
    await pauseCampaign(c.id, rep);
    await resumeCampaign(c.id, rep);
    expect(await status(c.id)).toBe("running");
  });

  it("cancel sets every queued message to cancelled and leaves sent ones alone", async () => {
    const c = await draft({ contacts: [{}, {}, {}] });
    await scheduleCampaign(c.id, rep);
    await runTick(tickDeps(fakeSender().senderFor)); // sends one
    expect(await cancelCampaign(c.id, rep)).toEqual({ cancelled: 2 });
    const rows = await messages(c.id);
    expect(rows.map((m) => m.status).sort()).toEqual(["cancelled", "cancelled", "sent"]);
    expect(rows.filter((m) => m.status === "cancelled").every((m) => m.error === "campaign_cancelled")).toBe(true);
    expect(await status(c.id)).toBe("cancelled");
    const types = await q<{ type: string }>("select type from events where entity_id = $1 order by created_at", [c.id]);
    expect(types.map((t) => t.type)).toEqual(expect.arrayContaining(["campaign.scheduled", "campaign.cancelled"]));
  });

  it("only the owner or an admin can pause, resume or cancel", async () => {
    const c = await draft({ contacts: [{}] });
    await scheduleCampaign(c.id, rep);
    await expect(pauseCampaign(c.id, otherRep)).rejects.toMatchObject({ code: "not_found" });
    await expect(cancelCampaign(c.id, otherRep)).rejects.toMatchObject({ code: "not_found" });
    expect(await status(c.id)).toBe("scheduled");
    expect((await messages(c.id))[0].status).toBe("queued");

    await pauseCampaign(c.id, admin);
    await expect(resumeCampaign(c.id, otherRep)).rejects.toMatchObject({ code: "not_found" });
    await resumeCampaign(c.id, admin);
    expect(await cancelCampaign(c.id, admin)).toEqual({ cancelled: 1 });
  });

  it("refuses transitions that make no sense", async () => {
    const c = await draft({ contacts: [{}] });
    await expect(pauseCampaign(c.id, rep)).rejects.toMatchObject({ code: "not_pausable" });
    await expect(resumeCampaign(c.id, rep)).rejects.toMatchObject({ code: "not_resumable" });
    await cancelCampaign(c.id, rep);
    await expect(cancelCampaign(c.id, rep)).rejects.toMatchObject({ code: "not_cancellable" });
  });

describe("scheduleCampaign: Task 13 review C1 (shared classifier at schedule time)", () => {
  /** An 'unknown' message to `email` in a teammate's campaign, claimed an hour ago. */
  async function unknownTo(email: string) {
    const [co] = await q<{ id: string }>("select id from contacts where email = $1", [email]);
    const [camp] = await q<{ id: string }>(
      "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'Other', 'send', 'running') returning id",
      [otherRep, otherMailbox],
    );
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [camp.id, co.id],
    );
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, claimed_at) values ($1, 0, $2, now(), 'unknown', now() - interval '1 hour')",
      [cc.id, otherMailbox],
    );
    return co.id;
  }

  it("a draft contact whose latest message went 'unknown' is skipped (not queued) without an acknowledgement", async () => {
    const c = await draft();
    const unsure = await unknownTo(c.emails[0]);
    const res = await scheduleCampaign(c.id, rep);
    expect(res.queued).toBe(2);
    expect(res.refused).toEqual([expect.objectContaining({ contactId: unsure, reason: "unknown_unacked" })]);
    const [row] = await q<{ status: string }>("select status from campaign_contacts where campaign_id = $1 and contact_id = $2", [
      c.id,
      unsure,
    ]);
    expect(row.status).toBe("skipped");
    expect(await messages(c.id)).toHaveLength(2);
  });

  it("with the wizard's acknowledgement (campaign_contacts.unknown_ack_at) it is queued and the ack is copied", async () => {
    const c = await draft({ contacts: [{}] });
    const unsure = await unknownTo(c.emails[0]);
    await q("update campaign_contacts set unknown_ack_at = now() where campaign_id = $1 and contact_id = $2", [c.id, unsure]);
    expect(await scheduleCampaign(c.id, rep)).toMatchObject({ queued: 1, refused: [] });
    const [m] = await q<{ recent_contact_ack_at: Date | null }>(
      "select m.recent_contact_ack_at from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id where cc.campaign_id = $1",
      [c.id],
    );
    expect(m.recent_contact_ack_at).toBeInstanceOf(Date);
  });

  it("F1: an acknowledgement older than a newer 'unknown' message does not cover it", async () => {
    const c = await draft({ contacts: [{}, {}] });
    const unsure = await unknownTo(c.emails[0]); // U1, claimed an hour ago
    // The rep acknowledged U1 half an hour ago...
    await q("update campaign_contacts set unknown_ack_at = now() - interval '30 minutes' where campaign_id = $1 and contact_id = $2", [
      c.id,
      unsure,
    ]);
    // ...then a teammate's later email (U2) to the same contact also went 'unknown'.
    const [camp] = await q<{ id: string }>(
      "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'Later', 'send', 'running') returning id",
      [otherRep, otherMailbox],
    );
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [camp.id, unsure],
    );
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, claimed_at) values ($1, 0, $2, now(), 'unknown', now() - interval '10 minutes')",
      [cc.id, otherMailbox],
    );
    const res = await scheduleCampaign(c.id, rep);
    expect(res).toMatchObject({ queued: 1, refused: [expect.objectContaining({ contactId: unsure, reason: "unknown_unacked" })] });

    // A fresh acknowledgement (after U2) covers it.
    await q("update campaign_contacts set status = 'active', unknown_ack_at = now() where campaign_id = $1 and contact_id = $2", [
      c.id,
      unsure,
    ]);
    expect(await scheduleCampaign(c.id, rep)).toMatchObject({ queued: 1, refused: [] });
  });

  it("F2: refused rows are skipped by row, not by contact (an earlier queued round stays active)", async () => {
    const c = await draft({ contacts: [{}] });
    const [r1] = await q<{ id: string; contact_id: string }>("select id, contact_id from campaign_contacts where campaign_id = $1", [c.id]);
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now())", [r1.id, mailbox]);
    const [r2] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id, round) values ($1, $2, 2) returning id",
      [c.id, r1.contact_id],
    );
    const res = await scheduleCampaign(c.id, rep);
    expect(res).toMatchObject({ queued: 0, refused: [expect.objectContaining({ reason: "in_flight" })] });
    const st = await q<{ id: string; status: string }>("select id, status from campaign_contacts where campaign_id = $1", [c.id]);
    expect(Object.fromEntries(st.map((r) => [r.id, r.status]))).toEqual({ [r1.id]: "active", [r2.id]: "skipped" });
  });

  it("suppressed (since the draft was built) and queued-elsewhere contacts are skipped too; all refused fails", async () => {
    const c = await draft({ contacts: [{}, {}] });
    await q("insert into suppressions (kind, value, reason) values ('email', $1, 'manual')", [c.emails[0]]);
    const [co] = await q<{ id: string }>("select id from contacts where email = $1", [c.emails[1]]);
    const other = await draft({ owner: otherRep, mailboxId: otherMailbox, contacts: [] });
    const [cc] = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [other.id, co.id],
    );
    await q("insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now())", [cc.id, otherMailbox]);
    const err = await scheduleCampaign(c.id, rep).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(CampaignError);
    expect((err as CampaignError).code).toBe("no_contacts");
    expect(await status(c.id)).toBe("draft"); // rolled back
    expect(await messages(c.id)).toHaveLength(0);
  });
});
});
