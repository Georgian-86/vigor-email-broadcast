import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { google } from "googleapis";
import { GmailAuthError, GmailConfigError, GmailSendError, senderFromEnv, type Sender } from "@/lib/gmail/client";
import { nextWindowStart } from "@/lib/engine/pacing";
import { runTick, type TickDeps } from "@/lib/engine/tick";
import { POST } from "@/app/api/engine/tick/route";
import { isPublicPath } from "@/lib/auth/paths";
import { memoryStore } from "@/lib/attachments/store";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

const ENV = {
  ALLOWED_DOMAIN: "vigor.test",
  APP_BASE_URL: "https://test.invalid",
  COMPANY_POSTAL_ADDRESS: "Vigor Launchpad, 1 Main St, Springfield",
  UNSUBSCRIBE_SECRET: "u".repeat(32),
  SENDING_ENABLED: "true",
};
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

let pool: Pool;
let ownerId: string;
let mailboxId: string;
let mailboxEmail: string;

type Call = { kind: "send" | "draft"; mailbox: string; raw: string; threadId?: string; media?: boolean };

/** Records every call; `fail` (if set) is thrown instead of returning ids. */
function fakeSender(opts: { dryRun?: boolean } = {}) {
  const calls: Call[] = [];
  let n = 0;
  const state: { fail?: () => Error } = {};
  const senderFor = (mailbox: string): Sender => ({
    dryRun: opts.dryRun ?? false,
    async send(raw, threadId, o) {
      calls.push({ kind: "send", mailbox, raw, threadId, ...(o?.media ? { media: true } : {}) });
      if (state.fail) throw state.fail();
      n++;
      return { id: `gm_${n}`, threadId: `th_${n}` };
    },
    async createDraft(raw, threadId, o) {
      calls.push({ kind: "draft", mailbox, raw, threadId, ...(o?.media ? { media: true } : {}) });
      if (state.fail) throw state.fail();
      n++;
      return { id: `dr_${n}`, messageId: `gm_${n}`, threadId: `th_${n}` };
    },
  });
  return { calls, senderFor, state };
}

const deps = (senderFor: TickDeps["senderFor"], over: Partial<TickDeps> = {}): TickDeps => ({
  senderFor,
  now: () => new Date(),
  rng: () => 0.5,
  env: ENV,
  ...over,
});

/** Decoded MIME: header folding undone, quoted-printable body decoded. */
function decodeMime(raw: string): string {
  const mime = Buffer.from(raw, "base64url").toString("utf8");
  const i = mime.indexOf("\r\n\r\n");
  const head = mime.slice(0, i).replace(/\r\n[ \t]+/g, " ");
  const body = mime
    .slice(i)
    .replace(/=\r\n/g, "")
    .replace(/=([0-9A-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
  return head + body;
}

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];
const msg = async (id: string) =>
  (await q<Record<string, unknown>>("select * from messages where id = $1", [id]))[0];
const events = async (type: string) =>
  q<{ entity_id: string; payload: Record<string, unknown> }>(
    "select entity_id, payload from events where type = $1 order by created_at",
    [type],
  );

/** A send-ready campaign: all-day window every day, a step-0 template, one due message. */
async function seed(
  opts: {
    mode?: "send" | "draft";
    campaignStatus?: "scheduled" | "running" | "paused" | "cancelled" | "completed" | "draft";
    subject?: string;
    html?: string;
    owner?: string;
    body?: string;
    mailbox?: string;
    dueIn?: string;
  } = {},
) {
  const mb = opts.mailbox ?? mailboxId;
  const c = await createCampaignWithMessage({
    ownerId: opts.owner ?? ownerId,
    mailboxId: mb,
    campaignStatus: opts.campaignStatus ?? "running",
    dueIn: opts.dueIn,
  });
  await pool.query(
    `update campaigns set mode = $2, timezone = 'UTC', window_start = '00:00', window_end = '23:59:59',
       send_days = $3 where id = $1`,
    [c.campaignId, opts.mode ?? "send", ALL_DAYS],
  );
  const t = await q<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text, body_html) values ($1, 't', $2, $3, $4) returning id",
    [
      opts.owner ?? ownerId,
      opts.subject ?? "Hello {{first_name}}",
      opts.body ?? "Hi {{first_name}}, a quick note about {{company}}.",
      opts.html ?? null,
    ],
  );
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [
    c.campaignId,
    t[0].id,
  ]);
  await pool.query("update contacts set first_name = 'asha', company = 'Acme' where id = $1", [c.contactId]);
  const email = (await q<{ email: string }>("select email from contacts where id = $1", [c.contactId]))[0].email;
  return { ...c, email };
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
    `delete from events; delete from suppressions; delete from messages; delete from campaign_contacts;
     delete from campaign_steps; delete from templates; delete from campaigns; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  ownerId = await createUser("rep@vigor.test");
  await pool.query("update profiles set full_name = 'Rita Rep' where id = $1", [ownerId]);
  mailboxEmail = "rita@vigor.test";
  mailboxId = await createMailbox(ownerId, { email: mailboxEmail });
});

describe("runTick: send path", () => {
  it("sends one due message, records gmail ids, reserves the gap and logs message.sent", async () => {
    const s = await seed({ campaignStatus: "scheduled" });
    const f = fakeSender();
    const before = Date.now();
    const r = await runTick(deps(f.senderFor));
    const after = Date.now();

    expect(f.calls).toHaveLength(1);
    expect(f.calls[0]).toMatchObject({ kind: "send", mailbox: mailboxEmail, threadId: undefined });
    expect(r).toMatchObject({ processed: 1, sent: 1, drafted: 0, failed: 0, unknown: 0 });
    expect(r.aborted).toBeUndefined();

    const m = await msg(s.messageId);
    expect(m).toMatchObject({
      status: "sent",
      gmail_message_id: "gm_1",
      gmail_thread_id: "th_1",
      rfc822_message_id: `<${s.messageId}@vigor.test>`,
      subject: "Hello Asha",
      error: null,
    });
    expect(m.sent_at).toBeInstanceOf(Date);

    const mb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    const gap = mb.next_send_at.getTime();
    expect(gap).toBeGreaterThanOrEqual(before + 90_000);
    expect(gap).toBeLessThanOrEqual(after + 300_000);

    const sent = await events("message.sent");
    expect(sent).toHaveLength(1);
    expect(sent[0].entity_id).toBe(s.messageId);
    expect(sent[0].payload).toMatchObject({ gmail_message_id: "gm_1", gmail_thread_id: "th_1" });
    expect(sent[0].payload.dry_run).toBeUndefined();
    expect(JSON.stringify(sent[0].payload)).not.toContain("@");
  });

  it("updates contact last_contacted_*, campaign_contact thread id and moves campaign scheduled -> running", async () => {
    const s = await seed({ campaignStatus: "scheduled" });
    await runTick(deps(fakeSender().senderFor));
    const contact = (await q("select status, last_contacted_at, last_contacted_by from contacts where id = $1", [s.contactId]))[0];
    expect(contact.status).toBe("contacted");
    expect(contact.last_contacted_at).toBeInstanceOf(Date);
    expect(contact.last_contacted_by).toBe(ownerId);
    const cc = (await q("select gmail_thread_id from campaign_contacts where id = $1", [s.campaignContactId]))[0];
    expect(cc.gmail_thread_id).toBe("th_1");
    const camp = (await q("select status from campaigns where id = $1", [s.campaignId]))[0];
    expect(camp.status).toBe("running");
  });

  it("passes MIME with List-Unsubscribe, postal address, plain text and our Message-ID; no tracking", async () => {
    const s = await seed();
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain(`Message-ID: <${s.messageId}@vigor.test>`);
    expect(mime).toMatch(
      new RegExp(`List-Unsubscribe: <mailto:${mailboxEmail}\\?subject=unsubscribe>, <https://test\\.invalid/u/v1\\.`),
    );
    expect(mime).toContain("List-Unsubscribe-Post: List-Unsubscribe=One-Click");
    expect(mime).toContain("Content-Type: text/plain");
    expect(mime).toContain("Vigor Launchpad, 1 Main St, Springfield");
    expect(mime).toContain(`To: ${s.email}`);
    expect(mime).toContain("From: Rita Rep <rita@vigor.test>");
    expect(mime).toContain("Hi Asha, a quick note about Acme.");
    expect(mime).not.toMatch(/<img/i);
  });

  it("two due messages on one mailbox: only one is sent this tick", async () => {
    await seed();
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(1);
    expect(r.sent).toBe(1);
    const counts = await q<{ status: string; n: number }>(
      "select status, count(*)::int n from messages group by status order by status",
    );
    expect(counts).toEqual([
      { status: "queued", n: 1 },
      { status: "sent", n: 1 },
    ]);
  });

  it("two concurrent ticks on the same mailbox send exactly one message", async () => {
    await seed();
    await seed();
    const f = fakeSender();
    const [a, b] = await Promise.all([runTick(deps(f.senderFor)), runTick(deps(f.senderFor))]);
    expect(f.calls).toHaveLength(1);
    expect(a.sent + b.sent).toBe(1);
    expect((await q("select 1 from messages where status = 'sent'")).length).toBe(1);
  });

  it("sends one message per mailbox per tick across several mailboxes", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    await seed();
    await seed({ mailbox: mb2 });
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.sent).toBe(2);
    expect(f.calls.map((c) => c.mailbox).sort()).toEqual(["rita2@vigor.test", "rita@vigor.test"]);
  });
});

