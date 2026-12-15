import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { google } from "googleapis";
import {
  GmailAuthError,
  GmailConfigError,
  GmailSendError,
  senderFromEnv,
  type Sender,
  type ThreadReplyState,
} from "@/lib/gmail/client";
import { nextWindowStart } from "@/lib/engine/pacing";
import { DEFAULT_DEADLINE_MS, assertTickConfig, hasDueWork, runTick, type TickDeps } from "@/lib/engine/tick";
import { POST } from "@/app/api/engine/tick/route";
import { isPublicPath } from "@/lib/auth/paths";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";
import { NO_MEDIA } from "../helpers/sender";
import { createHash } from "node:crypto";
import { AttachmentIntegrityError, AttachmentSizeMismatchError } from "@/lib/attachments/cache";
import { maxDuration as tickMaxDuration } from "@/app/api/engine/tick/route";
import {
  ATTACHMENT_MIN_REMAINING_MS,
  ATTACHMENT_WARM_TIMEOUT_MS,
  TICK_BUDGET_MS,
  TICK_MAX_DURATION_S,
  TOKEN_REFRESH_MS,
  RECORD_MARGIN_MS,
} from "@/lib/engine/tick";
import { StoreError, StoreNotFoundError } from "@/lib/attachments/store";
import { SEND_ATTACHMENT_TIMEOUT_MS, SEND_TIMEOUT_MS } from "@/lib/gmail/client";

const ENV = {
  ALLOWED_DOMAIN: "vigor.test",
  APP_BASE_URL: "https://test.invalid",
  UNSUBSCRIBE_SECRET: "u".repeat(32),
  SENDING_ENABLED: "true",
};
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];

let pool: Pool;
let ownerId: string;
let mailboxId: string;
let mailboxEmail: string;

type Call = { kind: "send" | "draft"; mailbox: string; raw: string; threadId?: string; media?: boolean };

/** Task 22: the Message-ID Gmail "really" sent for one of our Gmail message ids, in the fakes. */
const gmailRfc = (gmailId: string) => `<CAD-${gmailId}-x9f@mail.gmail.com>`;

/**
 * Records every call; `fail` (if set) is thrown instead of returning ids. The reply check answers
 * `state.reply` (default "none") and is recorded in `checks`. Task 22: on "none" it fills the
 * caller's map like Gmail's threads.get would: every sent message of that thread, by gmail id, with
 * a Gmail-assigned Message-ID (gmailRfc), or `state.sentIds` when set.
 */
