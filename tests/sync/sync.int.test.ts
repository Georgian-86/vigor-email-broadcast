import { readFileSync } from "node:fs";
import path from "node:path";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ReaderAuthError, ReaderError, type InboundMessage, type MailboxReader } from "@/lib/gmail/reader";
import { runSync, type SyncDeps } from "@/lib/sync/sync";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

const ENV = { ALLOWED_DOMAIN: "vigor.test" };
const dsn = (name: string) => readFileSync(path.join(__dirname, "../fixtures/dsn", name), "utf8").replace(/\n/g, "\r\n");

let pool: Pool;
let ownerId: string;
let mailboxId: string;
const MAILBOX = "rita@vigor.test";

interface FakeMsg {
  id: string;
  threadId: string;
  from: string;
  subject?: string;
  headers?: Record<string, string>;
  text?: string;
  raw?: string;
}

/** In-memory mailbox. `list` routes the three sync queries the way Gmail would. */
function fakeReader(msgs: FakeMsg[], opts: { truncated?: boolean } = {}) {
  const queries: string[] = [];
  let gets = 0;
  const find = (id: string) => {
    const m = msgs.find((x) => x.id === id);
    if (!m) throw new Error("no such message");
    return m;
  };
  const asInbound = (m: FakeMsg, text: string): InboundMessage => ({
    id: m.id,
    threadId: m.threadId,
    headers: { from: m.from, ...(m.subject ? { subject: m.subject } : {}), ...(m.headers ?? {}) },
    text,
  });
  const reader: MailboxReader = {
    async list(q) {
      queries.push(q);
      const daemon = (m: FakeMsg) => /mailer-daemon|postmaster/i.test(m.from);
      const pick = q.startsWith("from:(mailer-daemon")
        ? msgs.filter(daemon)
        : q.startsWith("subject:unsubscribe")
          ? msgs.filter((m) => /unsubscribe/i.test(m.subject ?? ""))
          : msgs;
      return { refs: pick.map((m) => ({ id: m.id, threadId: m.threadId })), truncated: Boolean(opts.truncated) };
    },
    async metadata(id) {
      gets++;
      return asInbound(find(id), "");
    },
    async full(id) {
      gets++;
      const m = find(id);
      return asInbound(m, m.text ?? "");
    },
    async raw(id) {
      gets++;
      return find(id).raw ?? "";
    },
  };
  return { reader, queries, gets: () => gets };
}

const deps = (reader: MailboxReader, over: Partial<SyncDeps> = {}): SyncDeps => ({
  readerFor: () => reader,
  now: () => new Date(),
  env: ENV,
  ...over,
});

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

/** A contact we emailed: message sent in thread `thread`, plus a queued follow-up row (step 1). */
async function sentTo(opts: { thread?: string; email?: string; mailbox?: string } = {}) {
  const c = await createCampaignWithMessage({ ownerId, mailboxId: opts.mailbox ?? mailboxId });
  if (opts.email) await pool.query("update contacts set email = $2 where id = $1", [c.contactId, opts.email]);
  await pool.query(
    `update messages set status = 'sent', sent_at = now() - interval '1 hour', gmail_message_id = 'gm-' || id,
       gmail_thread_id = $2 where id = $1`,
    [c.messageId, opts.thread ?? `th-${c.messageId}`],
  );
  await pool.query("update contacts set status = 'contacted' where id = $1", [c.contactId]);
  const followUp = (
    await q<{ id: string }>(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 1, $2, now() + interval '3 days') returning id",
      [c.campaignContactId, opts.mailbox ?? mailboxId],
    )
  )[0].id;
  const email = (await q<{ email: string }>("select email from contacts where id = $1", [c.contactId]))[0].email;
  return { ...c, email, followUp, thread: opts.thread ?? `th-${c.messageId}` };
}

const contact = async (id: string) => (await q<{ status: string }>("select status from contacts where id = $1", [id]))[0].status;
const cc = async (id: string) => (await q<{ status: string }>("select status from campaign_contacts where id = $1", [id]))[0].status;
const message = async (id: string) =>
  (await q<{ status: string; error: string | null; bounced_at: Date | null }>("select status, error, bounced_at from messages where id = $1", [id]))[0];