describe("runTick: drafts", () => {
  it("mode draft creates a draft, sets sent_at and counts toward the cap", async () => {
    const s = await seed({ mode: "draft" });
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toEqual([expect.objectContaining({ kind: "draft" })]);
    expect(r).toMatchObject({ drafted: 1, sent: 0 });
    const m = await msg(s.messageId);
    expect(m).toMatchObject({ status: "drafted", gmail_message_id: "gm_1", gmail_thread_id: "th_1" });
    expect(m.sent_at).toBeInstanceOf(Date);
    expect((await events("message.drafted"))[0].payload).toMatchObject({ draft_id: "dr_1" });
    expect((await q("select sent_today($1, 'UTC') n", [mailboxId]))[0].n).toBe(1);
    const contact = (await q("select last_contacted_by from contacts where id = $1", [s.contactId]))[0];
    expect(contact.last_contacted_by).toBe(ownerId);
  });
});

describe("runTick: caps and gap (checked before claim)", () => {
  it("mailbox at cap: nothing claimed, skipped.cap", async () => {
    await pool.query("update mailboxes set max_daily = 1 where id = $1", [mailboxId]);
    const done = await seed();
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.cap).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
    expect(await events("message.claimed")).toHaveLength(0);
  });

  it("an unknown row counts toward sent_today and the cap", async () => {
    await pool.query("update mailboxes set max_daily = 1 where id = $1", [mailboxId]);
    const u = await seed();
    await pool.query("update messages set status = 'unknown', claimed_at = now() where id = $1", [u.messageId]);
    expect((await q("select sent_today($1, 'UTC') n", [mailboxId]))[0].n).toBe(1);
    expect((await q("select domain_sent_today('UTC') n"))[0].n).toBe(1);
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.cap).toBe(1);
  });

  it("domain cap reached: skipped.domain_cap", async () => {
    const other = await createMailbox(ownerId, { email: "other@vigor.test" });
    const done = await seed({ mailbox: other });
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { env: { ...ENV, DOMAIN_DAILY_CAP: "1" } }));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.domain_cap).toBe(2);
  });

  it("next_send_at in the future: skipped.gap", async () => {
    await pool.query("update mailboxes set next_send_at = now() + interval '2 minutes' where id = $1", [mailboxId]);
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.gap).toBe(1);
  });

  it("paused mailbox is not touched", async () => {
    await pool.query("update mailboxes set status = 'paused' where id = $1", [mailboxId]);
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.paused).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
  });

  it("no due message: skipped.empty", async () => {
    await seed({ dueIn: "1 hour" });
    const r = await runTick(deps(fakeSender().senderFor));
    expect(r.skipped.empty).toBe(1);
  });

  it("deadline passed: remaining mailboxes are skipped", async () => {
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { deadlineMs: 0 }));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.deadline).toBe(1);
  });
});

describe("runTick: message checks after claim", () => {
  it("outside the window: released to queued with due_at = next window start", async () => {
    const now = new Date();
    const s = await seed();
    const today = now.getUTCDay() === 0 ? 7 : now.getUTCDay();
    const days = ALL_DAYS.filter((d) => d !== today);
    await pool.query("update campaigns set send_days = $2 where id = $1", [s.campaignId, days]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { now: () => now }));
    expect(f.calls).toHaveLength(0);
    expect(r.deferred).toBe(1);
    const m = await msg(s.messageId);
    expect(m.status).toBe("queued");
    expect(m.claimed_at).toBeNull();
    const expected = nextWindowStart(now, {
      timezone: "UTC",
      window_start: "00:00",
      window_end: "23:59:59",
      send_days: days,
    });
    expect((m.due_at as Date).getTime()).toBe(expected.getTime());
    expect((await events("message.deferred"))[0].payload).toMatchObject({ reason: "window" });
    const mb = (await q("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    expect(mb.next_send_at).toBeNull();
  });

  // Send now: window 00:00-24:00 every day. Asia/Kolkata is UTC+5:30, so these are local
  // 00:00, 12:00 and 23:59:59 on Mon 7 Dec 2026.
  for (const [local, iso] of [
    ["00:00", "2026-12-06T18:30:00Z"],
    ["12:00", "2026-12-07T06:30:00Z"],
    ["23:59:59", "2026-12-07T18:29:59Z"],
  ] as const) {
    it(`Send now window is open at ${local} Asia/Kolkata: sends`, async () => {
      const s = await seed();
      await pool.query(
        "update campaigns set timezone = 'Asia/Kolkata', window_start = '00:00', window_end = '24:00' where id = $1",
        [s.campaignId],
      );
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { now: () => new Date(iso) }));
      expect(r.deferred).toBe(0);
      expect(f.calls).toHaveLength(1);
      expect((await msg(s.messageId)).status).toBe("sent");
    });
  }

  it("contact suppressed after queueing: cancelled, sender not called", async () => {
    const s = await seed();
    await pool.query("insert into suppressions (kind, value, reason) values ('email', $1, 'unsubscribe')", [s.email]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.cancelled).toBe(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "suppressed:email" });
    expect(await events("message.cancelled")).toHaveLength(1);
  });

  it("domain suppression on a parent domain cancels", async () => {
    const s = await seed();
    await pool.query("update contacts set email = 'x@eu.acme-corp.org' where id = $1", [s.contactId]);
    await pool.query("insert into suppressions (kind, value, reason) values ('domain', 'acme-corp.org', 'client')");
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "suppressed:domain" });
  });

  it("contact with status replied: cancelled", async () => {
    const s = await seed();
    await pool.query("update contacts set status = 'replied' where id = $1", [s.contactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "contact_status:replied" });
  });

  it("campaign_contact not active: cancelled", async () => {
    const s = await seed();
    await pool.query("update campaign_contacts set status = 'skipped' where id = $1", [s.campaignContactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "campaign_contact_status:skipped" });
  });

  it("paused campaign is not claimed", async () => {
    const s = await seed({ campaignStatus: "paused" });
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.empty).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
  });

  it("render with a missing placeholder: failed with the field name, sender not called", async () => {
    const s = await seed({ body: "Hi {{first_name}}, loved your {{favourite_tool}}." });
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.failed).toBe(1);
    const m = await msg(s.messageId);
    expect(m.status).toBe("failed");
    expect(m.error).toContain("favourite_tool");
    expect(await events("message.failed")).toHaveLength(1);
  });

  it("uses campaign_contact vars over contact fields", async () => {
    const s = await seed({ body: "Hi {{first_name}}, about {{project}}." });
    await pool.query(`update campaign_contacts set vars = '{"project":"Apollo"}' where id = $1`, [s.campaignContactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(decodeMime(f.calls[0].raw)).toContain("Hi Asha, about Apollo.");
  });

  it("step_no > 0 fails closed with step_unsupported_phase1", async () => {
    const s = await seed();
    await pool.query("update messages set step_no = 1 where id = $1", [s.messageId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "step_unsupported_phase1" });
  });

  it("blank owner full_name: released, mailbox.config_error, nothing sent", async () => {
    await pool.query("update profiles set full_name = '  ' where id = $1", [ownerId]);
    const s = await seed();
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null });
    expect(await events("mailbox.config_error")).toHaveLength(1);
  });

  it("stale sending row (claimed 11 min ago) becomes unknown and is not sent", async () => {
    const s = await seed();
    await pool.query(
      "update messages set status = 'sending', claimed_at = now() - interval '11 minutes' where id = $1",
      [s.messageId],
    );
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.staleMarkedUnknown).toBe(1);
    expect((await msg(s.messageId)).status).toBe("unknown");
  });
});