function fakeSender(opts: { dryRun?: boolean } = {}) {
  const calls: Call[] = [];
  const checks: { mailbox: string; threadId: string; aliases?: readonly string[] }[] = [];
  let n = 0;
  const state: {
    fail?: () => Error;
    reply?: ThreadReplyState | ((threadId: string, mailbox: string) => ThreadReplyState | Promise<ThreadReplyState>);
    sentIds?: (threadId: string) => Map<string, string> | Promise<Map<string, string>>;
  } = {};
  const senderFor = (mailbox: string): Sender => ({
    dryRun: opts.dryRun ?? false,
    async send(raw, threadId) {
      calls.push({ kind: "send", mailbox, raw, threadId });
      if (state.fail) throw state.fail();
      n++;
      return { id: `gm_${n}`, threadId: `th_${n}` };
    },
    async createDraft(raw, threadId) {
      calls.push({ kind: "draft", mailbox, raw, threadId });
      if (state.fail) throw state.fail();
      n++;
      return { id: `dr_${n}`, messageId: `gm_${n}`, threadId: `th_${n}` };
    },
    // Task 14: media calls get the RFC 822 bytes; recorded base64url-encoded like `raw`.
    async sendMime(rfc822, threadId) {
      calls.push({ kind: "send", mailbox, raw: rfc822.toString("base64url"), threadId, media: true });
      if (state.fail) throw state.fail();
      n++;
      return { id: `gm_${n}`, threadId: `th_${n}` };
    },
    async createDraftMime(rfc822, threadId) {
      calls.push({ kind: "draft", mailbox, raw: rfc822.toString("base64url"), threadId, media: true });
      if (state.fail) throw state.fail();
      n++;
      return { id: `dr_${n}`, messageId: `gm_${n}`, threadId: `th_${n}` };
    },
    async threadReplyState(threadId, aliases, sentIds) {
      checks.push({ mailbox, threadId, ...(aliases !== undefined ? { aliases } : {}) });
      const r = state.reply ?? "none";
      const out = await (typeof r === "function" ? r(threadId, mailbox) : r);
      if (out === "none" && sentIds) {
        const found = state.sentIds
          ? await state.sentIds(threadId)
          : new Map(
              (
                await q<{ g: string }>(
                  "select gmail_message_id as g from messages where gmail_thread_id = $1 and status = 'sent' and gmail_message_id is not null",
                  [threadId],
                )
              ).map(({ g }) => [g, gmailRfc(g)]),
            );
        for (const [k, v] of found) sentIds.set(k, v);
      }
      return out;
    },
  });
  return { calls, checks, senderFor, state };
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
    campaignStatus: "draft",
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
  // Step 0 is locked outside draft (0013): add it first, then set the status.
  await pool.query("update campaigns set status = $2 where id = $1", [c.campaignId, opts.campaignStatus ?? "running"]);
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
     delete from campaigns; delete from templates; delete from contacts;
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
    expect(gap).toBeGreaterThanOrEqual(before + 25_000);
    expect(gap).toBeLessThanOrEqual(after + 30_000);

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

  it("passes MIME with plain text and our Message-ID; no List-Unsubscribe headers, no footer, no tracking", async () => {
    const s = await seed();
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain(`Message-ID: <${s.messageId}@vigor.test>`);
    expect(mime).not.toMatch(/List-Unsubscribe/i);
    expect(mime).toContain("Content-Type: text/plain");
    expect(mime).not.toMatch(/unsubscribe/i);
    expect(mime).not.toContain("Vigor Launchpad, 1 Main St, Springfield");
    expect(mime).toContain(`To: ${s.email}`);
    expect(mime).toContain("From: Rita Rep <rita@vigor.test>");
    expect(mime).toContain("Hi Asha, a quick note about Acme.");
    expect(mime).not.toMatch(/<img/i);
  });

  describe("Gmail signature", () => {
    const setSig = (enabled: boolean, text: string | null = "Rita Rep\nHead of Sales", html: string | null = "<div><b>Rita Rep</b><br>Head of Sales</div>") =>
      pool.query(
        "update mailboxes set signature_enabled = $2, signature_text = $3, signature_html = $4, signature_synced_at = now() where id = $1",
        [mailboxId, enabled, text, html],
      );

    it("enabled: text part gets body, '-- ', signature, nothing after; never template-rendered", async () => {
      await setSig(true, "Rita {{first_name}} Rep");
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      const body = mime.indexOf("Hi Asha, a quick note about Acme.");
      const sep = mime.search(/-- \r?\nRita \{\{first_name\}\} Rep/);
      expect(body).toBeGreaterThan(-1);
      expect(sep).toBeGreaterThan(body);
      expect(mime).not.toMatch(/unsubscribe/i);
      // The signature has markup, so even this plain-text template gets an HTML part (Task 12).
      expect(mime).toContain("Content-Type: text/html");
    });

    it("Task 12: plain-text template + logo signature: HTML part with escaped body and logo, no footer", async () => {
      const logo = '<img src="https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo" width="96" height="96" alt="Logo">';
      await setSig(true, "Rita Rep", `<table cellpadding="0"><tbody><tr><td>${logo}</td><td>Rita Rep</td></tr></tbody></table>`);
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toMatch(/Content-Type: multipart\/alternative/);
      const i = mime.indexOf("Content-Type: text/html");
      expect(i).toBeGreaterThan(0);
      const htmlPart = mime.slice(i).split(/\r\n--/)[0];
      const body = htmlPart.indexOf("<p>Hi Asha, a quick note about Acme.");
      const img = htmlPart.indexOf(logo);
      expect(body).toBeGreaterThan(-1);
      expect(img).toBeGreaterThan(body);
      expect(htmlPart).not.toMatch(/unsubscribe|Springfield/i);
      // The text part is unchanged and carries no markup.
      const textPart = mime.slice(mime.indexOf("Content-Type: text/plain"), i);
      expect(textPart).toMatch(/-- \r?\nRita Rep/);
      expect(textPart).not.toMatch(/<img/i);
      expect(mime).not.toMatch(/List-Unsubscribe/i);
    });

    it("Task 12 M6: the signature image URL reaches the sent message byte-identical (never rendered)", async () => {
      const img = '<img src="https://lh3.googleusercontent.com/d/AbC_x-9=s96-c?authuser=0&amp;sz=w96" width="96" height="96" alt="Logo">';
      const stored = `<div>Rita Rep${img}</div>`;
      await setSig(true, "Rita Rep", stored);
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      const htmlPart = mime.slice(mime.indexOf("Content-Type: text/html")).split(/\r\n--/)[0];
      expect(htmlPart.replace(/\r\n/g, "\n")).toContain(`<div>-- <br>\n${stored}</div>`);
    });

    it("Task 12 M6: a templating-looking image URL in a stored signature is dropped at send time", async () => {
      await setSig(true, "Rita Rep", '<div>Rita Rep<img src="https://lh3.googleusercontent.com/{{first_name}}.png"></div>');
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).not.toMatch(/<img|first_name|asha\.png/i);
      expect(mime).toContain("<div>Rita Rep</div>");
    });

    it("Task 12: signature on, empty html: a plain-text template stays text-only", async () => {
      await setSig(true, "Rita Rep", null);
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toMatch(/-- \r?\nRita Rep/);
      expect(mime).not.toContain("text/html");
    });

    it("enabled with an HTML template: the HTML part carries the signature html", async () => {
      await setSig(true);
      await seed({ html: "<p>Hi {{first_name}}</p>" });
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toContain("<b>Rita Rep</b>");
      expect(mime).not.toMatch(/unsubscribe/i);
    });

    it("stored html is cleaned again at send time (no image even if the row was edited)", async () => {
      await setSig(true, "Rita Rep", '<div>Rita<img src="https://t.test/p.gif"></div>');
      await seed({ html: "<p>Hi</p>" });
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(decodeMime(f.calls[0].raw)).not.toMatch(/<img|t\.test/i);
    });

    it("disabled, or enabled with no text: no signature", async () => {
      await setSig(false);
      await seed();
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(decodeMime(f.calls[0].raw)).not.toMatch(/Rita Rep\r?\nHead of Sales/);
      expect(decodeMime(f.calls[0].raw)).not.toMatch(/-- \r?\n/);

      await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
      await setSig(true, "  ");
      await seed();
      const g = fakeSender();
      await runTick(deps(g.senderFor));
      expect(g.calls).toHaveLength(1);
      expect(decodeMime(g.calls[0].raw)).not.toMatch(/-- \r?\n/);
    });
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

  it("25-30 s drawn gap (owner decision 2026-12-12): a second message from the same mailbox waits for the gap", async () => {
    const mb = (await q<{ min_gap_s: number; max_gap_s: number }>(
      "select min_gap_s, max_gap_s from mailboxes where id = $1",
      [mailboxId],
    ))[0];
    expect(mb).toEqual({ min_gap_s: 25, max_gap_s: 30 });
    const first = await seed();
    const second = await seed();
    const f = fakeSender();
    const t0 = new Date();

    // One tick sends at most one message per mailbox, then reserves a 25-30 s gap.
    const r1 = await runTick(deps(f.senderFor, { now: () => t0, rng: () => 0 }));
    expect(r1.sent).toBe(1);
    expect(f.calls).toHaveLength(1);
    const next = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0]
      .next_send_at;
    expect(next.getTime()).toBe(t0.getTime() + 25_000);

    // A tick inside the gap sends nothing and claims nothing.
    const r2 = await runTick(deps(f.senderFor, { now: () => new Date(t0.getTime() + 24_999) }));
    expect(r2.sent).toBe(0);
    expect(r2.skipped.gap).toBe(1);
    expect(f.calls).toHaveLength(1);
    const statuses = (await q<{ status: string }>("select status from messages where id = any($1) order by status", [
      [first.messageId, second.messageId],
    ])).map((m) => m.status);
    expect(statuses).toEqual(["queued", "sent"]);

    // Once the gap has passed the next message goes; the new gap stays within [25, 30] s.
    const t1 = new Date(t0.getTime() + 25_000);
    const r3 = await runTick(deps(f.senderFor, { now: () => t1, rng: () => 0.999999 }));
    expect(r3.sent).toBe(1);
    expect(f.calls).toHaveLength(2);
    const next2 = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0]
      .next_send_at;
    expect(next2.getTime()).toBe(t1.getTime() + 30_000);
  });

  it("review C1: a send still pending does not let an overlapping tick 30 s later send from the same mailbox", async () => {
    const first = await seed();
    const second = await seed();
    const calls: string[] = [];
    let release!: (v: { id: string; threadId: string }) => void;
    let called!: () => void;
    const sendCalled = new Promise<void>((r) => (called = r));
    const slow = (mailbox: string): Sender => ({
      dryRun: false,
      ...NO_MEDIA,
      send: async () => {
        calls.push(mailbox);
        called();
        return new Promise((r) => (release = r));
      },
      createDraft: async () => {
        throw new Error("unused");
      },
    });
    const t0 = new Date();
    let nowA = t0;
    const tickA = runTick(deps(slow, { now: () => nowA, rng: () => 0 }));
    await sendCalled;

    // 30 s later the gap reserved at claim time (t0 + 25 s) has passed, but the first send is in flight.
    const rB = await runTick(deps(slow, { now: () => new Date(t0.getTime() + 30_000), rng: () => 0 }));
    expect(calls).toHaveLength(1);
    expect(rB.sent).toBe(0);
    expect(rB.skipped.inflight).toBe(1);

    // The send completes at t0 + 31 s: the gap is reserved again from completion time.
    nowA = new Date(t0.getTime() + 31_000);
    release({ id: "gm_slow", threadId: "th_slow" });
    expect((await tickA).sent).toBe(1);
    const next = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0]
      .next_send_at;
    expect(next.getTime()).toBe(t0.getTime() + 31_000 + 25_000);

    // A tick inside that renewed gap still sends nothing.
    const rC = await runTick(deps(slow, { now: () => new Date(t0.getTime() + 40_000) }));
    expect(rC.sent).toBe(0);
    expect(rC.skipped.gap).toBe(1);
    expect(calls).toHaveLength(1);
    expect((await msg(first.messageId)).status).toBe("sent");
    expect((await msg(second.messageId)).status).toBe("queued");
  });

  it("review C1: an ambiguous outcome (e.g. a send timeout) is unknown, never retried, and re-reserves the gap", async () => {
    const s = await seed();
    await seed();
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("timeout of 20000ms exceeded", undefined, undefined, "ECONNABORTED");
    const t0 = new Date();
    let now = t0;
    const r = await runTick(
      deps((mb) => {
        const real = f.senderFor(mb);
        return {
          ...real,
          send: async (raw, th) => {
            now = new Date(t0.getTime() + 20_000); // the call took 20 s
            return real.send(raw, th);
          },
        };
      }, { now: () => now, rng: () => 0 }),
    );
    expect(r.unknown).toBe(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "unknown", error: "gmail_ambiguous:no_status" });
    const next = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0]
      .next_send_at;
    expect(next.getTime()).toBe(t0.getTime() + 20_000 + 25_000);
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

  it("review R3: the default deadline leaves room for a late refresh (10 s) + send (20 s) inside 60 s", () => {
    expect(DEFAULT_DEADLINE_MS).toBe(25_000);
    expect(DEFAULT_DEADLINE_MS + 10_000 + 20_000).toBeLessThanOrEqual(60_000);
  });

  it("assertTickConfig is pure: ok for valid env, a reason otherwise", () => {
    expect(assertTickConfig({ ...ENV })).toEqual({ ok: true });
    expect(assertTickConfig({ ...ENV, APP_BASE_URL: "http://x.test" })).toEqual({ ok: false, reason: "APP_BASE_URL must be https" });
    expect(assertTickConfig({ ...ENV, SENDING_ENABLED: "false", VERCEL_ENV: "production" })).toEqual({
      ok: false,
      reason: "dry_run_in_production",
    });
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

  it("Task 19: a follow-up row with no follow-up step and no sent first touch is cancelled, never sent", async () => {
    const s = await seed();
    await pool.query("update messages set step_no = 1 where id = $1", [s.messageId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(f.checks).toHaveLength(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "step_removed" });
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

  it.each(["ALLOWED_DOMAIN", "APP_BASE_URL", "UNSUBSCRIBE_SECRET"])(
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

describe("hasDueWork (review I1: the 5 s tick returns early when idle)", () => {
  it("is false with nothing queued, and true once a message is due on a sendable mailbox", async () => {
    expect(await hasDueWork("vigor.test")).toBe(false);
    const s = await seed({ dueIn: "1 minute" });
    expect(await hasDueWork("vigor.test")).toBe(false); // not due yet
    await pool.query("update messages set due_at = now() - interval '1 second' where id = $1", [s.messageId]);
    expect(await hasDueWork("vigor.test")).toBe(true);
  });

  it("is false while the mailbox is inside its gap, paused, or the campaign is not live", async () => {
    const s = await seed();
    await pool.query("update mailboxes set next_send_at = now() + interval '20 seconds' where id = $1", [mailboxId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
    await pool.query("update mailboxes set next_send_at = null, status = 'paused' where id = $1", [mailboxId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
    await pool.query("update mailboxes set status = 'active' where id = $1", [mailboxId]);
    await pool.query("update campaigns set status = 'paused' where id = $1", [s.campaignId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
    await pool.query("update campaigns set status = 'running' where id = $1", [s.campaignId]);
    expect(await hasDueWork("vigor.test")).toBe(true);
  });

  it("review R2: is false for mailboxes that cannot send (not connected, no token, off the allowlist)", async () => {
    await seed();
    expect(await hasDueWork("vigor.test")).toBe(true);
    expect(await hasDueWork("other.test")).toBe(false); // rita@vigor.test is not on that allowlist
    expect(await hasDueWork("")).toBe(false);
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = null where id = $1", [mailboxId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
    await pool.query("update mailboxes set oauth_status = 'connected' where id = $1", [mailboxId]);
    expect(await hasDueWork("vigor.test")).toBe(false); // connected but no stored token
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub', 'v1.x.y.z', array['openid'], $2)`,
      [mailboxId, ownerId],
    );
    expect(await hasDueWork("vigor.test")).toBe(true);
    await pool.query("update mailboxes set oauth_status = 'needs_reconnect' where id = $1", [mailboxId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
  });

  it("review R2/N1: a capped mailbox is parked for min(next UTC midnight, 10 min), so the next tick is idle", async () => {
    await pool.query("update mailboxes set max_daily = 1 where id = $1", [mailboxId]);
    const done = await seed();
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
    await seed();
    expect(await hasDueWork("vigor.test")).toBe(true);
    const now = new Date();
    const r = await runTick(deps(fakeSender().senderFor, { now: () => now }));
    expect(r.skipped.cap).toBe(1);
    const parked = Math.min(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1), now.getTime() + 600_000);
    const mb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    expect(mb.next_send_at.getTime()).toBe(parked);
    expect(await hasDueWork("vigor.test")).toBe(false);
    // N1: late in the UTC day midnight is the bound; otherwise 10 minutes, so a raised cap applies soon.
    // (The cap count itself comes from the DB clock; only the parking time follows deps.now.)
    const late = new Date(Date.UTC(2026, 11, 14, 23, 55, 0));
    await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
    await runTick(deps(fakeSender().senderFor, { now: () => late }));
    const lateMb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    expect(lateMb.next_send_at.getTime()).toBe(Date.UTC(2026, 11, 15));
    const early = new Date(Date.UTC(2026, 11, 14, 9, 0, 0));
    await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
    await runTick(deps(fakeSender().senderFor, { now: () => early }));
    const earlyMb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    expect(earlyMb.next_send_at.getTime()).toBe(early.getTime() + 600_000);
  });

  it("review R2/N1: the domain cap parks the skipped mailboxes the same way", async () => {
    const other = await createMailbox(ownerId, { email: "other@vigor.test" });
    const done = await seed({ mailbox: other });
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
    await seed();
    const now = new Date();
    const r = await runTick(deps(fakeSender().senderFor, { now: () => now, env: { ...ENV, DOMAIN_DAILY_CAP: "1" } }));
    expect(r.skipped.domain_cap).toBeGreaterThanOrEqual(1);
    const parked = Math.min(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1), now.getTime() + 600_000);
    const mb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
    expect(mb.next_send_at.getTime()).toBe(parked);
  });

  it("is true when a stale `sending` row needs the crash sweep", async () => {
    const s = await seed({ dueIn: "1 hour" });
    await pool.query("update messages set status = 'sending', claimed_at = now() - interval '11 minutes' where id = $1", [
      s.messageId,
    ]);
    expect(await hasDueWork("vigor.test")).toBe(true);
    await pool.query("update messages set claimed_at = now() - interval '1 minute' where id = $1", [s.messageId]);
    expect(await hasDueWork("vigor.test")).toBe(false);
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

  it("review R1: with nothing due, a bad config still aborts with config (not idle)", async () => {
    process.env.APP_BASE_URL = "http://not-https.test";
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const res = await call(`Bearer ${"c".repeat(40)}`);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ aborted: "config" });
      expect(err).toHaveBeenCalledWith("engine.config_error", expect.objectContaining({ reason: "APP_BASE_URL must be https" }));
    } finally {
      err.mockRestore();
    }
  });

  it("review R1: with nothing due, production with sending off aborts with config (not idle)", async () => {
    const saved = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = "production";
    delete process.env.SENDING_ENABLED;
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const res = await call(`Bearer ${"c".repeat(40)}`);
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ aborted: "config" });
      expect(err).toHaveBeenCalledWith("engine.config_error", { reason: "dry_run_in_production" });
    } finally {
      err.mockRestore();
      if (saved === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = saved;
    }
  });

  it("returns idle at once when nothing is due (no Gmail, lock or token work)", async () => {
    const res = await call(`Bearer ${"c".repeat(40)}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ idle: true });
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

  it("Task 13: a contact sent to by another rep before this message was created is sent again (warning, not block)", async () => {
    const repB = await createUser("bob@vigor.test");
    await pool.query("update profiles set full_name = 'Bob Rep' where id = $1", [repB]);
    const mbB = await createMailbox(repB, { email: "bob@vigor.test" });
    const a = await seed();
    await pool.query(
      "update messages set status = 'sent', sent_at = now() - interval '3 days', claimed_at = now() - interval '3 days' where id = $1",
      [a.messageId],
    );
    const b = await seed({ mailbox: mbB, owner: repB });
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    // The old 90-day backstop also looked at contacts.last_contacted_at: no longer a block.
    await pool.query("update contacts set last_contacted_at = now() - interval '3 days' where id = $1", [a.contactId]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(1);
    expect(r.cancelled).toBe(0);
    expect((await msg(b.messageId)).status).toBe("sent");
  });

  it("Task 13 race guard: another message to the contact claimed after this one was created -> cancelled 'race_duplicate'", async () => {
    const a = await seed();
    const b = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    // Both were queued a minute ago; a was claimed (and sent) since.
    await pool.query("update messages set created_at = now() - interval '1 minute' where id = any($1)", [
      [a.messageId, b.messageId],
    ]);
    await pool.query(
      "update messages set status = 'sent', claimed_at = now() - interval '10 seconds', sent_at = now() - interval '5 seconds' where id = $1",
      [a.messageId],
    );
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(r.cancelled).toBe(1);
    expect(await msg(b.messageId)).toMatchObject({ status: "cancelled", error: "race_duplicate" });
    expect((await events("message.cancelled"))[0].payload).toMatchObject({ error: "race_duplicate" });
  });

  it("Task 13 race guard: an in-flight (unknown) message claimed after creation also cancels; one claimed before does not", async () => {
    const a = await seed();
    const b = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    await pool.query("update messages set created_at = now() - interval '1 hour' where id = $1", [b.messageId]);
    await pool.query("update messages set status = 'unknown', claimed_at = now() - interval '20 minutes' where id = $1", [
      a.messageId,
    ]);
    await runTick(deps(fakeSender().senderFor));
    expect(await msg(b.messageId)).toMatchObject({ status: "cancelled", error: "race_duplicate" });

    // Created after the unknown claim, without an acknowledgement: the C1 backstop cancels it.
    const c = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [c.campaignContactId, a.contactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(c.messageId)).toMatchObject({ status: "cancelled", error: "unknown_unacked" });

    // An acknowledged resend: the earlier message was claimed before this one was created.
    const d = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [d.campaignContactId, a.contactId]);
    await pool.query("update messages set recent_contact_ack_at = now() where id = $1", [d.messageId]);
    await runTick(deps(f.senderFor));
    expect((await msg(d.messageId)).status).toBe("sent");
  });

  it("C1 backstop: a later cancelled/failed message does not hide an earlier unknown; a later sent one does", async () => {
    const a = await seed();
    await pool.query("update messages set status = 'unknown', claimed_at = now() - interval '2 hours' where id = $1", [a.messageId]);
    const b = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [b.campaignContactId, a.contactId]);
    await pool.query(
      "update messages set status = 'cancelled', error = 'race_duplicate', claimed_at = now() - interval '1 hour' where id = $1",
      [b.messageId],
    );
    const c = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [c.campaignContactId, a.contactId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(await msg(c.messageId)).toMatchObject({ status: "cancelled", error: "unknown_unacked" });

    // A confirmed send after the unknown: the latest attempted message is 'sent', so no backstop.
    const s2 = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [s2.campaignContactId, a.contactId]);
    await pool.query(
      "update messages set status = 'sent', claimed_at = now() - interval '30 minutes', sent_at = now() - interval '30 minutes' where id = $1",
      [s2.messageId],
    );
    const e = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [e.campaignContactId, a.contactId]);
    await runTick(deps(f.senderFor));
    expect((await msg(e.messageId)).status).toBe("sent");
  });

  it("F1: an acknowledgement older than the latest 'unknown' claim does not cover it", async () => {
    // U1 went unknown two hours ago; U2 (another row) went unknown 30 minutes ago.
    const u1 = await seed();
    await pool.query("update messages set status = 'unknown', claimed_at = now() - interval '2 hours' where id = $1", [u1.messageId]);
    const u2 = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [u2.campaignContactId, u1.contactId]);
    await pool.query("update messages set status = 'unknown', claimed_at = now() - interval '30 minutes' where id = $1", [u2.messageId]);
    // This message acknowledged U1 only (ack an hour ago, before U2 was claimed).
    const stale = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [stale.campaignContactId, u1.contactId]);
    await pool.query("update messages set recent_contact_ack_at = now() - interval '1 hour' where id = $1", [stale.messageId]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(0);
    expect(await msg(stale.messageId)).toMatchObject({ status: "cancelled", error: "unknown_unacked" });

    // A fresh acknowledgement (after U2's claim) goes out.
    const fresh = await seed();
    await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [fresh.campaignContactId, u1.contactId]);
    await pool.query("update messages set recent_contact_ack_at = now() where id = $1", [fresh.messageId]);
    await runTick(deps(f.senderFor));
    expect((await msg(fresh.messageId)).status).toBe("sent");
  });

  it("Task 13 race guard: the same campaign_contact row never cancels itself (a retried message)", async () => {
    const s = await seed();
    await pool.query("update messages set created_at = now() - interval '1 hour', attempt = 1 where id = $1", [s.messageId]);
    await runTick(deps(fakeSender().senderFor));
    expect((await msg(s.messageId)).status).toBe("sent");
  });

  it("Task 13: body_text holds the rendered text part (signature, opt-out, address) and is written with the 'sending' commit", async () => {
    await pool.query(
      "update mailboxes set signature_enabled = true, signature_text = 'Rita Rep\nVigor', signature_html = '<div>Rita Rep</div>' where id = $1",
      [mailboxId],
    );
    const s = await seed();
    const f = fakeSender();
    // Hold the Gmail call to look at the row while it is 'sending' (committed before the call).
    let during: Record<string, unknown> | undefined;
    const senderFor: TickDeps["senderFor"] = (mb) => {
      const inner = f.senderFor(mb);
      return {
        ...inner,
        async send(raw, threadId) {
          during = await msg(s.messageId);
          return inner.send(raw, threadId);
        },
      };
    };
    await runTick(deps(senderFor));
    expect(during).toMatchObject({ status: "sending" });
    const body = during!.body_text as string;
    expect(body.startsWith("Hi Asha, a quick note about Acme.")).toBe(true);
    expect(body.endsWith("-- \nRita Rep\nVigor")).toBe(true);
    expect(body).not.toMatch(/unsubscribe|Springfield/i);
    const mime = decodeMime(f.calls[0].raw);
    expect(mime.replace(/\r\n/g, "\n")).toContain(body.trim());
    expect((await msg(s.messageId)).body_text).toBe(body);
  });

  it("Task 13: draft mode writes body_text too", async () => {
    const s = await seed({ mode: "draft" });
    await runTick(deps(fakeSender().senderFor));
    expect(await msg(s.messageId)).toMatchObject({ status: "drafted" });
    expect((await msg(s.messageId)).body_text).toContain("Hi Asha");
  });

  it("Task 14: a row in the unused phase-1 attachments table no longer fails the message", async () => {
    const s = await seed();
    await pool.query(
      "insert into attachments (campaign_id, storage_path, filename, mime, size_bytes) values ($1, 'p', 'f.pdf', 'application/pdf', 10)",
      [s.campaignId],
    );
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0].media).toBeUndefined();
    expect(r).toMatchObject({ sent: 1, failed: 0 });
    expect(await msg(s.messageId)).toMatchObject({ status: "sent", error: null });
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
            ...NO_MEDIA,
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
    expect(c.next_send_at.getTime()).toBeGreaterThanOrEqual(before + 25_000);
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
    ...NO_MEDIA,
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
      // Review R2: a mailbox that cannot send is not due work, so the route stays idle.
      expect(await res.json()).toEqual({ idle: true });
    } finally {
      for (const k of keys) {
        if (saved[k] === undefined) delete process.env[k];
        else process.env[k] = saved[k];
      }
    }
    expect((await msg(s.messageId)).status).toBe("queued");
  });
});

describe("Task 14: messages with attachments", () => {
  const PDF = Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(3000, 0x41)]);
  const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9, 9, 9]);
  const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

  beforeEach(async () => {
    await pool.query("delete from template_attachments; delete from attachment_blobs");
  });

  /**
   * Attaches files to the step-0 template of the campaign (rows only; bytes come from the fetcher).
   * The campaign is already live, so the 0012 lock trigger is bypassed for this fixture only.
   */
  async function attach(campaignId: string, files: { name: string; bytes: Buffer; mime: string }[]) {
    await pool.query("alter table template_attachments disable trigger template_attachments_guard");
    try {
      await attachRows(campaignId, files);
    } finally {
      await pool.query("alter table template_attachments enable trigger template_attachments_guard");
    }
  }
  async function attachRows(campaignId: string, files: { name: string; bytes: Buffer; mime: string }[]) {
    const [{ template_id }] = await q<{ template_id: string }>(
      "select template_id from campaign_steps where campaign_id = $1 and step_no = 0",
      [campaignId],
    );
    for (const f of files) {
      await q(
        "insert into attachment_blobs (sha256, size_bytes, mime) values ($1, $2, $3) on conflict do nothing",
        [sha(f.bytes), f.bytes.length, f.mime],
      );
      await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, $3)", [
        template_id,
        sha(f.bytes),
        f.name,
      ]);
    }
  }

  /** The blob fetcher (cache) seam: verified bytes by sha256. Records what the DB looked like then. */
  function fetcher(fail?: () => Error) {
    const blobs = new Map([PDF, PNG].map((b) => [sha(b), b]));
    const seen: { sha: string; advisoryLocks: number; sending: number }[] = [];
    const get = vi.fn(async (s: string) => {
      const [{ n }] = await q<{ n: number }>("select count(*)::int as n from pg_locks where locktype = 'advisory'");
      const [{ m }] = await q<{ m: number }>("select count(*)::int as m from messages where status = 'sending'");
      seen.push({ sha: s, advisoryLocks: n, sending: m });
      if (fail) throw fail();
      const b = blobs.get(s);
      if (!b) throw new Error("missing blob");
      return b;
    });
    return { attachments: { get }, get, seen };
  }

  it("deadline math: a late turn (deadline + token refresh + send timeout) fits the route's maxDuration", () => {
    // M8: one constant; the route needs a literal, so this pins them together.
    expect(tickMaxDuration).toBe(TICK_MAX_DURATION_S);
    expect(TICK_BUDGET_MS).toBe(TICK_MAX_DURATION_S * 1000);
    const maxMs = tickMaxDuration * 1000;
    expect(DEFAULT_DEADLINE_MS + TOKEN_REFRESH_MS + SEND_TIMEOUT_MS + RECORD_MARGIN_MS).toBeLessThanOrEqual(maxMs - 5_000);
    // M9: 35 s / 10 s.
    expect(ATTACHMENT_MIN_REMAINING_MS).toBe(35_000);
    expect(RECORD_MARGIN_MS).toBe(10_000);
  });

  it("deadline math (M9): the worst-case attachment turn ends at least 5 s before maxDuration", () => {
    const maxMs = tickMaxDuration * 1000;
    // Latest moment the "time left" check can pass: remaining = budget - refresh - margin - elapsed.
    const latestCheck = TICK_BUDGET_MS - TOKEN_REFRESH_MS - RECORD_MARGIN_MS - ATTACHMENT_MIN_REMAINING_MS;
    // A turn may start as late as the deadline and warm for up to the warm timeout; the check
    // still bounds it (a later turn is released), so the worst case is the later of the two.
    const start = Math.min(DEFAULT_DEADLINE_MS + ATTACHMENT_WARM_TIMEOUT_MS, latestCheck);
    const worstEnd = Math.max(start, latestCheck) + TOKEN_REFRESH_MS + SEND_ATTACHMENT_TIMEOUT_MS + RECORD_MARGIN_MS;
    expect(worstEnd).toBeLessThanOrEqual(maxMs - 5_000);
    // And a warm-up never eats into the time the send needs.
    expect(ATTACHMENT_MIN_REMAINING_MS).toBeGreaterThanOrEqual(SEND_ATTACHMENT_TIMEOUT_MS + 5_000);
  });

  it("sends through the media path: multipart/mixed with the files, footer and headers intact", async () => {
    const s = await seed({ html: "<p>Hi {{first_name}}</p>" });
    await attach(s.campaignId, [
      { name: "Q1 deck.pdf", bytes: PDF, mime: "application/pdf" },
      { name: "chart.png", bytes: PNG, mime: "image/png" },
    ]);
    const f = fakeSender();
    const a = fetcher();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(r).toMatchObject({ processed: 1, sent: 1, failed: 0, unknown: 0 });
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0]).toMatchObject({ kind: "send", media: true });
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toMatch(/Content-Type: multipart\/mixed/i);
    expect(mime).toMatch(/Content-Type: multipart\/alternative/i);
    expect(mime).not.toMatch(/List-Unsubscribe/i);
    expect(mime).toMatch(/Content-Disposition: attachment; filename="?Q1 deck\.pdf"?/);
    expect(mime).toMatch(/Content-Type: image\/png; name=chart\.png/);
    expect(mime).toContain(PDF.toString("base64").slice(0, 40));
    const m = await msg(s.messageId);
    expect(m.status).toBe("sent");
    // body_text is still the text part only (Task 13).
    expect(m.body_text).not.toMatch(/unsubscribe|Springfield/i);
    expect(m.body_text).not.toContain("JVBERi0"); // no base64 file content
  });

  it("warms the cache BEFORE the claim transaction: no lock held and nothing 'sending' while downloading", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const a = fetcher();
    const f = fakeSender();
    await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(a.seen).toEqual([{ sha: sha(PDF), advisoryLocks: 0, sending: 0 }]);
    expect(f.calls).toHaveLength(1);
    expect((await events("message.sent")).length).toBe(1);
  });

  it("draft mode uses drafts.create through the media path", async () => {
    const s = await seed({ mode: "draft" });
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { attachments: fetcher().attachments }));
    expect(r.drafted).toBe(1);
    expect(f.calls[0]).toMatchObject({ kind: "draft", media: true });
    expect(await msg(s.messageId)).toMatchObject({ status: "drafted" });
  });

  it("at most ONE message with attachments per tick; plain messages still go out", async () => {
    const owner2 = await createUser("rep2@vigor.test");
    await pool.query("update profiles set full_name = 'Sam Rep' where id = $1", [owner2]);
    const mb2 = await createMailbox(owner2, { email: "sam@vigor.test" });
    const owner3 = await createUser("rep3@vigor.test");
    await pool.query("update profiles set full_name = 'Lee Rep' where id = $1", [owner3]);
    const mb3 = await createMailbox(owner3, { email: "lee@vigor.test" });
    const s1 = await seed();
    const s2 = await seed({ owner: owner2, mailbox: mb2 });
    const s3 = await seed({ owner: owner3, mailbox: mb3 });
    await attach(s1.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    await attach(s2.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const a = fetcher();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(f.calls.filter((c) => c.media)).toHaveLength(1);
    expect(f.calls.filter((c) => !c.media)).toHaveLength(1);
    expect(r.sent).toBe(2);
    expect(r.skipped.attachments_busy).toBe(1);
    expect(a.get).toHaveBeenCalledTimes(1); // the second never downloads
    const statuses = await Promise.all([s1, s2, s3].map(async (s) => (await msg(s.messageId)) as Record<string, unknown>));
    const waiting = statuses.filter((m) => m.status === "queued");
    expect(waiting).toHaveLength(1);
    // Released untouched: no claim, no attempt used, no gap reserved.
    expect(waiting[0]).toMatchObject({ claimed_at: null, attempt: 0 });
    expect((await events("message.claimed")).length).toBe(2);
  });

  it("releases without sending when less than 35 s of tick time is left (no Gmail call, no download)", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const a = fetcher();
    // Remaining = budget - token refresh - T2 margin - elapsed < 30 s.
    const budgetMs = TOKEN_REFRESH_MS + RECORD_MARGIN_MS + ATTACHMENT_MIN_REMAINING_MS - 1;
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments, budgetMs }));
    expect(f.calls).toHaveLength(0);
    expect(a.get).not.toHaveBeenCalled();
    expect(r.skipped.deadline).toBe(1);
    expect(r.processed).toBe(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null, attempt: 0 });
    const [mb] = await q<{ next_send_at: Date | null }>("select next_send_at from mailboxes where id = $1", [mailboxId]);
    expect(mb.next_send_at).toBeNull();
  });

  it("a plain message is not held back by the attachment time rule", async () => {
    await seed();
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { budgetMs: TOKEN_REFRESH_MS + RECORD_MARGIN_MS + ATTACHMENT_MIN_REMAINING_MS - 1 }));
    expect(r.sent).toBe(1);
  });

  it("NO_RETRY: a timeout on the media send leaves the message 'unknown' and it is never sent again", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    f.state.fail = () => new GmailSendError("timeout of 30000ms exceeded", undefined, undefined, "ECONNABORTED");
    const a = fetcher();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(r.unknown).toBe(1);
    expect(f.calls).toHaveLength(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "unknown" });
    // The gap is re-reserved from completion (review C1).
    const [mb] = await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]);
    expect(mb.next_send_at.getTime()).toBeGreaterThan(Date.now() + 20_000);
    f.state.fail = undefined;
    await pool.query("update mailboxes set next_send_at = null");
    await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(f.calls).toHaveLength(1);
  });

  for (const [label, make] of [
    ["fails verification", () => new AttachmentIntegrityError("attachment blob sha256 mismatch")],
    ["is missing from Storage", () => new StoreNotFoundError("download")],
  ] as const) {
    it(`I2: a blob that ${label} fails that message (attachment_unavailable), no Gmail call, mailbox not parked`, async () => {
      const s = await seed();
      await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
      const f = fakeSender();
      const a = fetcher(make);
      const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
      expect(f.calls).toHaveLength(0);
      expect(r.failed).toBe(1);
      expect(r.errored).toBe(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "attachment_unavailable", attempt: 0 });
      // The warm-up reservation is given back: the mailbox's next message is not held up.
      const [mb] = await q<{ next_send_at: Date | null }>("select next_send_at from mailboxes where id = $1", [mailboxId]);
      expect(mb.next_send_at === null || mb.next_send_at.getTime() <= Date.now()).toBe(true);
      expect(await events("message.failed")).toEqual([
        { entity_id: s.messageId, payload: { error: "attachment_unavailable", cause: make().name } },
      ]);
      expect(await events("mailbox.attachments_unavailable")).toEqual([]);
    });
  }

  it("I2: a transient fetch failure (timeout, 5xx) keeps the message queued and parks the mailbox 5 min", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const a = fetcher(() => new StoreError("download"));
    const before = Date.now();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(f.calls).toHaveLength(0);
    expect(r.skipped.attachments_unavailable).toBe(1);
    expect(r.failed).toBe(0);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null, attempt: 0 });
    const [mb] = await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]);
    expect(mb.next_send_at.getTime()).toBeGreaterThanOrEqual(before + 4 * 60_000);
    expect(await events("mailbox.attachments_unavailable")).toEqual([
      { entity_id: mailboxId, payload: { error: "StoreError" } },
    ]);
  });

  it("R3: the fetcher gets the recorded size; a short download parks the mailbox and keeps the message queued", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const a = fetcher(() => new AttachmentSizeMismatchError());
    const before = Date.now();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(a.get).toHaveBeenCalledWith(sha(PDF), expect.anything(), PDF.length);
    expect(f.calls).toHaveLength(0);
    expect(r.failed).toBe(0);
    expect(r.skipped.attachments_unavailable).toBe(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null, attempt: 0 });
    const [mb] = await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]);
    expect(mb.next_send_at.getTime()).toBeGreaterThanOrEqual(before + 4 * 60_000);
    expect(await events("mailbox.attachments_unavailable")).toEqual([
      { entity_id: mailboxId, payload: { error: "AttachmentSizeMismatchError" } },
    ]);
  });

  it("M1: the mailbox is reserved while its files download, so an overlapping tick does not download too", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    const f = fakeSender();
    const second = fetcher();
    let overlap: Awaited<ReturnType<typeof runTick>> | undefined;
    let reservedUntil: Date | null = null;
    const first = fetcher();
    const get = first.get.getMockImplementation()!;
    first.get.mockImplementation(async (sha: string) => {
      [{ next_send_at: reservedUntil }] = await q<{ next_send_at: Date | null }>(
        "select next_send_at from mailboxes where id = $1",
        [mailboxId],
      );
      overlap ??= await runTick(deps(f.senderFor, { attachments: second.attachments }));
      return get(sha);
    });
    const before = Date.now();
    const r = await runTick(deps(f.senderFor, { attachments: first.attachments }));
    expect(reservedUntil!.getTime()).toBeGreaterThan(before);
    expect(reservedUntil!.getTime()).toBeLessThanOrEqual(Date.now() + ATTACHMENT_WARM_TIMEOUT_MS);
    expect(overlap!.skipped.gap).toBe(1);
    expect(second.get).not.toHaveBeenCalled();
    // The tick that reserved it still sends (its own reservation does not count as a gap).
    expect(r.sent).toBe(1);
    expect(f.calls).toHaveLength(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "sent" });
  });

  it("suppression is re-checked before any download: a suppressed contact is cancelled, nothing fetched", async () => {
    const s = await seed();
    await attach(s.campaignId, [{ name: "deck.pdf", bytes: PDF, mime: "application/pdf" }]);
    await q("insert into suppressions (kind, value, reason) values ('email', $1, 'manual')", [s.email]);
    const f = fakeSender();
    const a = fetcher();
    const r = await runTick(deps(f.senderFor, { attachments: a.attachments }));
    expect(r.cancelled).toBe(1);
    expect(a.get).not.toHaveBeenCalled();
    expect(f.calls).toHaveLength(0);
  });

  it("refuses a message that would exceed 25 MB encoded (fails, no Gmail call)", async () => {
    const s = await seed();
    const big1 = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(9 * 1024 * 1024, 1)]);
    const big2 = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(9 * 1024 * 1024, 2)]);
    // The 0012 trigger allows 17 MB; the fixture bypasses it to reach the MIME guard.
    await attach(s.campaignId, [
      { name: "a.pdf", bytes: big1, mime: "application/pdf" },
      { name: "b.pdf", bytes: big2, mime: "application/pdf" },
    ]);
    const blobs = new Map([big1, big2].map((b) => [sha(b), b]));
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor, { attachments: { get: async (x: string) => blobs.get(x)! } }));
    expect(f.calls).toHaveLength(0);
    expect(r.failed).toBe(1);
    expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "mime_invalid:message exceeds 25 MB once encoded" });
  });
});

describe("Task 19: follow-ups (advice Task C)", () => {
  const DAY = 86_400_000;

  /**
   * A live campaign whose first touch went out `s0DaysAgo` days ago in thread th_s0, follow-up steps
   * with `delays`, every step before `step` already sent on its due day, and `step` queued and due.
   */
  async function seedFollowup(
    opts: { step?: number; delays?: number[]; s0DaysAgo?: number; s0Subject?: string; mailbox?: string } = {},
  ) {
    const step = opts.step ?? 1;
    const delays = opts.delays ?? [1, 3, 7, 9];
    const mb = opts.mailbox ?? mailboxId;
    const s = await seed({ mailbox: mb });
    const s0Sent = new Date(Date.now() - (opts.s0DaysAgo ?? 10) * DAY);
    const s0Rfc = `<${s.messageId}@vigor.test>`;
    await pool.query(
      `update messages set status = 'sent', claimed_at = $2, sent_at = $2, gmail_message_id = 'gm_s0',
              gmail_thread_id = 'th_s0', rfc822_message_id = $3, subject = $4 where id = $1`,
      [s.messageId, s0Sent, s0Rfc, opts.s0Subject ?? "Hello Asha"],
    );
    await pool.query("update campaign_contacts set gmail_thread_id = 'th_s0' where id = $1", [s.campaignContactId]);
    await pool.query("update contacts set status = 'contacted' where id = $1", [s.contactId]);
    const [tpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'fu', 'Ignored {{first_name}}', $2) returning id",
      [ownerId, "Just following up, {{first_name}}."],
    );
    for (const [i, d] of delays.entries()) {
      await pool.query(
        "insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, $2, $3, $4)",
        [s.campaignId, i + 1, tpl.id, d],
      );
    }
    const prior: { id: string; rfc822: string; sentAt: Date }[] = [];
    for (let k = 1; k < step; k++) {
      const sentAt = new Date(s0Sent.getTime() + delays[k - 1] * DAY);
      // The production form: the id we generated for the row, which Gmail replaced when it sent
      // (Task 22). Only the reply check's read-back makes it usable for threading.
      const id = randomUUID();
      const rfc822 = `<${id}@vigor.test>`;
      const [row] = await q<{ id: string }>(
        `insert into messages (id, campaign_contact_id, step_no, mailbox_id, due_at, status, claimed_at, sent_at,
                               gmail_message_id, gmail_thread_id, rfc822_message_id, subject)
         values ($7, $1, $2, $3, $4, 'sent', $4, $4, $5, 'th_s0', $6, 'Re: Hello Asha') returning id`,
        [s.campaignContactId, k, mb, sentAt, `gm_fu${k}`, rfc822, id],
      );
      prior.push({ id: row.id, rfc822, sentAt });
    }
    const [fu] = await q<{ id: string }>(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, $2, $3, now() - interval '1 minute') returning id",
      [s.campaignContactId, step, mb],
    );
    return { ...s, s0: s.messageId, s0Rfc, s0Sent, prior, templateId: tpl.id, messageId: fu.id };
  }

  const status = async (table: "contacts" | "campaign_contacts", id: string) =>
    (await q<{ status: string }>(`select status from ${table} where id = $1`, [id]))[0].status;

  it("CC and BCC (2026-12-15): a follow-up carries its round's CC and BCC, like the first email", async () => {
    const s = await seedFollowup();
    await pool.query("update campaign_contacts set cc = $2, bcc = $3 where id = $1", [
      s.campaignContactId,
      ["sam@vigor.test"],
      ["crm@logs.example.com"],
    ]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls).toHaveLength(1);
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain("Subject: Re: Hello Asha");
    expect(mime).toContain("Cc: sam@vigor.test");
    expect(mime).toContain("Bcc: crm@logs.example.com");
  });

  describe("threading", () => {
    it("a clear thread: sends in step 0's thread with Re: subject, In-Reply-To and References", async () => {
      const s = await seedFollowup({ step: 3 });
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));

      // One check, on step 0's thread, from the campaign mailbox, with no aliases.
      expect(f.checks).toEqual([{ mailbox: mailboxEmail, threadId: "th_s0" }]);
      expect(f.calls).toHaveLength(1);
      expect(f.calls[0]).toMatchObject({ kind: "send", mailbox: mailboxEmail, threadId: "th_s0" });
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toContain("Subject: Re: Hello Asha");
      // Task 22: the ids Gmail really sent (read back by the check), never the ones we generated.
      expect(mime).toContain(`In-Reply-To: ${gmailRfc("gm_fu2")}`);
      expect(mime).toContain(`References: ${gmailRfc("gm_s0")} ${gmailRfc("gm_fu1")} ${gmailRfc("gm_fu2")}`);
      expect(mime).not.toContain(s.s0Rfc);
      // Every earlier row was stored with the id we generated; the read-back replaced each one.
      for (const p of s.prior) {
        expect(mime).not.toContain(p.rfc822);
        expect((await msg(p.id)).rfc822_message_id).toBe(gmailRfc(`gm_fu${s.prior.indexOf(p) + 1}`));
      }
      expect(mime).toContain(`Message-ID: <${s.messageId}@vigor.test>`);
      // The follow-up template's body, rendered; its subject is ignored. No quoting, footer or headers.
      expect(mime).toContain("Just following up, Asha.");
      expect(mime).not.toContain("Ignored");
      expect(mime).not.toContain("Hi Asha, a quick note");
      expect(mime).toContain("Content-Type: text/plain");
      expect(mime).not.toMatch(/List-Unsubscribe|unsubscribe/i);

      expect(r).toMatchObject({ processed: 1, sent: 1, failed: 0, cancelled: 0, deferred: 0 });
      expect(r.replyChecks).toMatchObject({ none: 1, reply: 0, error: 0 });
      expect(JSON.stringify(r)).not.toContain("@");
      const m = await msg(s.messageId);
      expect(m).toMatchObject({ status: "sent", subject: "Re: Hello Asha", rfc822_message_id: `<${s.messageId}@vigor.test>` });
      expect(m.reply_checked_at).toBeInstanceOf(Date);
    });

    it("step 1 replies to step 0; a subject that already starts with Re: gets no second one", async () => {
      const s = await seedFollowup({ s0Subject: "RE: pricing for Acme" });
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toContain("Subject: RE: pricing for Acme");
      expect(mime).not.toMatch(/Subject: Re: RE:/i);
      expect(mime).toContain(`In-Reply-To: ${gmailRfc("gm_s0")}`);
      expect(mime).toContain(`References: ${gmailRfc("gm_s0")}`);
      expect((await msg(s.s0)).rfc822_message_id).toBe(gmailRfc("gm_s0"));
    });

    it.each(["Re[2]: pricing", "RE : pricing", "re:pricing"])("%s already reads as a reply: no second Re:", async (subj) => {
      await seedFollowup({ s0Subject: subj });
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(decodeMime(f.calls[0].raw)).toContain(`Subject: ${subj}`);
    });

    it("a check under 60 s old is reused (no second Gmail call); an older one is repeated", async () => {
      const fresh = await seedFollowup();
      // Task 22: that earlier check read step 0's real Message-ID back.
      await pool.query("update messages set rfc822_message_id = $2 where id = $1", [fresh.s0, gmailRfc("gm_s0")]);
      await pool.query("update messages set reply_checked_at = now() - interval '30 seconds' where id = $1", [fresh.messageId]);
      const f = fakeSender();
      const r1 = await runTick(deps(f.senderFor));
      expect(r1.sent).toBe(1);
      expect(f.checks).toHaveLength(0);

      await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
      const stale = await seedFollowup();
      await pool.query("update messages set reply_checked_at = now() - interval '61 seconds' where id = $1", [stale.messageId]);
      const r2 = await runTick(deps(f.senderFor));
      expect(r2.sent).toBe(1);
      expect(f.checks).toHaveLength(1);
    });
  });

  describe("Task 22: threading on the recipient's side (Gmail replaces our Message-ID)", () => {
    it("the check's Message-IDs are stored on the earlier rows; In-Reply-To and References use them", async () => {
      const s = await seedFollowup({ step: 2 });
      const f = fakeSender();
      f.state.sentIds = () =>
        new Map([
          ["gm_s0", "<CADs0+AbC=x_1@mail.gmail.com>"],
          ["gm_fu1", "<CADfu1-y2@mail.gmail.com>"],
          // Not a row of this chain: never written anywhere.
          ["gm_unrelated", "<CADother@mail.gmail.com>"],
        ]);
      const r = await runTick(deps(f.senderFor));
      expect(r).toMatchObject({ sent: 1, cancelled: 0, deferred: 0 });
      const mime = decodeMime(f.calls[0].raw);
      expect(mime).toContain("In-Reply-To: <CADfu1-y2@mail.gmail.com>");
      expect(mime).toContain("References: <CADs0+AbC=x_1@mail.gmail.com> <CADfu1-y2@mail.gmail.com>");
      expect(f.calls[0].threadId).toBe("th_s0");
      expect((await msg(s.s0)).rfc822_message_id).toBe("<CADs0+AbC=x_1@mail.gmail.com>");
      expect((await msg(s.prior[0].id)).rfc822_message_id).toBe("<CADfu1-y2@mail.gmail.com>");
      const [{ n }] = await q<{ n: number }>(
        "select count(*)::int as n from messages where rfc822_message_id = '<CADother@mail.gmail.com>'",
      );
      expect(n).toBe(0);
      // The follow-up itself keeps the id we generated until the next step's check reads it back.
      expect((await msg(s.messageId)).rfc822_message_id).toBe(`<${s.messageId}@vigor.test>`);
      // No header value is logged or audited.
      const evs = await q<{ payload: unknown }>("select payload from events");
      expect(JSON.stringify(evs)).not.toContain("CAD");
    });

    it.each([
      ["Gmail returns no Message-ID for step 0", () => new Map<string, string>()],
      ["Gmail returns our own generated id", null],
      ["Gmail returns a malformed id", () => new Map([["gm_s0", "<CAD s0@mail.gmail.com>"]])],
    ] as const)("%s: the follow-up is cancelled followup_message_id_unverified, never sent", async (_, ids) => {
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.sentIds = ids ?? (() => new Map([["gm_s0", s.s0Rfc]]));
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(1);
      expect(f.calls).toHaveLength(0);
      expect(r).toMatchObject({ processed: 0, sent: 0, cancelled: 1, deferred: 0 });
      expect(r.replyChecks.none).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({
        status: "cancelled",
        error: "followup_message_id_unverified",
        claimed_at: null,
        attempt: 0,
        reply_checked_at: null,
      });
      expect((await msg(s.s0)).rfc822_message_id).toBe(s.s0Rfc);
      const cancelled = await events("message.cancelled");
      expect(cancelled.map((e) => e.payload)).toEqual([{ error: "followup_message_id_unverified" }]);
      expect(await events("message.claimed")).toHaveLength(0);
      // Not a reply: the contact and the chain row stay as they were; no mailbox back-off.
      expect(await status("contacts", s.contactId)).toBe("contacted");
      expect(await status("campaign_contacts", s.campaignContactId)).toBe("active");
      const mb = (await q("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
      expect(mb.next_send_at).toBeNull();
    });

    it("an earlier follow-up missing from the thread (deleted from Sent) cancels only this follow-up", async () => {
      const s = await seedFollowup({ step: 2 });
      // Step 1's stored id is still the one we generated for its row (seedFollowup's production form).
      expect((await msg(s.prior[0].id)).rfc822_message_id).toBe(`<${s.prior[0].id}@vigor.test>`);
      const other = await seedFollowup();
      const f = fakeSender();
      f.state.sentIds = (threadId) =>
        new Map([["gm_s0", gmailRfc(`gm_s0-${threadId}`)]]); // gm_fu1 is gone from the thread
      const r = await runTick(deps(f.senderFor));
      expect((await msg(s.messageId)).status).toBe("cancelled");
      expect((await msg(s.messageId)).error).toBe("followup_message_id_unverified");
      // Step 0's real id was still stored (same transaction), and the other contact's follow-up is untouched.
      expect((await msg(s.s0)).rfc822_message_id).toBe(gmailRfc("gm_s0-th_s0"));
      expect(r.cancelled).toBe(1);
      expect((await msg(other.messageId)).status).not.toBe("cancelled");
    });

    it.each([
      ["step 0", 1],
      ["step 1", 2],
    ] as const)(
      "a predecessor (%s) that stops being sent during the check ends as predecessor_status, not unverified",
      async (which, step) => {
        const s = await seedFollowup({ step });
        const prevId = which === "step 0" ? s.s0 : s.prior[0].id;
        const f = fakeSender();
        // While the thread is checked, the predecessor is marked unknown (it is then not in Gmail's answer).
        f.state.reply = async (): Promise<ThreadReplyState> => {
          await pool.query("update messages set status = 'unknown' where id = $1", [prevId]);
          return "none";
        };
        const r = await runTick(deps(f.senderFor));
        expect(f.checks).toHaveLength(1);
        expect(f.calls).toHaveLength(0);
        expect(r.cancelled).toBe(1);
        expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "predecessor_status:unknown" });
        const cancelled = await events("message.cancelled");
        expect(cancelled.map((e) => e.payload)).toEqual([{ error: "predecessor_status:unknown" }]);
      },
    );

    it("an id read back by an earlier check still counts when it is no longer in the thread", async () => {
      const s = await seedFollowup();
      await pool.query("update messages set rfc822_message_id = $2 where id = $1", [s.s0, "<CADkept@mail.gmail.com>"]);
      const f = fakeSender();
      f.state.sentIds = () => new Map();
      const r = await runTick(deps(f.senderFor));
      expect(r.sent).toBe(1);
      expect(decodeMime(f.calls[0].raw)).toContain("In-Reply-To: <CADkept@mail.gmail.com>");
    });

    it("a fresh check with step 0's id still unverified: deferred 60 s, no check, never sent unthreaded", async () => {
      const s = await seedFollowup();
      await pool.query("update messages set reply_checked_at = now() - interval '30 seconds' where id = $1", [s.messageId]);
      const f = fakeSender();
      const t0 = new Date();
      const r = await runTick(deps(f.senderFor, { now: () => t0 }));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(r).toMatchObject({ sent: 0, cancelled: 0, deferred: 1 });
      const m = await msg(s.messageId);
      expect(m).toMatchObject({ status: "queued", claimed_at: null, error: null });
      expect((m.due_at as Date).getTime()).toBe(t0.getTime() + 60_000);
      const deferred = await events("message.deferred");
      expect(deferred.map((e) => e.payload.reason)).toEqual(["followup_message_id_unverified"]);

      // Once the check is stale it runs again, reads the real id back, and the follow-up goes.
      await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
      await pool.query(
        "update messages set due_at = now() - interval '1 second', reply_checked_at = now() - interval '61 seconds' where id = $1",
        [s.messageId],
      );
      const r2 = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(1);
      expect(r2.sent).toBe(1);
      expect(decodeMime(f.calls[0].raw)).toContain(`In-Reply-To: ${gmailRfc("gm_s0")}`);
    });

    it("a failed check (error) writes no ids and keeps the 15 min deferral", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.reply = "error";
      f.state.sentIds = () => new Map([["gm_s0", gmailRfc("gm_s0")]]);
      const r = await runTick(deps(f.senderFor));
      expect(r).toMatchObject({ sent: 0, deferred: 1, cancelled: 0 });
      expect((await msg(s.s0)).rfc822_message_id).toBe(s.s0Rfc);
      expect((await events("message.deferred"))[0].payload).toMatchObject({ reason: "reply_check_error" });
    });

    it("the reply check runs with no transaction lock held and nothing claimed", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      const seen: { advisory: number; sending: number; rowLocked: boolean }[] = [];
      f.state.reply = async (): Promise<ThreadReplyState> => {
        const [{ n }] = await q<{ n: number }>("select count(*)::int as n from pg_locks where locktype = 'advisory'");
        const [{ m }] = await q<{ m: number }>("select count(*)::int as m from messages where status = 'sending'");
        // The mailbox row is free: another session can lock it at once.
        const c = await pool.connect();
        let rowLocked = false;
        try {
          await c.query("begin");
          const got = await c.query("select 1 from mailboxes where id = $1 for update nowait", [mailboxId]).catch(() => null);
          rowLocked = got === null;
          await c.query("rollback");
        } finally {
          c.release();
        }
        seen.push({ advisory: n, sending: m, rowLocked });
        return "none";
      };
      const r = await runTick(deps(f.senderFor));
      expect(seen).toEqual([{ advisory: 0, sending: 0, rowLocked: false }]);
      expect(r.sent).toBe(1);
      expect((await msg(s.messageId)).status).toBe("sent");
    });
  });

  describe("reply check outcomes", () => {
    it("reply: contact and campaign contact replied, message cancelled, nothing sent or claimed; the chain ends", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.reply = "reply";
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(1);
      expect(f.calls).toHaveLength(0);
      expect(r).toMatchObject({ processed: 0, sent: 0, cancelled: 1 });
      expect(r.replyChecks.reply).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "replied", claimed_at: null, attempt: 0 });
      expect(await status("contacts", s.contactId)).toBe("replied");
      expect(await status("campaign_contacts", s.campaignContactId)).toBe("replied");
      expect(await events("message.claimed")).toHaveLength(0);
      const cancelled = await events("message.cancelled");
      expect(cancelled).toHaveLength(1);
      expect(cancelled[0].payload).toEqual({ error: "replied" });
      const replied = await events("contact.replied");
      expect(replied).toHaveLength(1);
      expect(JSON.stringify(replied[0].payload)).not.toContain("@");
      const mb = (await q("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
      expect(mb.next_send_at).toBeNull();
      // The materialiser does not queue the next step for a contact who replied.
      expect((await q<{ n: number }>("select enqueue_due_followups() as n"))[0].n).toBe(0);
    });

    it("bounce: contact and campaign contact bounced, message cancelled, nothing sent", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.reply = "bounce";
      const r = await runTick(deps(f.senderFor));
      expect(f.calls).toHaveLength(0);
      expect(r.cancelled).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "bounced", claimed_at: null });
      expect(await status("contacts", s.contactId)).toBe("bounced");
      expect(await status("campaign_contacts", s.campaignContactId)).toBe("bounced");
    });

    it("missing thread (404): cancelled thread_missing, the contact is not marked", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.reply = "missing";
      const r = await runTick(deps(f.senderFor));
      expect(f.calls).toHaveLength(0);
      expect(r.cancelled).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "thread_missing" });
      expect(await status("contacts", s.contactId)).toBe("contacted");
      expect(await status("campaign_contacts", s.campaignContactId)).toBe("active");
    });

    it.each(["error", "insufficient_scope"] as const)(
      "%s: deferred 15 min, never claimed, mailbox backs off 60 s, nothing sent",
      async (outcome) => {
        const s = await seedFollowup();
        const f = fakeSender();
        f.state.reply = outcome;
        const t0 = new Date();
        const r = await runTick(deps(f.senderFor, { now: () => t0 }));
        expect(f.calls).toHaveLength(0);
        expect(r).toMatchObject({ processed: 0, deferred: 1, sent: 0, cancelled: 0 });
        expect(r.replyChecks[outcome]).toBe(1);
        const m = await msg(s.messageId);
        expect(m).toMatchObject({ status: "queued", claimed_at: null, attempt: 0, reply_checked_at: null, error: null });
        // error: 15 min; insufficient_scope (no read access): 6 h. Mailbox-wide, see the final fix.
        const wait = outcome === "error" ? 15 * 60_000 : 6 * 60 * 60_000;
        expect((m.due_at as Date).getTime()).toBe(t0.getTime() + wait);
        expect(await events("message.claimed")).toHaveLength(0);
        const deferred = await events("message.deferred");
        expect(deferred).toHaveLength(1);
        expect(deferred[0].payload).toMatchObject({ reason: `reply_check_${outcome}` });
        expect(await status("contacts", s.contactId)).toBe("contacted");
        const mb = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
        expect(mb.next_send_at.getTime()).toBe(t0.getTime() + 60_000);
      },
    );

    it("a clear check retries prepare once; a second unchecked follow-up then waits for the next tick", async () => {
      const a = await seedFollowup();
      const b = await seedFollowup();
      await pool.query("update messages set due_at = now() - interval '2 minutes' where id = $1", [a.messageId]);
      const f = fakeSender();
      // While A is being checked it stops being due, so the retry claims B (never checked).
      f.state.reply = async (): Promise<ThreadReplyState> => {
        await pool.query("update messages set due_at = now() + interval '1 hour' where id = $1", [a.messageId]);
        return "none";
      };
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(1);
      expect(f.calls).toHaveLength(0);
      expect(r.skipped.reply_check_busy).toBe(1);
      expect(r.processed).toBe(0);
      expect(await msg(a.messageId)).toMatchObject({ status: "queued", claimed_at: null });
      expect((await msg(a.messageId)).reply_checked_at).toBeInstanceOf(Date);
      expect(await msg(b.messageId)).toMatchObject({ status: "queued", claimed_at: null, reply_checked_at: null });
      expect(await events("message.claimed")).toHaveLength(0);
    });
  });

  describe("fix round 1: failing mailboxes", () => {
    const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
    const SEND = "https://www.googleapis.com/auth/gmail.send";
    const connectOauth = async (id: string, scopes: string[]) => {
      await pool.query(
        "update mailboxes set auth_mode = 'oauth', oauth_status = 'connected', oauth_connected_at = now() where id = $1",
        [id],
      );
      await pool.query(
        `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
         values ($1, 'sub-1', 'v1.x.y.z', $3, $2)`,
        [id, ownerId, scopes],
      );
    };
    const nextSendAt = async (id: string) =>
      (await q<{ next_send_at: Date | null }>("select next_send_at from mailboxes where id = $1", [id]))[0].next_send_at;

    it("4 mailboxes whose checks error cannot starve a healthy one: it is checked and sent within 2 ticks", async () => {
      const bad: string[] = [];
      for (let i = 1; i <= 4; i++) bad.push(await createMailbox(ownerId, { email: `bad${i}@vigor.test` }));
      // The healthy mailbox sorts last (non-null next_send_at), so tick 1's 4 check slots go to the bad ones.
      await pool.query("update mailboxes set next_send_at = now() - interval '1 minute' where id = $1", [mailboxId]);
      const healthy = await seedFollowup();
      for (const mb of bad) await seedFollowup({ mailbox: mb });
      const f = fakeSender();
      f.state.reply = (_t, mailbox) => (mailbox === mailboxEmail ? "none" : "error");

      const t1 = new Date();
      const r1 = await runTick(deps(f.senderFor, { now: () => t1 }));
      expect(r1.replyChecks.error).toBe(4);
      expect(r1.skipped.reply_check_budget).toBe(1);
      expect((await msg(healthy.messageId)).status).toBe("queued");
      // Each failing mailbox backs off 60 s.
      for (const mb of bad) expect((await nextSendAt(mb))!.getTime()).toBe(t1.getTime() + 60_000);

      const r2 = await runTick(deps(f.senderFor, { now: () => new Date(t1.getTime() + 5_000) }));
      expect(r2.skipped.gap).toBe(4);
      expect(r2.sent).toBe(1);
      expect((await msg(healthy.messageId)).status).toBe("sent");
      expect(f.checks.filter((c) => c.mailbox === mailboxEmail)).toHaveLength(1);
      expect(f.calls.map((c) => c.mailbox)).toEqual([mailboxEmail]);
    });

    it("the back-off never moves a mailbox's later next_send_at earlier", async () => {
      await seedFollowup();
      const later = new Date(Date.now() + 10 * 60_000);
      const f = fakeSender();
      f.state.reply = async (): Promise<ThreadReplyState> => {
        // Another tick reserved a later time while the check ran.
        await pool.query("update mailboxes set next_send_at = $2 where id = $1", [mailboxId, later]);
        return "error";
      };
      await runTick(deps(f.senderFor));
      expect((await nextSendAt(mailboxId))!.getTime()).toBe(later.getTime());
    });

    it("auth: the mailbox is parked for reconnect with the code; the follow-up stays queued and untouched", async () => {
      await connectOauth(mailboxId, ["openid", "email", SEND, READONLY]);
      const s = await seedFollowup();
      const before = await msg(s.messageId);
      const f = fakeSender();
      f.state.reply = { outcome: "auth", oauthError: "invalid_grant" };
      const r = await runTick(deps(f.senderFor));
      expect(r.replyChecks.auth).toBe(1);
      expect(r).toMatchObject({ sent: 0, cancelled: 0, deferred: 0, processed: 0 });
      expect(f.calls).toHaveLength(0);
      const m = await msg(s.messageId);
      expect(m).toMatchObject({ status: "queued", claimed_at: null, attempt: 0, error: null, reply_checked_at: null });
      expect((m.due_at as Date).getTime()).toBe((before.due_at as Date).getTime());
      const [mb] = await q<{ oauth_status: string; oauth_error: string }>(
        "select oauth_status, oauth_error from mailboxes where id = $1",
        [mailboxId],
      );
      expect(mb).toEqual({ oauth_status: "needs_reconnect", oauth_error: "invalid_grant" });
      const ev = await events("mailbox.needs_reconnect");
      expect(ev).toHaveLength(1);
      expect(ev[0].payload).toEqual({ oauth_error: "invalid_grant" });
      // Parked: the next tick does not touch the mailbox; after a reconnect the follow-up goes.
      const r2 = await runTick(deps(f.senderFor));
      expect(r2.skipped.not_connected).toBe(1);
      await pool.query("update mailboxes set oauth_status = 'connected', oauth_error = null where id = $1", [mailboxId]);
      f.state.reply = "none";
      const r3 = await runTick(deps(f.senderFor));
      expect(r3.sent).toBe(1);
      expect((await msg(s.messageId)).status).toBe("sent");
    });

    it("insufficient_scope while the stored grant lists readonly: the stored scopes drop it, so no more follow-ups are queued", async () => {
      await connectOauth(mailboxId, ["openid", "email", SEND, READONLY]);
      await seedFollowup();
      const f = fakeSender();
      f.state.reply = "insufficient_scope";
      const r = await runTick(deps(f.senderFor));
      expect(r.deferred).toBe(1);
      const [tok] = await q<{ scopes: string[] }>("select scopes from private.mailbox_oauth_tokens where mailbox_id = $1", [
        mailboxId,
      ]);
      expect(tok.scopes).toEqual(["openid", "email", SEND]);
      const ev = await events("mailbox.scope_revoked");
      expect(ev).toHaveLength(1);
      expect(ev[0].payload).toEqual({ scope: READONLY });

      // A second chain due for its next step: not queued without readonly, queued once it is back.
      const b = await seedFollowup();
      await pool.query("delete from messages where id = $1", [b.messageId]);
      expect((await q<{ n: number }>("select enqueue_due_followups() as n"))[0].n).toBe(0);
      await pool.query("update private.mailbox_oauth_tokens set scopes = scopes || $2::text where mailbox_id = $1", [
        mailboxId,
        READONLY,
      ]);
      expect((await q<{ n: number }>("select enqueue_due_followups() as n"))[0].n).toBe(1);
    });

    it("auth insufficient_scope (refresh lacks gmail.send): parked for reconnect, stored readonly kept", async () => {
      await connectOauth(mailboxId, ["openid", "email", SEND, READONLY]);
      const s = await seedFollowup();
      const f = fakeSender();
      f.state.reply = { outcome: "auth", oauthError: "insufficient_scope" };
      const r = await runTick(deps(f.senderFor));
      expect(r.replyChecks.auth).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null });
      const [mb] = await q<{ oauth_status: string; oauth_error: string }>(
        "select oauth_status, oauth_error from mailboxes where id = $1",
        [mailboxId],
      );
      expect(mb).toEqual({ oauth_status: "needs_reconnect", oauth_error: "insufficient_scope" });
      const [tok] = await q<{ scopes: string[] }>("select scopes from private.mailbox_oauth_tokens where mailbox_id = $1", [
        mailboxId,
      ]);
      expect(tok.scopes).toContain(READONLY);
      expect(await events("mailbox.scope_revoked")).toHaveLength(0);
    });

    it("final fix: no readonly and 20 queued follow-ups: first emails still go out, follow-ups wait 6 h", async () => {
      await connectOauth(mailboxId, ["openid", "email", SEND]);
      const fus = [];
      for (let i = 0; i < 20; i++) fus.push(await seedFollowup());
      const first1 = await seed();
      const first2 = await seed();
      const f = fakeSender();
      const t0 = new Date();
      const r1 = await runTick(deps(f.senderFor, { now: () => t0, rng: () => 0 }));
      expect(r1.sent).toBe(1);
      expect(r1.deferred).toBe(20);
      expect(f.checks).toHaveLength(0);
      const r2 = await runTick(deps(f.senderFor, { now: () => new Date(t0.getTime() + 31_000), rng: () => 0 }));
      expect(r2.sent).toBe(1);
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(2);
      expect([(await msg(first1.messageId)).status, (await msg(first2.messageId)).status]).toEqual(["sent", "sent"]);
      for (const fu of fus) {
        const m = await msg(fu.messageId);
        expect(m).toMatchObject({ status: "queued", claimed_at: null, attempt: 0 });
        expect((m.due_at as Date).getTime()).toBe(t0.getTime() + 6 * 60 * 60_000);
      }
      const paused = await events("mailbox.followups_paused");
      expect(paused).toHaveLength(1);
      expect(paused[0].payload).toMatchObject({ reason: "insufficient_scope", deferred: 20 });
      // No back-off for this (no Gmail call was made): the gap is the ordinary send gap.
      expect((await nextSendAt(mailboxId))!.getTime()).toBe(t0.getTime() + 31_000 + 25_000);

      // Reconnect with read access: the follow-ups are due again within 6 h and then checked.
      await pool.query("update private.mailbox_oauth_tokens set scopes = scopes || $2::text where mailbox_id = $1", [
        mailboxId,
        READONLY,
      ]);
      await pool.query("update mailboxes set next_send_at = null where id = $1", [mailboxId]);
      const later = new Date(t0.getTime() + 6 * 60 * 60_000 + 1_000);
      await pool.query("update messages set due_at = now() - interval '1 minute' where id = $1", [fus[0].messageId]);
      const r3 = await runTick(deps(f.senderFor, { now: () => later }));
      expect(f.checks).toHaveLength(1);
      expect(r3.sent).toBe(1);
    });

    it("final fix: a reply-check error defers every queued follow-up of the mailbox 15 min, so a first email goes next", async () => {
      const a = await seedFollowup();
      const b = await seedFollowup();
      const first = await seed();
      const f = fakeSender();
      f.state.reply = "error";
      const t0 = new Date();
      const r1 = await runTick(deps(f.senderFor, { now: () => t0 }));
      expect(r1.deferred).toBe(2);
      expect(f.checks).toHaveLength(1);
      for (const id of [a.messageId, b.messageId]) {
        expect(((await msg(id)).due_at as Date).getTime()).toBe(t0.getTime() + 15 * 60_000);
      }
      // After the 60 s back-off the first email is claimed, not another follow-up.
      const r2 = await runTick(deps(f.senderFor, { now: () => new Date(t0.getTime() + 61_000) }));
      expect(r2.sent).toBe(1);
      expect(f.checks).toHaveLength(1);
      expect((await msg(first.messageId)).status).toBe("sent");
    });

    it("the scope fix does not touch a grant from a newer connect", async () => {
      await connectOauth(mailboxId, ["openid", "email", SEND, READONLY]);
      await seedFollowup();
      const f = fakeSender();
      f.state.reply = async (): Promise<ThreadReplyState> => {
        // The rep reconnects while the check runs.
        await pool.query("update mailboxes set oauth_connected_at = now() + interval '1 second' where id = $1", [mailboxId]);
        return "insufficient_scope";
      };
      await runTick(deps(f.senderFor));
      const [tok] = await q<{ scopes: string[] }>("select scopes from private.mailbox_oauth_tokens where mailbox_id = $1", [
        mailboxId,
      ]);
      expect(tok.scopes).toContain(READONLY);
    });
  });

  describe("send-time re-checks still apply (no Gmail call)", () => {
    it("suppressed contact: cancelled, not checked", async () => {
      const s = await seedFollowup();
      await pool.query("insert into suppressions (kind, value, reason) values ('email', $1, 'unsubscribe')", [s.email]);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "suppressed:email" });
    });

    it("unsubscribed contact: cancelled, not checked", async () => {
      const s = await seedFollowup();
      await pool.query("update contacts set status = 'unsubscribed' where id = $1", [s.contactId]);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "contact_status:unsubscribed" });
    });

    it("paused campaign: not claimed, not checked, stays queued", async () => {
      const s = await seedFollowup();
      await pool.query("update campaigns set status = 'paused' where id = $1", [s.campaignId]);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(r.skipped.empty).toBe(1);
      expect((await msg(s.messageId)).status).toBe("queued");
    });

    it("outside the send window: deferred to the window, not checked", async () => {
      const now = new Date();
      const s = await seedFollowup();
      const today = now.getUTCDay() === 0 ? 7 : now.getUTCDay();
      await pool.query("update campaigns set send_days = $2 where id = $1", [s.campaignId, ALL_DAYS.filter((d) => d !== today)]);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { now: () => now }));
      expect(f.checks).toHaveLength(0);
      expect(r.deferred).toBe(1);
      expect((await events("message.deferred"))[0].payload).toMatchObject({ reason: "window" });
    });

    it("race_newer_touch: another row touched the contact after our first touch: cancelled, not checked", async () => {
      const s = await seedFollowup();
      const other = await seed();
      await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [other.campaignContactId, s.contactId]);
      await pool.query(
        "update messages set status = 'sent', claimed_at = now() - interval '1 day', sent_at = now() - interval '1 day' where id = $1",
        [other.messageId],
      );
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(r.cancelled).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "race_newer_touch" });
    });

    it("a touch from another row before our first touch does not stop the chain", async () => {
      const s = await seedFollowup();
      const other = await seed();
      await pool.query("update campaign_contacts set contact_id = $2 where id = $1", [other.campaignContactId, s.contactId]);
      await pool.query(
        "update messages set status = 'sent', claimed_at = now() - interval '20 days', sent_at = now() - interval '20 days' where id = $1",
        [other.messageId],
      );
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(r.sent).toBe(1);
      expect((await msg(s.messageId)).status).toBe("sent");
    });

    it.each(["unknown", "failed", "cancelled", "drafted"])(
      "a %s predecessor ends the chain: cancelled, not checked, never sent",
      async (prev) => {
        const s = await seedFollowup({ step: 2 });
        await pool.query("update messages set status = $2 where id = $1", [s.prior[0].id, prev]);
        const f = fakeSender();
        const r = await runTick(deps(f.senderFor));
        expect(f.checks).toHaveLength(0);
        expect(f.calls).toHaveLength(0);
        expect(r.cancelled).toBe(1);
        expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: `predecessor_status:${prev}` });
      },
    );

    it("an unknown first touch ends the chain", async () => {
      const s = await seedFollowup();
      await pool.query("update messages set status = 'unknown' where id = $1", [s.s0]);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "predecessor_status:unknown" });
    });

    it("step_removed: the follow-up's step no longer exists (engine backstop)", async () => {
      const s = await seedFollowup({ delays: [1] });
      // The 0013 triggers would cancel the row themselves; bypass them to reach the engine's check.
      await pool.query("alter table campaign_steps disable trigger campaign_steps_guard");
      await pool.query("alter table campaign_steps disable trigger campaign_steps_shape");
      try {
        await pool.query("delete from campaign_steps where campaign_id = $1 and step_no = 1", [s.campaignId]);
      } finally {
        await pool.query("alter table campaign_steps enable trigger campaign_steps_guard");
        await pool.query("alter table campaign_steps enable trigger campaign_steps_shape");
      }
      expect((await msg(s.messageId)).status).toBe("queued");
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(r.cancelled).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "step_removed" });
    });

    it("a longer step delay than the row was queued with: deferred to the recomputed due time", async () => {
      const s = await seedFollowup({ delays: [1] });
      await pool.query("update campaign_steps set delay_days = 12 where campaign_id = $1 and step_no = 1", [s.campaignId]);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(r.deferred).toBe(1);
      const m = await msg(s.messageId);
      expect(m).toMatchObject({ status: "queued", claimed_at: null });
      expect((m.due_at as Date).getTime()).toBe(s.s0Sent.getTime() + 12 * DAY);
      expect((await events("message.deferred"))[0].payload).toMatchObject({ reason: "followup_not_due" });
    });

    it("the 24 h floor after the previous follow-up: deferred, never sent back to back", async () => {
      const s = await seedFollowup({ step: 2, delays: [1, 2] });
      const prevSent = new Date(Date.now() - 60 * 60_000);
      await pool.query("update messages set sent_at = $2 where id = $1", [s.prior[0].id, prevSent]);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.calls).toHaveLength(0);
      expect(r.deferred).toBe(1);
      expect(((await msg(s.messageId)).due_at as Date).getTime()).toBe(prevSent.getTime() + DAY);
    });

    it("a follow-up template with attachments fails closed (followup_attachments), nothing fetched or checked", async () => {
      const s = await seedFollowup();
      const bytes = Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(100, 0x41)]);
      const hash = createHash("sha256").update(bytes).digest("hex");
      await pool.query("delete from template_attachments; delete from attachment_blobs");
      await pool.query("alter table template_attachments disable trigger template_attachments_guard");
      try {
        await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, $2, 'application/pdf')", [hash, bytes.length]);
        await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [
          s.templateId,
          hash,
        ]);
      } finally {
        await pool.query("alter table template_attachments enable trigger template_attachments_guard");
      }
      const get = vi.fn(async () => bytes);
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { attachments: { get } }));
      expect(get).not.toHaveBeenCalled();
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(r.failed).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "failed", error: "followup_attachments" });
    });

    it("step 0 went out from another mailbox: its thread id means nothing here, cancelled", async () => {
      const s = await seedFollowup();
      const other = await createMailbox(ownerId, { email: "old@vigor.test" });
      await pool.query("update messages set mailbox_id = $2 where id = $1", [s.s0, other]);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "thread_mailbox_changed" });
    });

    it("a campaign switched to draft mode: the follow-up is cancelled, never drafted", async () => {
      const s = await seedFollowup();
      await pool.query("update campaigns set mode = 'draft' where id = $1", [s.campaignId]);
      const f = fakeSender();
      await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(await msg(s.messageId)).toMatchObject({ status: "cancelled", error: "followup_draft_mode" });
    });
  });

  describe("caps, warm-up, domain cap and gap", () => {
    it("a follow-up counts toward the mailbox cap and reserves the 25-30 s gap", async () => {
      const a = await seedFollowup();
      const b = await seedFollowup();
      const f = fakeSender();
      const t0 = new Date();
      const r1 = await runTick(deps(f.senderFor, { now: () => t0, rng: () => 0 }));
      expect(r1.sent).toBe(1);
      expect((await q<{ n: number }>("select sent_today($1, 'UTC') as n", [mailboxId]))[0].n).toBe(1);
      const next = (await q<{ next_send_at: Date }>("select next_send_at from mailboxes where id = $1", [mailboxId]))[0];
      expect(next.next_send_at.getTime()).toBe(t0.getTime() + 25_000);

      const r2 = await runTick(deps(f.senderFor, { now: () => new Date(t0.getTime() + 10_000) }));
      expect(r2.skipped.gap).toBe(1);
      // After the gap, a cap of 1 is already used by the follow-up.
      await pool.query("update mailboxes set max_daily = 1 where id = $1", [mailboxId]);
      const r3 = await runTick(deps(f.senderFor, { now: () => new Date(t0.getTime() + 31_000) }));
      expect(r3.skipped.cap).toBe(1);
      expect(f.checks).toHaveLength(1);
      expect(f.calls).toHaveLength(1);
      const statuses = [(await msg(a.messageId)).status, (await msg(b.messageId)).status].sort();
      expect(statuses).toEqual(["queued", "sent"]);
    });

    it("the warm-up ramp caps follow-ups (day 1 = 20)", async () => {
      await pool.query("update mailboxes set status = 'warming', warmup_started_on = current_date where id = $1", [mailboxId]);
      for (let i = 0; i < 20; i++) {
        const done = await seed();
        await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
      }
      const s = await seedFollowup();
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(r.skipped.cap).toBe(1);
      expect(f.checks).toHaveLength(0);
      expect((await msg(s.messageId)).status).toBe("queued");
    });

    it("the domain cap stops follow-ups", async () => {
      const other = await createMailbox(ownerId, { email: "other@vigor.test" });
      const done = await seed({ mailbox: other });
      await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [done.messageId]);
      const s = await seedFollowup();
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { env: { ...ENV, DOMAIN_DAILY_CAP: "1" } }));
      expect(r.skipped.domain_cap).toBeGreaterThanOrEqual(1);
      expect(f.checks).toHaveLength(0);
      expect((await msg(s.messageId)).status).toBe("queued");
    });
  });

  describe("reply check budget", () => {
    it("near the deadline (under 3 s + the send budget left) the check is skipped: deadline, nothing touched", async () => {
      const s = await seedFollowup();
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor, { budgetMs: 40_000 }));
      expect(f.checks).toHaveLength(0);
      expect(f.calls).toHaveLength(0);
      expect(r.skipped.deadline).toBe(1);
      expect(await msg(s.messageId)).toMatchObject({ status: "queued", claimed_at: null, attempt: 0, reply_checked_at: null });
      expect(await events("message.claimed")).toHaveLength(0);
    });

    it("at most 4 reply checks per tick; the 5th mailbox waits (reply_check_budget)", async () => {
      const ids = [mailboxId];
      for (let i = 2; i <= 5; i++) ids.push(await createMailbox(ownerId, { email: `rep${i}@vigor.test` }));
      const seeded = [];
      for (const mb of ids) seeded.push(await seedFollowup({ mailbox: mb }));
      const f = fakeSender();
      const r = await runTick(deps(f.senderFor));
      expect(f.checks).toHaveLength(4);
      expect(r.sent).toBe(4);
      expect(r.skipped.reply_check_budget).toBe(1);
      const statuses = await Promise.all(seeded.map(async (s) => (await msg(s.messageId)).status));
      expect(statuses.filter((x) => x === "sent")).toHaveLength(4);
      expect(statuses.filter((x) => x === "queued")).toHaveLength(1);
    });
  });

  it("SENDING_ENABLED=false: dry run only, no Gmail call, still in step 0's thread", async () => {
    const s = await seedFollowup();
    const gmailSpy = vi.spyOn(google, "gmail");
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const env = { ...ENV, SENDING_ENABLED: "false" };
    try {
      const r = await runTick(deps((mb) => senderFromEnv(mb, new Set([mb]), env), { env }));
      expect(r.sent).toBe(1);
      expect(r.replyChecks.none).toBe(1);
      expect(gmailSpy).not.toHaveBeenCalled();
    } finally {
      gmailSpy.mockRestore();
      info.mockRestore();
    }
    expect(await msg(s.messageId)).toMatchObject({ status: "sent", gmail_thread_id: "th_s0" });
    expect((await events("message.sent"))[0].payload).toMatchObject({ dry_run: true });
  });
});

describe("runTick: CC and BCC (owner request 2026-12-15)", () => {
  const stamp = (ccId: string, cc: string[] | null, bcc: string[] | null) =>
    pool.query("update campaign_contacts set cc = $2, bcc = $3 where id = $1", [ccId, cc, bcc]);

  it("sends with the round's Cc and Bcc headers (Bcc kept for Gmail to deliver)", async () => {
    const s = await seed();
    await stamp(s.campaignContactId, ["sam@vigor.test", "lee@vigor.test"], ["crm@logs.example.com"]);
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r).toMatchObject({ sent: 1, failed: 0 });
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain(`To: ${s.email}`);
    expect(mime).toContain("Cc: sam@vigor.test, lee@vigor.test");
    expect(mime).toContain("Bcc: crm@logs.example.com");
    expect(await events("message.copies_suppressed")).toHaveLength(0);
  });

  it("Gmail drafts carry them too", async () => {
    const s = await seed({ mode: "draft" });
    await stamp(s.campaignContactId, ["sam@vigor.test"], ["crm@logs.example.com"]);
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(f.calls[0].kind).toBe("draft");
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain("Cc: sam@vigor.test");
    expect(mime).toContain("Bcc: crm@logs.example.com");
  });

  it("no CC or BCC: unstamped rows (drafts, older rows) and empty lists send to the contact only", async () => {
    const s = await seed();
    const f = fakeSender();
    await runTick(deps(f.senderFor));
    expect(decodeMime(f.calls[0].raw)).not.toMatch(/^(Cc|Bcc):/im);
    await stamp(s.campaignContactId, [], []);
    expect((await q("select cc, bcc from campaign_contacts where id = $1", [s.campaignContactId]))[0]).toEqual({ cc: [], bcc: [] });
  });

  it("leaves out suppressed addresses (address or parent domain) and the contact's own; the email still goes", async () => {
    const s = await seed();
    await stamp(s.campaignContactId, ["sam@vigor.test", s.email], ["crm@eu.logs.example.com", "gone@vigor.test"]);
    await pool.query(
      "insert into suppressions (kind, value, reason) values ('domain', 'logs.example.com', 'manual'), ('email', 'gone@vigor.test', 'manual')",
    );
    const f = fakeSender();
    const r = await runTick(deps(f.senderFor));
    expect(r).toMatchObject({ sent: 1, cancelled: 0 });
    const mime = decodeMime(f.calls[0].raw);
    expect(mime).toContain("Cc: sam@vigor.test");
    expect(mime).not.toMatch(/^Bcc:/im);
    expect(mime.match(new RegExp(s.email.replace(/[.]/g, "\\."), "g"))).toHaveLength(1); // To only
    const ev = await events("message.copies_suppressed");
    expect(ev.map((e) => e.payload)).toEqual([{ dropped: 2 }]);
    expect(JSON.stringify(ev)).not.toContain("@");
  });
});