const events = (type: string) => q<{ entity_id: string; payload: Record<string, unknown> }>("select entity_id, payload from events where type = $1", [type]);
const mailbox = async () =>
  (
    await q<{ status: string; paused_reason: string | null; last_synced_at: Date | null; sync_error: string | null; sync_lease_until: Date | null; oauth_status: string | null }>(
      "select status, paused_reason, last_synced_at, sync_error, sync_lease_until, oauth_status from mailboxes where id = $1",
      [mailboxId],
    )
  )[0];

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
    `delete from sync_processed; delete from events; delete from suppressions; delete from messages; delete from campaign_contacts;
     delete from campaign_steps; delete from templates; delete from campaigns; delete from contacts;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  ownerId = await createUser("rep@vigor.test");
  mailboxId = await createMailbox(ownerId, { email: MAILBOX });
});

describe("replies", () => {
  it("a human reply in our thread marks replied and cancels queued steps", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: `Asha <${s.email}>`, subject: "Re: Quick question", text: "Sure, Tuesday works." }]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ replies: 1, synced: 1 });
    expect(await contact(s.contactId)).toBe("replied");
    expect(await cc(s.campaignContactId)).toBe("replied");
    expect(await message(s.followUp)).toMatchObject({ status: "cancelled", error: "replied" });
    expect((await message(s.messageId)).status).toBe("sent");
    const ev = await events("contact.replied");
    expect(ev).toEqual([{ entity_id: s.contactId, payload: { mailbox_id: mailboxId, message_id: s.messageId } }]);
    expect(JSON.stringify(ev)).not.toContain("@");
  });

  it("a positive reply quoting our footer does not unsubscribe", async () => {
    const s = await sentTo();
    const text = "Yes, let's talk.\n\nOn Mon, Dec 7, 2026 Rita <rita@vigor.test> wrote:\n> If you'd rather not hear from me, unsubscribe here: https://x.test/u/a";
    await runSync(deps(fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text }]).reader));
    expect(await contact(s.contactId)).toBe("replied");
    expect(await q("select 1 from suppressions")).toHaveLength(0);
  });

  it("'please unsubscribe me' in a reply suppresses the contact", async () => {
    const s = await sentTo();
    const r = await runSync(deps(fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "Please unsubscribe me." }]).reader));
    expect(r.unsubscribes).toBe(1);
    expect(await contact(s.contactId)).toBe("unsubscribed");
    expect(await q("select kind, value, reason from suppressions")).toEqual([{ kind: "email", value: s.email, reason: "unsubscribe" }]);
    expect(await cc(s.campaignContactId)).toBe("replied");
  });

  it("'not interested' is flagged only", async () => {
    const s = await sentTo();
    const r = await runSync(deps(fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "Not interested, thanks." }]).reader));
    expect(r.flagged).toBe(1);
    expect(await contact(s.contactId)).toBe("replied");
    expect((await events("reply.flagged"))[0].payload).toEqual({ keyword: "not_interested", mailbox_id: mailboxId });
  });

  it("an out-of-office reply changes nothing but is not fetched again", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "ooo", threadId: s.thread, from: s.email, subject: "Automatic reply: Quick question", headers: { "auto-submitted": "auto-replied" } }]);
    let r = await runSync(deps(f.reader));
    expect(r.autoReplies).toBe(1);
    expect(await contact(s.contactId)).toBe("contacted");
    expect((await message(s.followUp)).status).toBe("queued");
    r = await runSync(deps(f.reader));
    expect(r.autoReplies).toBe(0);
    expect(f.gets()).toBe(1);
  });

  it("mail in threads we did not start is never fetched", async () => {
    await sentTo();
    const f = fakeReader([{ id: "x", threadId: "someone-elses-thread", from: "boss@acme.com", text: "unsubscribe" }]);
    const r = await runSync(deps(f.reader));
    expect(r.replies).toBe(0);
    expect(f.gets()).toBe(0);
  });

  it("is idempotent: a second run does not double-count or re-audit", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "Sounds good" }]);
    await runSync(deps(f.reader));
    const r = await runSync(deps(f.reader));
    expect(r.replies).toBe(0);
    expect(await events("contact.replied")).toHaveLength(1);
  });

  it("a reply never downgrades an unsubscribed contact", async () => {
    const s = await sentTo();
    await pool.query("update contacts set status = 'unsubscribed' where id = $1", [s.contactId]);
    await runSync(deps(fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "hi" }]).reader));
    expect(await contact(s.contactId)).toBe("unsubscribed");
  });
});

describe("bounces", () => {
  async function bounceFor(s: Awaited<ReturnType<typeof sentTo>>, file = "gmail-hard.eml") {
    return dsn(file).replaceAll("nobody@example.org", s.email).replace("0f8fad5b-d9cb-469f-a165-70867728950e", s.messageId);
  }

  it("hard bounce matched by our Message-ID: bounced_at, suppression, statuses, queued steps cancelled", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "b1", threadId: "other-thread", from: "mailer-daemon@googlemail.com", raw: await bounceFor(s) }]);
    const r = await runSync(deps(f.reader));
    expect(r.hardBounces).toBe(1);
    expect((await message(s.messageId)).bounced_at).not.toBeNull();
    expect(await contact(s.contactId)).toBe("bounced");
    expect(await cc(s.campaignContactId)).toBe("bounced");
    expect(await message(s.followUp)).toMatchObject({ status: "cancelled", error: "bounced" });
    expect(await q("select kind, value, reason from suppressions")).toEqual([{ kind: "email", value: s.email, reason: "bounce" }]);
    expect(JSON.stringify(await events("contact.bounced"))).not.toContain("@");
  });

  it("bounce notice in the original thread is handled once, by the bounce pass, never as a reply", async () => {
    const s = await sentTo();
    const raw = (await bounceFor(s)).replace(s.messageId, "00000000-0000-4000-8000-000000000000");
    const f = fakeReader([{ id: "b1", threadId: s.thread, from: "Mail Delivery Subsystem <mailer-daemon@googlemail.com>", raw }]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ hardBounces: 1, replies: 0 });
    expect(await contact(s.contactId)).toBe("bounced");
  });

  it("a delivery notice the bounce query missed is still never taken as a reply", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "b1", threadId: s.thread, from: "MAILER-DAEMON@mx.example.net", text: "unsubscribe" }]);
    const blind: MailboxReader = { ...f.reader, list: async (qs, max) => (qs.startsWith("from:(") ? { refs: [], truncated: false } : f.reader.list(qs, max)) };
    const r = await runSync(deps(blind));
    expect(r.replies).toBe(0);
    expect(await contact(s.contactId)).toBe("contacted");
  });

  it("matched by recipient only (no id, other thread) within 30 days", async () => {
    const s = await sentTo({ email: "gone@contoso.com" });
    const f = fakeReader([{ id: "b1", threadId: "t-x", from: "postmaster@contoso.com", raw: dsn("outlook-ndr.eml") }]);
    expect((await runSync(deps(f.reader))).hardBounces).toBe(1);
    expect(await contact(s.contactId)).toBe("bounced");
  });

  it("a DSN naming someone we did not write to changes nothing", async () => {
    const s = await sentTo();
    const raw = dsn("gmail-hard.eml").replace("0f8fad5b-d9cb-469f-a165-70867728950e", s.messageId); // recipient != contact
    const r = await runSync(deps(fakeReader([{ id: "b1", threadId: "t", from: "mailer-daemon@googlemail.com", raw }]).reader));
    expect(r).toMatchObject({ hardBounces: 0, ignored: 1 });
    expect(await contact(s.contactId)).toBe("contacted");
    expect(await events("bounce.unmatched")).toHaveLength(1);
  });

  it("soft bounce: event only", async () => {
    const s = await sentTo();
    const raw = dsn("gmail-delay.eml").replaceAll("slow@example.org", s.email);
    const r = await runSync(deps(fakeReader([{ id: "b1", threadId: "t", from: "mailer-daemon@googlemail.com", raw }]).reader));
    expect(r.softBounces).toBe(1);
    expect(await contact(s.contactId)).toBe("contacted");
    expect(await q("select 1 from suppressions")).toHaveLength(0);
  });

  it("unparsable notice: bounce.unparsed, no action", async () => {
    const s = await sentTo();
    const r = await runSync(deps(fakeReader([{ id: "b1", threadId: s.thread, from: "mailer-daemon@x.test", raw: "From: mailer-daemon@x.test\r\nSubject: hi\r\n\r\n?" }]).reader));
    expect(r.unparsed).toBe(1);
    expect(await contact(s.contactId)).toBe("contacted");
  });

  it("a bounce never overwrites an unsubscribed contact", async () => {
    const s = await sentTo();
    await pool.query("update contacts set status = 'unsubscribed' where id = $1", [s.contactId]);
    await runSync(deps(fakeReader([{ id: "b1", threadId: "t", from: "mailer-daemon@googlemail.com", raw: await bounceFor(s) }]).reader));
    expect(await contact(s.contactId)).toBe("unsubscribed");
  });
});

describe("mailto unsubscribe requests", () => {
  it("from a contact this mailbox emailed: unsubscribed", async () => {
    const s = await sentTo();
    const r = await runSync(deps(fakeReader([{ id: "u1", threadId: "new", from: s.email, subject: "unsubscribe" }]).reader));
    expect(r.unsubscribes).toBe(1);
    expect(await contact(s.contactId)).toBe("unsubscribed");
  });

  it("from a stranger, or a contact only another mailbox emailed: ignored", async () => {
    const other = await createMailbox(ownerId, { email: "other@vigor.test" });
    const s = await sentTo({ mailbox: other });
    const f = fakeReader([
      { id: "u1", threadId: "a", from: "stranger@else.test", subject: "unsubscribe" },
      { id: "u2", threadId: "b", from: s.email, subject: "unsubscribe" },
    ]);
    const r = await runSync(deps(f.reader, { readerFor: (e) => (e === MAILBOX ? f.reader : fakeReader([]).reader) }));
    expect(r.unsubscribes).toBe(0);
    expect(await contact(s.contactId)).toBe("contacted");
  });
});

describe("cursor, budget, lease and errors", () => {
  it("first run looks back 7 days; later runs from last_synced_at - 1 h", async () => {
    const now = new Date("2026-12-07T12:00:00Z");
    const f = fakeReader([]);
    await runSync(deps(f.reader, { now: () => now }));
    const sevenDays = Math.floor((now.getTime() - 7 * 86_400_000) / 1000);
    expect(f.queries[0]).toContain(`after:${sevenDays}`);
    expect((await mailbox()).last_synced_at?.toISOString()).toBe(now.toISOString());
    const later = new Date("2026-12-07T12:10:00Z");
    const g = fakeReader([]);
    await runSync(deps(g.reader, { now: () => later }));
    expect(g.queries[0]).toContain(`after:${Math.floor((now.getTime() - 3_600_000) / 1000)}`);
  });

  it("an exhausted get budget leaves last_synced_at unchanged; the next run finishes", async () => {
    const msgs = [] as FakeMsg[];
    for (let i = 0; i < 3; i++) {
      const s = await sentTo();
      msgs.push({ id: `r${i}`, threadId: s.thread, from: s.email, text: "hello" });
    }
    const f = fakeReader(msgs);
    let r = await runSync(deps(f.reader, { getBudget: 2 }));
    expect(r).toMatchObject({ replies: 2, incomplete: 1, synced: 0 });
    expect((await mailbox()).last_synced_at).toBeNull();
    r = await runSync(deps(f.reader, { getBudget: 2 }));
    expect(r).toMatchObject({ replies: 1, synced: 1 });
  });

  it("a held lease skips the mailbox; the lease is released after a run", async () => {
    await pool.query("update mailboxes set sync_lease_until = now() + interval '2 minutes' where id = $1", [mailboxId]);
    let r = await runSync(deps(fakeReader([]).reader));
    expect(r.skipped.leased).toBe(1);
    await pool.query("update mailboxes set sync_lease_until = now() - interval '1 second' where id = $1", [mailboxId]);
    r = await runSync(deps(fakeReader([]).reader));
    expect(r.synced).toBe(1);
    expect((await mailbox()).sync_lease_until).toBeNull();
  });

  it("a mailbox-scoped read failure parks an OAuth mailbox, records the code, and the run continues", async () => {
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'connected' where id = $1", [mailboxId]);
    await createMailbox(ownerId, { email: "second@vigor.test" });
    const broken: MailboxReader = {
      list: async () => {
        throw new ReaderAuthError("gmail_403", true);
      },
      metadata: async () => { throw new Error("unused"); },
      full: async () => { throw new Error("unused"); },
      raw: async () => { throw new Error("unused"); },
    };
    const r = await runSync(deps(broken, { readerFor: (e) => (e === MAILBOX ? broken : fakeReader([]).reader) }));
    expect(r).toMatchObject({ errored: 1, synced: 1 });
    expect(r.aborted).toBeUndefined();
    expect(await mailbox()).toMatchObject({ sync_error: "gmail_403", oauth_status: "needs_reconnect", last_synced_at: null, sync_lease_until: null });
  });

  it("an app-wide read failure (delegation) stops the run", async () => {
    await createMailbox(ownerId, { email: "second@vigor.test" });
    const broken: MailboxReader = {
      list: async () => {
        throw new ReaderAuthError("unauthorized_client", false);
      },
      metadata: async () => { throw new Error("unused"); },
      full: async () => { throw new Error("unused"); },
      raw: async () => { throw new Error("unused"); },
    };
    const r = await runSync(deps(broken));
    expect(r.aborted).toBe("auth");
    expect(r.errored).toBe(1);
  });

  it("refuses to run without ALLOWED_DOMAIN", async () => {
    expect((await runSync(deps(fakeReader([]).reader, { env: {} }))).aborted).toBe("config");
  });
});

describe("review fixes", () => {
  const otherDsn = async (s: Awaited<ReturnType<typeof sentTo>>) =>
    dsn("gmail-hard.eml").replaceAll("nobody@example.org", s.email).replace("0f8fad5b-d9cb-469f-a165-70867728950e", s.messageId);
  it("I2: a mid-mailbox error still evaluates the breaker for bounces already recorded", async () => {
    const a = await sentTo();
    const b = await sentTo();
    const c = await sentTo();
    await pool.query("update messages set bounced_at = now() where id = any($1::uuid[])", [[a.messageId, b.messageId]]);
    const f = fakeReader([
      { id: "b1", threadId: "x", from: "mailer-daemon@googlemail.com", raw: await otherDsn(c) },
      { id: "r1", threadId: a.thread, from: a.email, text: "hi" },
    ]);
    // Fails on the reply fetch, after the bounce pass has committed its effects.
    const broken: MailboxReader = { ...f.reader, full: async () => { throw new ReaderError("503"); } };
    const r = await runSync(deps(broken));
    expect(r).toMatchObject({ hardBounces: 1, errored: 1, tripped: 1 });
    expect(await mailbox()).toMatchObject({ status: "paused", paused_reason: "breaker:3_of_50", sync_error: "503" });
  });

  it("I3: a truncated list leaves the cursor where it was and says why", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "Sure." }], { truncated: true });
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ incomplete: 1, synced: 0, replies: 1 });
    expect(await mailbox()).toMatchObject({ last_synced_at: null, sync_error: "list_truncated" });
  });

  it("I3: a crowded window is walked from its old end and the cursor catches up run by run", async () => {
    const now = new Date("2026-12-07T12:00:00Z");
    const seen: string[] = [];
    // More than LIST_MAX messages in any window longer than a day.
    const crowded: MailboxReader = {
      ...fakeReader([]).reader,
      list: async (qs) => {
        seen.push(qs);
        const after = Number(/after:(\d+)/.exec(qs)?.[1]) * 1000;
        const before = /before:(\d+)/.exec(qs) ? Number(/before:(\d+)/.exec(qs)?.[1]) * 1000 : now.getTime();
        return { refs: [], truncated: before - after > 86_400_000 };
      },
    };
    let r = await runSync(deps(crowded, { now: () => now }));
    expect(r).toMatchObject({ synced: 1, incomplete: 0 });
    const first = (await mailbox()).last_synced_at!;
    expect(first.getTime()).toBeLessThan(now.getTime());
    expect(first.getTime()).toBeGreaterThan(now.getTime() - 7 * 86_400_000);
    expect(seen.some((x) => x.includes("before:"))).toBe(true);
    r = await runSync(deps(crowded, { now: () => now }));
    const second = (await mailbox()).last_synced_at!;
    expect(second.getTime()).toBeGreaterThan(first.getTime());
    expect((await mailbox()).sync_error).toBeNull();
  });

  it("I4: the run deadline also stops work inside a mailbox", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: s.email, text: "Sure." }]);
    const slow: MailboxReader = {
      ...f.reader,
      list: async (qs, max) => {
        await new Promise((r) => setTimeout(r, 60));
        return f.reader.list(qs, max);
      },
    };
    const r = await runSync(deps(slow, { deadlineMs: 30 }));
    expect(r).toMatchObject({ incomplete: 1, replies: 0 });
    expect((await mailbox()).last_synced_at).toBeNull();
  });

  it("I4: a mailbox that errored last time is synced after the healthy ones", async () => {
    // The errored mailbox is also the stalest, so plain staleness order would put it first.
    await pool.query("update mailboxes set sync_error = '503', last_synced_at = null where id = $1", [mailboxId]);
    const second = await createMailbox(ownerId, { email: "second@vigor.test" });
    await pool.query("update mailboxes set last_synced_at = now() - interval '30 minutes' where id = $1", [second]);
    const order: string[] = [];
    await runSync(deps(fakeReader([]).reader, { readerFor: (e) => (order.push(e), fakeReader([]).reader) }));
    expect(order).toEqual(["second@vigor.test", MAILBOX]);
  });

  it("I5: a reply relayed by a list is recorded, but its 'unsubscribe' text is not acted on", async () => {
    const s = await sentTo();
    const f = fakeReader([
      { id: "in1", threadId: s.thread, from: s.email, headers: { "list-id": "<sales.acme.com>" }, text: "Interested. unsubscribe" },
    ]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ replies: 1, unsubscribes: 0 });
    expect(await contact(s.contactId)).toBe("replied");
  });

  it("M1: an in-thread reply whose subject mentions unsubscribe is still a reply, not ignored", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: s.email, subject: "Re: Quick question - unsubscribe?", text: "Yes, interested." }]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ replies: 1, unsubscribes: 0 });
    expect(await contact(s.contactId)).toBe("replied");
  });

  it("M1: an in-thread 'unsubscribe' subject (mailto reply in our thread) unsubscribes", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: s.email, subject: "unsubscribe", text: "" }]);
    expect((await runSync(deps(f.reader))).unsubscribes).toBe(1);
    expect(await contact(s.contactId)).toBe("unsubscribed");
  });

  it("M2: a colleague on our domain writing 'remove me' in the thread changes nothing", async () => {
    const s = await sentTo();
    const f = fakeReader([{ id: "in1", threadId: s.thread, from: "Bob <bob@vigor.test>", text: "remove me from this thread" }]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ replies: 0, unsubscribes: 0, ignored: 1 });
    expect(await contact(s.contactId)).toBe("contacted");
  });

  it("M3: an in-thread multipart/report from a named sender is parsed as a bounce, not a reply", async () => {
    const s = await sentTo({ email: "gone@contoso.com" });
    const f = fakeReader([
      {
        id: "n1",
        threadId: s.thread,
        from: "Microsoft Outlook <MicrosoftExchange329e71ec88ae4615bbc36ab6ce41109e@contoso.com>",
        headers: { "content-type": 'multipart/report; report-type=delivery-status; boundary="ndr"' },
        text: "Delivery has failed",
        raw: dsn("outlook-ndr.eml"),
      },
    ]);
    const r = await runSync(deps(f.reader));
    expect(r).toMatchObject({ hardBounces: 1, replies: 0 });
    expect(await contact(s.contactId)).toBe("bounced");
  });

  it("M5: a Message-ID hit on another contact falls through to the failed recipient", async () => {
    const first = await sentTo();
    const gone = await sentTo({ email: "gone@contoso.com" });
    const raw = dsn("outlook-ndr.eml").replace(/\r\n\r\n/, `\r\nX-Original: <${first.messageId}@vigor.test>\r\n\r\n`);
    const f = fakeReader([{ id: "b1", threadId: first.thread, from: "postmaster@contoso.com", raw }]);
    expect((await runSync(deps(f.reader))).hardBounces).toBe(1);
    expect(await contact(gone.contactId)).toBe("bounced");
    expect(await contact(first.contactId)).toBe("contacted");
  });

  it("M6: a lease taken over by another run is not released by this one", async () => {
    const f = fakeReader([]);
    const takeover: MailboxReader = {
      ...f.reader,
      list: async (qs, max) => {
        await pool.query("update mailboxes set sync_lease_until = now() + interval '9 minutes' where id = $1", [mailboxId]);
        return f.reader.list(qs, max);
      },
    };
    await runSync(deps(takeover));
    expect((await mailbox()).sync_lease_until).not.toBeNull();
  });
});