describe("runTick: Gmail errors (R16)", () => {
  const rateLimit = () => new GmailSendError("rate", 429, undefined, undefined);

  it("429: requeued at +5 min with attempt+1; the 3rd failure is failed", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = rateLimit;
    let now = new Date();
    for (let i = 1; i <= 3; i++) {
      await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
      await pool.query("update messages set due_at = now() - interval '1 minute' where id = $1 and status = 'queued'", [s.messageId]);
      const r = await runTick(deps(f.senderFor, { now: () => now }));
      const m = await msg(s.messageId);
      expect(m.attempt).toBe(i);
      if (i < 3) {
        expect(r.requeued).toBe(1);
        expect(m.status).toBe("queued");
        expect(m.claimed_at).toBeNull();
        expect((m.due_at as Date).getTime()).toBe(now.getTime() + 5 * 60_000);
        const mb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
        expect(mb.next_send_at.getTime()).toBeGreaterThanOrEqual(now.getTime() + 5 * 60_000);
      } else {
        expect(r.failed).toBe(1);
        expect(m.status).toBe("failed");
        expect(m.error).toBe("gmail_rate_limited");
      }
      now = new Date();
    }
    expect(f.calls).toHaveLength(3);
    expect(await events("message.retry")).toHaveLength(2);
  });

  it("403 rateLimitExceeded is requeued at +5 min", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("rate", 403, "rateLimitExceeded", undefined);
    const now = new Date();
    const r = await runTick(deps(f.senderFor, { now: () => now }));
    expect(r.requeued).toBe(1);
    expect(r.aborted).toBeUndefined();
    const m = await msg(s.messageId);
    expect(m).toMatchObject({ status: "queued", attempt: 1 });
    expect((m.due_at as Date).getTime()).toBe(now.getTime() + 5 * 60_000);
  });

  it("5xx: unknown, never retried, and the rest of the tick is aborted", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    // Iteration order is next_send_at nulls first: make the failing mailbox go first.
    await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
    const s = await seed();
    const s2 = await seed({ mailbox: mb2 });
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("boom", 503, undefined, undefined);
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(1);
    expect(r).toMatchObject({ unknown: 1, aborted: "gmail_unavailable" });
    expect(await msg(s.messageId)).toMatchObject({ status: "unknown", error: "gmail_ambiguous:503", attempt: 0 });
    expect((await msg(s2.messageId)).status).toBe("queued");

    // Never retried: a later tick does not pick it up again.
    f.state.fail = undefined;
    await pool.query("update mailboxes set next_send_at = null");
    await runTick(deps(f.senderFor));
    expect((await msg(s.messageId)).status).toBe("unknown");
    expect(f.calls.filter((c) => c.mailbox === "rita@vigor.test")).toHaveLength(1);
  });

  it("no status (socket error/timeout): unknown and abort", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("ETIMEDOUT", undefined, undefined, "ETIMEDOUT");
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("gmail_unavailable");
    expect(await msg(s.messageId)).toMatchObject({ status: "unknown", error: "gmail_ambiguous:no_status" });
  });

  it("other 4xx: failed with status and reason; the tick continues", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("bad", 400, "invalidArgument", undefined);
    const r = await runTick(deps(f.senderFor));
    expect(r.failed).toBe(1);
    expect(r.aborted).toBeUndefined();
    expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "gmail_400:invalidArgument" });
  });

  it("401: failed and the tick is aborted", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    // Iteration order is next_send_at nulls first: make the failing mailbox go first.
    await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
    const s = await seed();
    const s2 = await seed({ mailbox: mb2 });
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("auth", 401, "authError", undefined);
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("auth");
    expect(f.calls).toHaveLength(1);
    expect((await msg(s.messageId)).status).toBe("failed");
    expect((await msg(s2.messageId)).status).toBe("queued");
  });

  it("403 non-rate: failed and the tick is aborted", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("forbidden", 403, "forbidden", undefined);
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("auth");
    expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "gmail_403:forbidden" });
  });

  it("GmailConfigError: released with attempt unchanged; tick aborted", async () => {
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailConfigError("GOOGLE_SA_KEY_B64 is not set");
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("config");
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null });
    expect(await events("engine.config_error")).toHaveLength(1);
  });

  it("NotAllowedMailbox from senderFor: mailbox skipped, nothing claimed", async () => {
    const s = await seed();
    const { NotAllowedMailbox } = await import("@/lib/gmail/client");
    const r = await runTick(
      deps(() => {
        throw new NotAllowedMailbox("rita@vigor.test");
      }),
    );
    expect(r.skipped.not_allowed).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
    expect(await events("mailbox.not_allowed")).toHaveLength(1);
  });

  it("SendingDisabled from senderFor: tick aborted, nothing claimed", async () => {
    const s = await seed();
    const { SendingDisabled } = await import("@/lib/gmail/client");
    const r = await runTick(
      deps(() => {
        throw new SendingDisabled();
      }),
    );
    expect(r.aborted).toBe("config");
    expect((await msg(s.messageId)).status).toBe("queued");
  });
});

describe("runTick: dry run and config", () => {
  it("SENDING_ENABLED unset: dry-run sender records sent with dry_run: true and makes no Gmail call", async () => {
    const s = await seed();
    const gmailSpy = vi.spyOn(google, "gmail");
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const env = { ...ENV, SENDING_ENABLED: undefined };
    try {
      const r = await runTick(
        deps((mb) => senderFromEnv(mb, new Set([mb]), env), { env }),
      );
      expect(r.sent).toBe(1);
      expect(gmailSpy).not.toHaveBeenCalled();
    } finally {
      gmailSpy.mockRestore();
      info.mockRestore();
    }
    expect((await msg(s.messageId)).status).toBe("sent");
    expect((await events("message.sent"))[0].payload).toMatchObject({ dry_run: true });
    const contact = (await q("select status, last_contacted_at from contacts where id = $1", [s.contactId]))[0];
    expect(contact).toEqual({ status: "new", last_contacted_at: null });
  });

  it.each(["ALLOWED_DOMAIN", "APP_BASE_URL", "COMPANY_POSTAL_ADDRESS", "UNSUBSCRIBE_SECRET"])(
    "missing %s throws before any claim",
    async (key) => {
      const s = await seed();
      const f = fakeSender();
      await expect(runTick(deps(f.senderFor, { env: { ...ENV, [key]: "" } }))).rejects.toThrow(key);
      expect((await msg(s.messageId)).status).toBe("queued");
      expect(await events("message.claimed")).toHaveLength(0);
    },
  );

  it("http APP_BASE_URL throws before any claim", async () => {
    await seed();
    await expect(
      runTick(deps(fakeSender().senderFor, { env: { ...ENV, APP_BASE_URL: "http://test.invalid" } })),
    ).rejects.toThrow(/APP_BASE_URL/);
    expect(await events("message.claimed")).toHaveLength(0);
  });
});

describe("POST /api/engine/tick", () => {
  const call = (auth?: string) =>
    POST(
      new Request("https://app.test/api/engine/tick", {
        method: "POST",
        headers: auth ? { authorization: auth } : {},
      }),
    );

  const KEYS = [...Object.keys(ENV), "CRON_SECRET"];
  let saved: Record<string, string | undefined>;
  beforeAll(() => {
    saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  });
  afterAll(() => {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });
  beforeEach(() => {
    Object.assign(process.env, { ...ENV, SENDING_ENABLED: "false", CRON_SECRET: "c".repeat(40) });
  });

  it("is public in middleware", () => {
    expect(isPublicPath("/api/engine/tick")).toBe(true);
  });

  it("401 without a bearer", async () => {
    await seed();
    expect((await call()).status).toBe(401);
    expect(await events("message.claimed")).toHaveLength(0);
  });

  it("401 with a wrong bearer", async () => {
    expect((await call(`Bearer ${"x".repeat(40)}`)).status).toBe(401);
    expect((await call("Bearer ")).status).toBe(401);
  });

  it("500 when CRON_SECRET is not set, and the tick never runs", async () => {
    await seed();
    delete process.env.CRON_SECRET;
    expect((await call(`Bearer ${"c".repeat(40)}`)).status).toBe(500);
    expect(await events("message.claimed")).toHaveLength(0);
  });

  it("runs the tick with the right bearer and returns a PII-free TickResult", async () => {
    await seed();
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    try {
      const res = await call(`Bearer ${"c".repeat(40)}`);
      expect(res.status).toBe(200);
      const body = await res.text();
      expect(JSON.parse(body)).toMatchObject({ processed: 1, sent: 1 });
      expect(body).not.toContain("@");
    } finally {
      info.mockRestore();
    }
  });
});

describe("fix round 1", () => {
  it("I1: contact values are HTML-escaped in the html body; no <img reaches the MIME", async () => {
    const s = await seed({ html: "<p>Hi {{first_name}}, about <b>{{company}}</b></p>" });
    await pool.query(`update contacts set company = '<img src="https://x.test/p.gif">' where id = $1`, [s.contactId]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.sent).toBe(1);
    const mime = decodeMime(f.calls[0].raw);
    const i = mime.indexOf("Content-Type: text/html");
    expect(i).toBeGreaterThan(0);
    const htmlPart = mime.slice(i).split(/\r\n--/)[0];
    expect(htmlPart).toContain("<b>&lt;img src=&quot;https://x.test/p.gif&quot;&gt;</b>");
    expect(htmlPart).not.toMatch(/<img/i);
    // The plain-text part is never rendered as markup, so the value stays literal there (ruling I1).
    expect(mime.slice(0, i)).toContain('about <img src="https://x.test/p.gif">');
  });

  it("I2: GmailAuthError (token endpoint) releases with attempt unchanged and aborts auth", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
    const s = await seed();
    const s2 = await seed({ mailbox: mb2 });
    const f = fakeSender();
    f.state.fail = () => new GmailAuthError("invalid_grant");
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("auth");
    expect(r.failed).toBe(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null, error: null });
    expect((await msg(s2.messageId)).status).toBe("queued");
    const ev = await events("engine.auth_error");
    expect(ev).toHaveLength(1);
    expect(ev[0].payload).toMatchObject({ oauth_error: "invalid_grant" });
  });

  it("R22: another rep already sent to this contact -> cancelled 'cooldown'", async () => {
    const repB = await createUser("bob@vigor.test");
    await pool.query("update profiles set full_name = 'Bob Rep' where id = $1", [repB]);
    const mbB = await createMailbox(repB, { email: "bob@vigor.test" });
    const a = await seed();
    await pool.query("update messages set status = 'sent', sent_at = now() - interval '3 days' where id = $1", [a.messageId]);
    const b = await seed({ mailbox: mbB, owner: repB });
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.cancelled).toBe(1);
    expect(await msg(b.messageId)).toMatchObject({ status: "cancelled", error: "cooldown" });
    expect((await events("message.cancelled"))[0].payload).toMatchObject({ error: "cooldown" });
  });

  it("R22: contacts.last_contacted_at within 90 days -> cancelled 'cooldown'; older is fine", async () => {
    const s = await seed();
    await pool.query("update contacts set last_contacted_at = now() - interval '89 days' where id = $1", [s.contactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "cooldown" });

    const t = await seed();
    await pool.query("update contacts set last_contacted_at = now() - interval '91 days' where id = $1", [t.contactId]);
    await runTick(deps(f.senderFor));
    expect((await msg(t.messageId)).status).toBe("sent");
  });

  it("R22: an in-flight (unknown) message for the same contact in another campaign -> cooldown", async () => {
    const a = await seed();
    await pool.query("update messages set status = 'unknown', claimed_at = now() - interval '1 day' where id = $1", [a.messageId]);
    const b = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    await runTick(deps(fakeSender().senderFor));
    expect(await msg(b.messageId)).toMatchObject({ status: "cancelled", error: "cooldown" });
  });

  describe("attachments (Phase 2 A5)", () => {
    const PDF = Buffer.from("%PDF-1.7\nfake pdf bytes\n%%EOF\n", "latin1");
    async function attach(campaignId: string, path = `${campaignId}/${randomUUID()}`, filename = "Vigor overview.pdf") {
      await pool.query(
        "insert into attachments (campaign_id, storage_path, filename, mime, size_bytes) values ($1, $2, $3, 'application/pdf', $4)",
        [campaignId, path, filename, PDF.length],
      );
      return path;
    }

    it("downloads after T1 and sends one MIME with the file, via media upload", async () => {
      const s = await seed();
      const path = await attach(s.campaignId);
      const store = memoryStore({ [path]: PDF });
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { attachments: store }));
      expect(r.sent).toBe(1);
      expect(f.calls).toHaveLength(1);
      expect(f.calls[0].media).toBe(true);
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toMatch(/Content-Disposition: attachment; filename="Vigor overview.pdf"/);
      expect(mime).toContain(PDF.toString("base64").slice(0, 20));
      // Invariants still hold with attachments: unsubscribe headers, plain text, postal address.
      expect(mime).toMatch(/List-Unsubscribe: .*<https:\/\/test\.invalid\/u\//);
      expect(mime).toMatch(/List-Unsubscribe-Post: List-Unsubscribe=One-Click/);
      expect(mime).toMatch(/Content-Type: text\/plain/);
      expect(mime).toContain(ENV.COMPANY_POSTAL_ADDRESS);
      expect(await msg(s.messageId)).toMatchObject({ status: "sent" });
    });

    it("a message without attachments is still sent inline (no media upload)", async () => {
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor, { attachments: memoryStore() }));
      expect(f.calls[0].media).toBeUndefined();
    });

    it("drafts with attachments use media upload too", async () => {
      const s = await seed({ mode: "draft" });
      const path = await attach(s.campaignId);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { attachments: memoryStore({ [path]: PDF }) }));
      expect(r.drafted).toBe(1);
      expect(f.calls[0]).toMatchObject({ kind: "draft", media: true });
    });

    it("a failed download never calls Gmail: retried in 5 min, then failed on the 3rd attempt", async () => {
      const s = await seed();
      await attach(s.campaignId);
      const store = memoryStore(); // object missing
      const f = fakeSender();
      for (let i = 1; i <= 3; i++) {
        await pool.query("update messages set due_at = now() - interval '1 minute' where id = $1", [s.messageId]);
        await pool.query("update mailboxes set next_send_at = null");
        const before = Date.now();
        await runTick(deps(f.senderFor, { attachments: store }));
        const m = await msg(s.messageId);
        if (i < 3) {
          expect(m).toMatchObject({ status: "queued", attempt: i, claimed_at: null });
          expect((m.due_at as Date).getTime()).toBeGreaterThanOrEqual(before + 5 * 60_000 - 1000);
        } else {
          expect(m).toMatchObject({ status: "failed", attempt: 3, error: "attachment_unavailable" });
        }
      }
      expect(f.calls).toHaveLength(0);
      const retries = await events("message.retry");
      expect(retries.map((e) => e.payload.reason)).toEqual(["attachment_unavailable", "attachment_unavailable"]);
      expect(JSON.stringify(retries)).not.toContain("overview");
      expect((await events("message.failed"))[0].payload).toMatchObject({ error: "attachment_unavailable" });
    });

    it.each([
      ["a different size than recorded", Buffer.concat([PDF, Buffer.from("extra")]), "size_mismatch"],
      ["bytes that are not a PDF", Buffer.alloc(PDF.length, 0x41), "content_mismatch"],
    ])("an object with %s is never sent", async (_l, bytes, code) => {
      const s = await seed();
      const path = await attach(s.campaignId);
      const f = fakeSender();
      await runTick(deps(f.senderFor, { attachments: memoryStore({ [path]: bytes }) }));
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 1 });
      expect((await events("message.retry"))[0].payload).toMatchObject({ reason: "attachment_unavailable", code });
    });

    it("no attachment store configured is the same as an unavailable file", async () => {
      const s = await seed();
      await attach(s.campaignId);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 1 });
    });

    it("late in the tick an attachment send is deferred, unclaimed, before any download", async () => {
      const s = await seed();
      const path = await attach(s.campaignId);
      const store = memoryStore({ [path]: PDF });
      let downloads = 0;
      const counting = { ...store, download: async (p: string) => (downloads++, store.download(p)) };
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { attachments: counting, attachmentStartMs: 0 }));
      expect(r.deferred).toBe(1);
      expect(downloads).toBe(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null });
      expect((await events("message.deferred"))[0].payload).toMatchObject({ reason: "attachment_deadline" });
    });

    it("a suppressed contact is cancelled before any attachment is fetched", async () => {
      const s = await seed();
      const path = await attach(s.campaignId);
      const email = (await q<{ email: string }>("select email from contacts where id = $1", [s.contactId]))[0].email;
      await pool.query("insert into suppressions (kind, value, reason) values ('email', $1, 'manual')", [email]);
      const store = memoryStore({ [path]: PDF });
      let downloads = 0;
      const counting = { ...store, download: async (p: string) => (downloads++, store.download(p)) };
      await runTick(deps(fakeSender().senderFor, { attachments: counting }));
      expect(downloads).toBe(0);
      expect((await msg(s.messageId)).status).toBe("cancelled");
    });
  });

  it("R24: a dry-run sender records sent but leaves contact dedupe fields untouched", async () => {
    const s = await seed({ campaignStatus: "scheduled" });
    const f = fakeSender({ dryRun: true });
    const r = await runTick(deps(f.senderFor)); // env says SENDING_ENABLED=true: the sender decides
    expect(r.sent).toBe(1);
    expect((await msg(s.messageId)).status).toBe("sent");
    expect((await events("message.sent"))[0].payload).toMatchObject({ dry_run: true });
    const contact = (await q("select status, last_contacted_at, last_contacted_by from contacts where id = $1", [s.contactId]))[0];
    expect(contact).toEqual({ status: "new", last_contacted_at: null, last_contacted_by: null });
    const cc = (await q("select gmail_thread_id from campaign_contacts where id = $1", [s.campaignContactId]))[0];
    expect(cc.gmail_thread_id).toBeNull();
    expect((await q("select status from campaigns where id = $1", [s.campaignId]))[0].status).toBe("running");
  });

  it("R24: dry-run env in production aborts with config before anything is claimed", async () => {
    const s = await seed();
    const f = fakeSender();
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const r = await runTick(
        deps(f.senderFor, { env: { ...ENV, SENDING_ENABLED: "false", VERCEL_ENV: "production" } }),
      );
      expect(r.aborted).toBe("config");
      expect(r.processed).toBe(0);
    } finally {
      err.mockRestore();
    }
    expect(f.calls).toHaveLength(0);
    expect((await msg(s.messageId)).status).toBe("queued");
    expect(await events("message.claimed")).toHaveLength(0);
  });

  it("R24: VERCEL_ENV=production with SENDING_ENABLED=true runs normally", async () => {
    await seed();
    // Live mode also needs a fresh reply/bounce sync (Phase 2 S2).
    await pool.query("update mailboxes set last_synced_at = now() where id = $1", [mailboxId]);
    const r = await runTick(deps(fakeSender().senderFor, { env: { ...ENV, VERCEL_ENV: "production" } }));
    expect(r).toMatchObject({ sent: 1 });
    expect(r.aborted).toBeUndefined();
  });
});

describe("final review: one mailbox cannot stall the engine (Minor 2)", () => {
  it("an unexpected throw after claim rolls that mailbox back, records mailbox.engine_error and continues", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    const a = await seed();
    const b = await seed({ mailbox: mb2 });
    const f = fakeSender();
    let calls = 0;
    // rng runs inside T1 after the claim (gap reservation): poison whichever mailbox goes first.
    const rng = () => {
      if (calls++ === 0) throw new TypeError("boom for lead@acme.example");
      return 0.5;
    };
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let r;
    try {
      r = await runTick(deps(f.senderFor, { rng }));
    } finally {
      err.mockRestore();
    }
    expect(r).toMatchObject({ sent: 1, errored: 1 });
    expect(r.aborted).toBeUndefined();
    expect(f.calls).toHaveLength(1);
    const statuses = [(await msg(a.messageId)).status, (await msg(b.messageId)).status].sort();
    expect(statuses).toEqual(["queued", "sent"]); // the poisoned claim was rolled back, never sent
    const ev = await events("mailbox.engine_error");
    expect(ev).toHaveLength(1);
    expect([mailboxId, mb2]).toContain(ev[0].entity_id);
    expect(ev[0].payload).toEqual({ stage: "prepare", error: "TypeError" }); // name only, no PII
    expect(JSON.stringify(err.mock.calls)).not.toContain("acme.example");
  });

  it("a throw after the Gmail call leaves the message sending (at-most-once) and continues", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    const a = await seed();
    const b = await seed({ mailbox: mb2 });
    const f = fakeSender();
    let nowCalls = 0;
    // now() is called once in T1 and once after the Gmail call: poison the first post-Gmail call.
    const now = () => {
      if (++nowCalls === 2) throw new RangeError("clock");
      return new Date();
    };
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    let r;
    try {
      r = await runTick(deps(f.senderFor, { now }));
    } finally {
      err.mockRestore();
    }
    expect(f.calls).toHaveLength(2);
    expect(r).toMatchObject({ sent: 1, errored: 1 });
    const statuses = [(await msg(a.messageId)).status, (await msg(b.messageId)).status].sort();
    expect(statuses).toEqual(["sending", "sent"]); // never requeued: the sweeper makes it unknown
    const ev = await events("mailbox.engine_error");
    expect(ev.map((e) => e.payload)).toEqual([{ stage: "deliver", error: "RangeError" }]);
  });
});

describe("per-user OAuth mailboxes", () => {
  const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
  const COMPOSE_SCOPE = "https://www.googleapis.com/auth/gmail.compose";
  const oauthMailbox = async (
    id: string,
    over: { status?: "connected" | "needs_reconnect" | null; token?: boolean; scopes?: string[] } = {},
  ) => {
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = $2 where id = $1", [
      id,
      over.status === undefined ? "connected" : over.status,
    ]);
    if (over.token !== false) {
      await pool.query(
        `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
         values ($1, 'sub-1', 'v1.x.y.z', $3, $2)`,
        [id, ownerId, over.scopes ?? ["openid", "email", SEND_SCOPE, COMPOSE_SCOPE]],
      );
    }
  };

  it("oauth mailbox without token is skipped not_connected and its message stays queued", async () => {
    await oauthMailbox(mailboxId, { token: false });
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.skipped.not_connected).toBe(1);
    expect(r.processed).toBe(0);
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null });
  });

  it("MailboxNotConnected thrown by the sender factory is also a not_connected skip", async () => {
    const s = await seed();
    const { MailboxNotConnected } = await import("@/lib/gmail/client");
    const r = await runTick(deps(() => { throw new MailboxNotConnected(); }));
    expect(r.skipped.not_connected).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
  });

  it("mailbox-scoped auth error releases message (attempt unchanged), sets needs_reconnect, and the next mailbox still sends in the same tick", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    await oauthMailbox(mailboxId);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
    const a = await seed();
    const b = await seed({ mailbox: mb2 });
    const f = fakeSender();
    const senderFor = (email: string): Sender =>
      email === mailboxEmail
        ? {
            dryRun: false,
            send: async () => {
              throw new GmailAuthError("invalid_grant", true);
            },
            createDraft: async () => {
              throw new Error("unused");
            },
          }
        : f.senderFor(email);
    const r = await runTick(deps(senderFor));
    expect(r.aborted).toBeUndefined();
    expect(r).toMatchObject({ sent: 1, requeued: 1, failed: 0 });
    expect(await msg(a.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null, error: null });
    expect((await msg(b.messageId)).status).toBe("sent");
    expect(f.calls).toHaveLength(1);
    const [mb] = await q<{ oauth_status: string; oauth_error: string }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [mailboxId],
    );
    expect(mb).toEqual({ oauth_status: "needs_reconnect", oauth_error: "invalid_grant" });
    const ev = await events("mailbox.needs_reconnect");
    expect(ev).toHaveLength(1);
    expect(ev[0].entity_id).toBe(mailboxId);
    expect(ev[0].payload).toEqual({ oauth_error: "invalid_grant" });
  });

  it("app-scoped auth error aborts tick 'auth' and reports the OAuth code", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailAuthError("some_new_code", false);
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBe("auth");
    expect(r.authError).toBe("some_new_code");
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0 });
    expect((await q<{ oauth_status: string }>("select oauth_status from mailboxes where id = $1", [mailboxId]))[0].oauth_status).toBe("connected");
    expect((await events("engine.auth_error"))[0].payload).toMatchObject({ oauth_error: "some_new_code" });
  });

  it("needs_reconnect mailbox skipped next tick", async () => {
    await oauthMailbox(mailboxId, { status: "needs_reconnect" });
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.skipped.not_connected).toBe(1);
    expect(f.calls).toHaveLength(0);
    expect((await msg(s.messageId)).status).toBe("queued");
  });

  it("draft campaign on a connected oauth mailbox -> createDraft once, message drafted", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed({ mode: "draft" });
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r).toMatchObject({ drafted: 1, sent: 0, failed: 0 });
    expect(f.calls.map((c) => c.kind)).toEqual(["draft"]);
    expect(await msg(s.messageId)).toMatchObject({ status: "drafted", gmail_message_id: "gm_1", error: null });
    expect((await status()).oauth_status).toBe("connected");
  });

  it("oauth mailbox connected without gmail.compose: draft -> needs_reconnect, message released, sender never called; send campaigns unaffected", async () => {
    const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
    await oauthMailbox(mailboxId, { scopes: ["openid", "email", SEND_SCOPE] });
    await pool.query("update mailboxes set oauth_connected_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await oauthMailbox(mb2, { scopes: ["openid", "email", SEND_SCOPE] });
    await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
    const a = await seed({ mode: "draft" });
    const b = await seed({ mailbox: mb2 }); // send mode on a pre-compose connection
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBeUndefined();
    expect(r).toMatchObject({ sent: 1, drafted: 0, requeued: 1, failed: 0 });
    expect(f.calls.map((c) => c.kind)).toEqual(["send"]);
    expect(await msg(a.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null, error: null });
    expect((await msg(b.messageId)).status).toBe("sent");
    expect(await status()).toEqual({ oauth_status: "needs_reconnect", oauth_error: "insufficient_scope" });
    const [mb2Row] = await q<{ oauth_status: string }>("select oauth_status from mailboxes where id = $1", [mb2]);
    expect(mb2Row.oauth_status).toBe("connected");
    const ev = await events("mailbox.needs_reconnect");
    expect(ev).toHaveLength(1);
    expect(ev[0].entity_id).toBe(mailboxId);
    expect(ev[0].payload).toEqual({ oauth_error: "insufficient_scope" });
    // Next tick: parked, so skipped before claim.
    const r2 = await runTick(deps(f.senderFor));
    expect(r2.skipped.not_connected).toBeGreaterThanOrEqual(1);
    expect((await msg(a.messageId)).status).toBe("queued");
  });

  it("pre-compose oauth mailbox: a reconnect after the route loaded auths is not overwritten", async () => {
    await oauthMailbox(mailboxId, { scopes: ["openid", "email", SEND_SCOPE] });
    const loadedAt = new Date(Date.now() - 3_600_000);
    await pool.query("update mailboxes set oauth_connected_at = now() where id = $1", [mailboxId]);
    const s = await seed({ mode: "draft" });
    const f = fakeSender();
    const r = await runTick(
      deps(f.senderFor, {
        authFor: () => ({ mode: "oauth", mailboxId, status: "connected", refreshTokenEnc: "v1.x.y.z", connectedAt: loadedAt }),
      }),
    );
    expect(r.requeued).toBe(1);
    expect(f.calls).toHaveLength(0);
    expect((await msg(s.messageId)).status).toBe("queued");
    expect((await status()).oauth_status).toBe("connected");
    expect(await events("mailbox.needs_reconnect")).toHaveLength(0);
  });

  it("mailbox-scoped auth error from createDraft releases the message and parks the mailbox", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed({ mode: "draft" });
    const f = fakeSender();
    f.state.fail = () => new GmailAuthError("insufficient_scope", true);
    const r = await runTick(deps(f.senderFor));
    expect(r.aborted).toBeUndefined();
    expect(r.requeued).toBe(1);
    expect(f.calls.map((c) => c.kind)).toEqual(["draft"]);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0 });
    expect(await status()).toEqual({ oauth_status: "needs_reconnect", oauth_error: "insufficient_scope" });
  });

  it("createDraft 503 on an oauth mailbox -> unknown, never retried", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed({ mode: "draft" });
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("unavailable", 503, undefined, undefined);
    const r = await runTick(deps(f.senderFor));
    expect(r).toMatchObject({ unknown: 1, aborted: "gmail_unavailable" });
    expect(f.calls).toHaveLength(1);
    expect((await msg(s.messageId)).status).toBe("unknown");
  });

  it("oauth send still counts toward sent_today/domain cap and sets next_send_at gap", async () => {
    await oauthMailbox(mailboxId);
    await seed();
    const f = fakeSender();
    const before = Date.now();
    const r = await runTick(deps(f.senderFor));
    expect(r.sent).toBe(1);
    const [c] = await q<{ mine: number; domain: number; next_send_at: Date }>(
      `select sent_today(id, 'UTC') as mine, domain_sent_today('UTC') as domain, next_send_at
         from mailboxes where id = $1`,
      [mailboxId],
    );
    expect(c.mine).toBe(1);
    expect(c.domain).toBe(1);
    expect(c.next_send_at.getTime()).toBeGreaterThanOrEqual(before + 90_000);
  });

  it("suppressed contact on oauth mailbox -> cancelled, sender never called", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed();
    await pool.query("insert into suppressions (kind, value, reason) values ('email', $1, 'manual')", [s.email]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.cancelled).toBe(1);
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "suppressed:email" });
  });

  const failingSender = (onSend?: () => Promise<void>): Sender => ({
    dryRun: false,
    send: async () => {
      await onSend?.();
      throw new GmailAuthError("invalid_grant", true);
    },
    createDraft: async () => {
      throw new Error("unused");
    },
  });

  it("reconnect between load and record keeps the mailbox connected (guard on oauth_connected_at)", async () => {
    await oauthMailbox(mailboxId);
    await pool.query("update mailboxes set oauth_connected_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    const s = await seed();
    const reconnect = () =>
      pool
        .query("update mailboxes set oauth_status = 'connected', oauth_connected_at = now() where id = $1", [mailboxId])
        .then(() => undefined);
    const r = await runTick(deps(() => failingSender(reconnect)));
    expect(r.aborted).toBeUndefined();
    expect(r.requeued).toBe(1);
    expect((await msg(s.messageId)).status).toBe("queued");
    const [mb] = await q<{ oauth_status: string; oauth_error: string | null }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [mailboxId],
    );
    expect(mb).toEqual({ oauth_status: "connected", oauth_error: null });
    expect(await events("mailbox.needs_reconnect")).toHaveLength(0);
  });

  it("control: the same setup without the reconnect does park the mailbox", async () => {
    await oauthMailbox(mailboxId);
    await pool.query("update mailboxes set oauth_connected_at = now() - interval '1 hour' where id = $1", [mailboxId]);
    await seed();
    await runTick(deps(() => failingSender()));
    expect((await status()).oauth_status).toBe("needs_reconnect");
  });

  it("reconnect after the route loaded auths (authFor) is also not overwritten", async () => {
    await oauthMailbox(mailboxId);
    const loadedAt = new Date(Date.now() - 3_600_000);
    await pool.query("update mailboxes set oauth_connected_at = $2 where id = $1", [mailboxId, loadedAt]);
    await seed();
    // The route loaded the grant at loadedAt; the owner reconnected before prepare ran.
    await pool.query("update mailboxes set oauth_connected_at = now() where id = $1", [mailboxId]);
    const r = await runTick(
      deps(() => failingSender(), {
        authFor: () => ({ mode: "oauth", mailboxId, status: "connected", refreshTokenEnc: "v1.x.y.z", connectedAt: loadedAt }),
      }),
    );
    expect(r.requeued).toBe(1);
    expect((await q<{ oauth_status: string }>("select oauth_status from mailboxes where id = $1", [mailboxId]))[0].oauth_status).toBe("connected");
  });

  /** Connects the mailbox through the real saveConnection: oauth_connected_at = now() with microseconds. */
  const realConnect = async () => {
    const { withService } = await import("@/lib/db/server");
    const { saveConnection } = await import("@/lib/gmail/oauth-store");
    const { randomBytes } = await import("node:crypto");
    await withService((c) => c.query("update mailboxes set auth_mode = 'oauth' where id = $1", [mailboxId])); // admin sets the mode
    await withService((c) =>
      saveConnection(c, mailboxId, mailboxEmail, "1//RT", "sub-1", ["openid"], ownerId, {
        GMAIL_TOKEN_ENC_KEY: randomBytes(32).toString("base64"),
      }),
    );
  };
  const status = async () =>
    (await q<{ oauth_status: string; oauth_error: string | null }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [mailboxId],
    ))[0];

  it.each([
    ["prepare's own read", false],
    ["the route's loadAuths", true],
  ])("a mailbox connected via saveConnection is parked needs_reconnect on invalid_grant (%s)", async (_n, viaLoad) => {
    await realConnect();
    await seed();
    const { withService } = await import("@/lib/db/server");
    const { loadAuths } = await import("@/lib/gmail/oauth-store");
    const auths = await withService((c) => loadAuths(c));
    const r = await runTick(
      deps(() => failingSender(), viaLoad ? { authFor: (e) => auths.get(e) } : {}),
    );
    expect(r.requeued).toBe(1);
    expect(await status()).toEqual({ oauth_status: "needs_reconnect", oauth_error: "invalid_grant" });
    expect(await events("mailbox.needs_reconnect")).toHaveLength(1);
  });

  it("control: with a microsecond connect time, a reconnect during the send keeps it connected; without one it parks", async () => {
    await realConnect();
    await seed();
    const reconnect = () => realConnect();
    await runTick(deps(() => failingSender(reconnect)));
    expect((await status()).oauth_status).toBe("connected");
  });

  it("control: authFor with the current connect time parks the mailbox", async () => {
    await oauthMailbox(mailboxId);
    const loadedAt = new Date(Date.now() - 3_600_000);
    await pool.query("update mailboxes set oauth_connected_at = $2 where id = $1", [mailboxId, loadedAt]);
    await seed();
    await runTick(
      deps(() => failingSender(), {
        authFor: () => ({ mode: "oauth", mailboxId, status: "connected", refreshTokenEnc: "v1.x.y.z", connectedAt: loadedAt }),
      }),
    );
    expect((await status()).oauth_status).toBe("needs_reconnect");
  });

  it("a cancelled draft campaign on an oauth mailbox ends 'cancelled', not drafted", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed({ mode: "draft" });
    // claim_next_message only takes live campaigns, so cancel it the instant the claim lands: the
    // race (cancelled by another session between claim and context read) as a trigger.
    await pool.query(
      `create function test_cancel_on_claim() returns trigger language plpgsql as $$
       begin
         update campaigns set status = 'cancelled' where id = (
           select campaign_id from campaign_contacts where id = new.campaign_contact_id);
         return new;
       end $$;
       create trigger test_cancel_on_claim after update of status on messages
         for each row when (new.status = 'sending') execute function test_cancel_on_claim();`,
    );
    try {
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(r.cancelled).toBe(1);
      expect(r.failed).toBe(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "campaign_status:cancelled" });
    } finally {
      await pool.query("drop trigger test_cancel_on_claim on messages; drop function test_cancel_on_claim()");
    }
  });

  it("not_connected is decided before senderFor and the domain-cap lock", async () => {
    await oauthMailbox(mailboxId, { status: "needs_reconnect" });
    await seed();
    const senderFor = vi.fn(() => {
      throw new Error("senderFor must not be reached");
    });
    // Another session holds the domain-cap advisory lock: reaching it would block this tick.
    const holder = await pool.connect();
    try {
      await holder.query("begin");
      await holder.query("select pg_advisory_xact_lock(hashtext('domain_cap'))");
      const r = await runTick(deps(senderFor));
      expect(r.skipped.not_connected).toBe(1);
      expect(r.errored).toBe(0);
    } finally {
      await holder.query("rollback");
      holder.release();
    }
    expect(senderFor).not.toHaveBeenCalled();
  });

  it("auth mode changed since the route loaded the sender -> skipped not_connected, no claim", async () => {
    await oauthMailbox(mailboxId);
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { authFor: () => ({ mode: "dwd" }) }));
    expect(r.skipped.not_connected).toBe(1);
    expect(r.processed).toBe(0);
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", attempt: 0, claimed_at: null });
    // And the other direction: a DWD row loaded as OAuth.
    await pool.query("update mailboxes set auth_mode = 'dwd', oauth_status = null where id = $1", [mailboxId]);
    const r2 = await runTick(
      deps(f.senderFor, {
        authFor: () => ({ mode: "oauth", mailboxId, status: "connected", refreshTokenEnc: "v1.x.y.z" }),
      }),
    );
    expect(r2.skipped.not_connected).toBe(1);
    expect(f.calls).toHaveLength(0);
  });

  it("route loads auths: an unconnected oauth mailbox is skipped in production, never sent via DWD", async () => {
    await oauthMailbox(mailboxId, { token: false });
    const s = await seed();
    const keys = [...Object.keys(ENV), "CRON_SECRET", "VERCEL_ENV", "GOOGLE_SA_KEY_B64"];
    const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
    Object.assign(process.env, { ...ENV, CRON_SECRET: "c".repeat(40), VERCEL_ENV: "production" });
    delete process.env.GOOGLE_SA_KEY_B64;
    try {
      const res = await POST(
        new Request("https://app.test/api/engine/tick", {
          method: "POST",
          headers: { authorization: `Bearer ${"c".repeat(40)}` },
        }),
      );
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.skipped.not_connected).toBe(1);
      expect(body.aborted).toBeUndefined();
    } finally {
      for (const k of keys) {
        if (saved[k] === undefined) delete process.env[k];
        else process.env[k] = saved[k];
      }
    }
    expect((await msg(s.messageId)).status).toBe("queued");
  });
});

describe("Phase 2 Task 0: OAuth 4xx rejection is mailbox-scoped", () => {
  const SCOPES = [
    "openid",
    "email",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/gmail.compose",
  ];
  const makeOauth = async (id: string) => {
    await pool.query(
      "update mailboxes set auth_mode = 'oauth', oauth_status = 'connected', oauth_connected_at = now() where id = $1",
      [id],
    );
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub-1', 'v1.x.y.z', $3, $2)`,
      [id, ownerId, SCOPES],
    );
  };

  for (const [status, reason] of [
    [403, "forbidden"],
    [401, "authError"],
  ] as const) {
    it(`oauth ${status} ${reason}: message failed, mailbox parked, the next mailbox still sends`, async () => {
      const mb2 = await createMailbox(ownerId, { email: "rita2@vigor.test" });
      await makeOauth(mailboxId);
      await pool.query("update mailboxes set next_send_at = now() - interval '1 hour' where id = $1", [mailboxId]);
      await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mb2]);
      const a = await seed();
      const b = await seed({ mailbox: mb2 });
      const f = fakeSender();
      const senderFor = (email: string): Sender =>
        email === mailboxEmail
          ? {
              dryRun: false,
              send: async () => {
                throw new GmailSendError("x", status, reason, undefined);
              },
              createDraft: async () => {
                throw new Error("unused");
              },
            }
          : f.senderFor(email);
      const r = await runTick(deps(senderFor));
      expect(r.aborted).toBeUndefined();
      expect(await msg(a.messageId)).toMatchObject({ status: "failed", error: `gmail_${status}:${reason}` });
      expect((await msg(b.messageId)).status).toBe("sent");
      const [mb] = await q<{ oauth_status: string; oauth_error: string }>(
        "select oauth_status, oauth_error from mailboxes where id = $1",
        [mailboxId],
      );
      expect(mb).toEqual({ oauth_status: "needs_reconnect", oauth_error: `gmail_${status}` });
      expect((await events("mailbox.needs_reconnect"))[0].payload).toEqual({ oauth_error: `gmail_${status}` });
    });
  }

  it("oauth 403 rateLimitExceeded is still a requeue, not a park", async () => {
    await makeOauth(mailboxId);
    const s = await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("rate", 403, "rateLimitExceeded", undefined);
    await runTick(deps(f.senderFor));
    expect((await msg(s.messageId)).status).toBe("queued");
    expect((await q<{ oauth_status: string }>("select oauth_status from mailboxes where id = $1", [mailboxId]))[0].oauth_status).toBe("connected");
  });
});

describe("Phase 2 Task 2: read scope and sync freshness gate (live mode only)", () => {
  const SEND = "https://www.googleapis.com/auth/gmail.send";
  const COMPOSE = "https://www.googleapis.com/auth/gmail.compose";
  const READ = "https://www.googleapis.com/auth/gmail.readonly";
  const LIVE = { ...ENV, VERCEL_ENV: "production" };
  const makeOauth = async (scopes: string[]) => {
    await pool.query(
      "update mailboxes set auth_mode = 'oauth', oauth_status = 'connected', oauth_connected_at = now() where id = $1",
      [mailboxId],
    );
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub-1', 'v1.x.y.z', $3, $2)`,
      [mailboxId, ownerId, scopes],
    );
  };
  const synced = (ago: string | null) =>
    pool.query(`update mailboxes set last_synced_at = ${ago === null ? "null" : `now() - interval '${ago}'`} where id = $1`, [
      mailboxId,
    ]);
  const mbState = async () =>
    (
      await q<{ oauth_status: string | null; oauth_error: string | null }>(
        "select oauth_status, oauth_error from mailboxes where id = $1",
        [mailboxId],
      )
    )[0];

  it("live: an oauth mailbox without gmail.readonly is parked read_scope_missing, nothing claimed", async () => {
    await makeOauth(["openid", "email", SEND, COMPOSE]);
    await synced("1 minute");
    const s = await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { env: LIVE }));
    expect(r.skipped.read_scope_missing).toBe(1);
    expect(r.processed).toBe(0);
    expect(f.calls).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null });
    expect(await mbState()).toEqual({ oauth_status: "needs_reconnect", oauth_error: "read_scope_missing" });
    expect((await events("mailbox.needs_reconnect"))[0].payload).toEqual({ oauth_error: "read_scope_missing" });
  });

  it("live: never synced -> sync_stale skip; synced 5 min ago -> sends", async () => {
    await makeOauth(["openid", "email", SEND, COMPOSE, READ]);
    await synced(null);
    const s = await seed();
    const f = fakeSender();
    let r = await runTick(deps(f.senderFor, { env: LIVE }));
    expect(r.skipped.sync_stale).toBe(1);
    expect(f.calls).toHaveLength(0);
    expect((await msg(s.messageId)).status).toBe("queued");
    await synced("5 minutes");
    r = await runTick(deps(f.senderFor, { env: LIVE }));
    expect(r.sent).toBe(1);
  });

  it("live: a DWD mailbox last synced 61 minutes ago is sync_stale", async () => {
    await synced("61 minutes");
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { env: LIVE }));
    expect(r.skipped.sync_stale).toBe(1);
    expect(f.calls).toHaveLength(0);
  });

  it("not live (dev/preview): neither gate applies", async () => {
    await makeOauth(["openid", "email", SEND, COMPOSE]);
    await synced(null);
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r.sent).toBe(1);
    expect((await mbState()).oauth_status).toBe("connected");
  });
});
