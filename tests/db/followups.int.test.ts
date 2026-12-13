import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

/**
 * Task 17 (follow-ups advice Task A): migration 0013 — step checks, the campaign_steps guard,
 * enqueue_due_followups() (the lazy follow-up materialiser) and claim_next_message's ordering.
 */

let pool: Pool;
let owner: string;
let mailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
const SEND = "https://www.googleapis.com/auth/gmail.send";
const HOUR = 3600_000;

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(async () => {
  await closeDb();
});
beforeEach(async () => {
  await pool.query(
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns;
     delete from template_attachments; delete from attachment_blobs; delete from templates;
     delete from contacts; delete from private.mailbox_oauth_tokens; delete from mailboxes; delete from profiles;
     delete from auth.users`,
  );
  owner = await createUser("rep@vigor.test");
  mailbox = await createMailbox(owner);
});

async function template(): Promise<string> {
  return (
    await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, $2, 'Hi', 'Hello') returning id",
      [owner, `t${seq++}`],
    )
  )[0].id;
}

/**
 * A send-mode campaign with step 0 and follow-ups at `delays` (days), built while draft (the guard
 * locks step 0 outside draft), then moved to `status`.
 */
async function campaign(
  opts: { delays?: number[]; status?: string; mode?: string; mailboxId?: string } = {},
): Promise<string> {
  const id = (
    await q<{ id: string }>(
      "insert into campaigns (owner_id, mailbox_id, name, mode) values ($1, $2, $3, 'send') returning id",
      [owner, opts.mailboxId ?? mailbox, `c${seq++}`],
    )
  )[0].id;
  await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [id, await template()]);
  const delays = opts.delays ?? [1, 3, 7, 9];
  for (const [i, d] of delays.entries()) {
    await q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, $2, $3, $4)", [
      id,
      i + 1,
      await template(),
      d,
    ]);
  }
  await q("update campaigns set status = $2, mode = $3 where id = $1", [id, opts.status ?? "running", opts.mode ?? "send"]);
  return id;
}

async function contact(): Promise<string> {
  return (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [`p${seq++}@example.org`]))[0].id;
}

async function member(campaignId: string, contactId?: string, round = 1, status = "active"): Promise<string> {
  return (
    await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id, round, status) values ($1, $2, $3, $4) returning id",
      [campaignId, contactId ?? (await contact()), round, status],
    )
  )[0].id;
}

/** A message for `cc` at `step`, `status`, sent `hoursAgo` hours ago (sent/drafted only). */
async function msg(cc: string, step: number, status: string, hoursAgo?: number, mailboxId = mailbox): Promise<string> {
  return (
    await q<{ id: string }>(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
       values ($1, $2, $3, now() - interval '30 days', $4,
               case when $5::float8 is null then null else now() - make_interval(secs => $5::float8 * 3600) end)
       returning id`,
      [cc, step, mailboxId, status, hoursAgo ?? null],
    )
  )[0].id;
}

const enqueue = async (client: { query: Pool["query"] } = pool) =>
  (await client.query<{ n: number }>("select enqueue_due_followups() as n")).rows[0].n;

const rows = (cc: string) =>
  q<{ step_no: number; status: string; due_at: Date }>(
    "select step_no, status, due_at from messages where campaign_contact_id = $1 order by step_no",
    [cc],
  );

const sentAt = async (cc: string, step: number) =>
  (await q<{ sent_at: Date }>("select sent_at from messages where campaign_contact_id = $1 and step_no = $2", [cc, step]))[0]
    .sent_at;

describe("0013 check constraints", () => {
  it("campaign_steps: step_no 0..4; step 0 has delay 0, follow-ups 1..30 days", async () => {
    const c = (
      await q<{ id: string }>(
        "insert into campaigns (owner_id, mailbox_id, name, mode) values ($1, $2, 'x', 'send') returning id",
        [owner, mailbox],
      )
    )[0].id;
    const t = await template();
    const step = (n: number, d: number) =>
      q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, $2, $3, $4)", [c, n, t, d]);
    await expect(step(0, 1)).rejects.toMatchObject({ code: "23514" });
    await expect(step(0, 0)).resolves.toBeDefined();
    await expect(step(1, 0)).rejects.toMatchObject({ code: "23514" });
    await expect(step(1, 31)).rejects.toMatchObject({ code: "23514" });
    await expect(step(1, 1)).resolves.toBeDefined();
    await step(2, 2);
    await step(3, 3);
    await expect(step(4, 30)).resolves.toBeDefined();
    await expect(step(5, 31)).rejects.toMatchObject({ code: "23514" });
  });

  it("messages: step_no 0..4 and a nullable reply_checked_at", async () => {
    const c = await campaign();
    const cc = await member(c);
    const m4 = await msg(cc, 4, "queued");
    await expect(msg(cc, 5, "queued")).rejects.toMatchObject({ code: "23514" });
    const [m] = await q<{ reply_checked_at: Date | null }>("select reply_checked_at from messages where id = $1", [m4]);
    expect(m.reply_checked_at).toBeNull();
    await q("update messages set reply_checked_at = now() where id = $1", [m4]);
  });

  it("adds the partial index on active campaign_contacts", async () => {
    const [ix] = await q<{ indexdef: string }>("select indexdef from pg_indexes where indexname = 'campaign_contacts_active_idx'");
    expect(ix.indexdef).toMatch(/\(campaign_id\) WHERE \(status = 'active'::text\)/);
  });
});

describe("0013 campaign_steps guard", () => {
  it("step 0 changes only while the campaign is a draft", async () => {
    for (const status of ["scheduled", "running", "paused", "completed", "cancelled"]) {
      const c = await campaign({ delays: [], status });
      const t = await template();
      await expect(
        q("update campaign_steps set template_id = $2 where campaign_id = $1 and step_no = 0", [c, t]),
      ).rejects.toThrow(/step0_locked/);
      await expect(q("delete from campaign_steps where campaign_id = $1 and step_no = 0", [c])).rejects.toThrow(/step0_locked/);
      const bare = (
        await q<{ id: string }>(
          "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'b', 'send', $3) returning id",
          [owner, mailbox, status],
        )
      )[0].id;
      await expect(
        q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [bare, t]),
      ).rejects.toThrow(/step0_locked/);
    }
    const draft = await campaign({ delays: [], status: "draft" });
    await expect(
      q("update campaign_steps set template_id = $2 where campaign_id = $1 and step_no = 0", [draft, await template()]),
    ).resolves.toBeDefined();
    await expect(q("delete from campaign_steps where campaign_id = $1 and step_no = 0", [draft])).resolves.toBeDefined();
  });

  it("follow-up steps need send mode and a campaign that is not cancelled or completed", async () => {
    const t = await template();
    const add = (c: string) =>
      q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 1, $2, 1)", [c, t]);
    await expect(add(await campaign({ delays: [], status: "draft", mode: "draft" }))).rejects.toThrow(/followup_draft_mode/);
    await expect(add(await campaign({ delays: [], status: "running", mode: "draft" }))).rejects.toThrow(/followup_draft_mode/);
    await expect(add(await campaign({ delays: [], status: "cancelled" }))).rejects.toThrow(/followup_campaign_closed/);
    // completed is not final: adding contacts reopens it to running.
    for (const status of ["draft", "scheduled", "running", "paused", "completed"]) {
      await expect(add(await campaign({ delays: [], status }))).resolves.toBeDefined();
    }
    // Live edits of follow-ups are allowed; removing one is always allowed.
    const live = await campaign({ delays: [1, 3] });
    await expect(
      q("update campaign_steps set delay_days = 5 where campaign_id = $1 and step_no = 2", [live]),
    ).resolves.toBeDefined();
    await expect(q("delete from campaign_steps where campaign_id = $1 and step_no > 0", [live])).resolves.toBeDefined();
  });

  it("refuses a follow-up template with attachments, and attachments on a follow-up template", async () => {
    const sha = "a".repeat(64);
    await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 10, 'application/pdf')", [sha]);
    const withFile = await template();
    await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [withFile, sha]);
    const c = await campaign({ delays: [], status: "draft" });
    await expect(
      q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 1, $2, 1)", [c, withFile]),
    ).rejects.toThrow(/followup_attachments/);

    // The other way round: a template already used as a follow-up (in a draft) takes no files.
    const plain = await template();
    await q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 1, $2, 1)", [c, plain]);
    await expect(
      q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [plain, sha]),
    ).rejects.toThrow(/followup_attachments/);
    // Step 0 templates still take attachments in a draft.
    const [{ template_id: first }] = await q<{ template_id: string }>(
      "select template_id from campaign_steps where campaign_id = $1 and step_no = 0",
      [c],
    );
    await expect(
      q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [first, sha]),
    ).resolves.toBeDefined();
  });

  it("deleting a live campaign still cascades to its steps", async () => {
    const c = await campaign();
    await q("delete from campaigns where id = $1", [c]);
    expect(await q("select 1 from campaign_steps where campaign_id = $1", [c])).toEqual([]);
  });

  it("the guard function is not executable by API roles", async () => {
    const grants = await q<{ grantee: string }>(
      `select grantee from information_schema.routine_privileges
        where routine_name = 'campaign_steps_guard' and privilege_type = 'EXECUTE'`,
    );
    expect(grants.map((g) => g.grantee)).not.toEqual(expect.arrayContaining(["anon"]));
    expect(grants.map((g) => g.grantee)).not.toContain("authenticated");
  });
});

describe("0013 enqueue_due_followups", () => {
  it("queues step 1 once step 0 has been sent delay_days x 24 h ago, not before", async () => {
    const c = await campaign({ delays: [1, 3] });
    const early = await member(c);
    await msg(early, 0, "sent", 23);
    const due = await member(c);
    await msg(due, 0, "sent", 25);
    expect(await enqueue()).toBe(1);
    expect(await rows(early)).toHaveLength(1);
    const r = await rows(due);
    expect(r.map((x) => [x.step_no, x.status])).toEqual([
      [0, "sent"],
      [1, "queued"],
    ]);
    expect(r[1].due_at.getTime()).toBe((await sentAt(due, 0)).getTime() + 24 * HOUR);
    const [m] = await q<{ mailbox_id: string; reply_checked_at: Date | null }>(
      "select mailbox_id, reply_checked_at from messages where campaign_contact_id = $1 and step_no = 1",
      [due],
    );
    expect(m).toEqual({ mailbox_id: mailbox, reply_checked_at: null });
  });

  it("counts from step 0's sent_at, with a 24 h floor after the previous follow-up", async () => {
    const c = await campaign({ delays: [1, 3] });
    // Step 0 four days ago (step 2 due at day 3 by delay), but step 1 went out only 2 h ago.
    const recent = await member(c);
    await msg(recent, 0, "sent", 96);
    await msg(recent, 1, "sent", 2);
    // Step 1 went out 30 h ago: the floor has passed, due = max(s0 + 72 h, s1 + 24 h) = s1 + 24 h.
    const floored = await member(c);
    await msg(floored, 0, "sent", 80);
    await msg(floored, 1, "sent", 30);
    // Plain case: step 0 100 h ago, step 1 70 h ago: due = s0 + 72 h.
    const plain = await member(c);
    await msg(plain, 0, "sent", 100);
    await msg(plain, 1, "sent", 70);
    expect(await enqueue()).toBe(2);
    expect(await rows(recent)).toHaveLength(2);
    const f = await rows(floored);
    expect(f[2].due_at.getTime()).toBe((await sentAt(floored, 1)).getTime() + 24 * HOUR);
    const p = await rows(plain);
    expect(p[2].due_at.getTime()).toBe((await sentAt(plain, 0)).getTime() + 72 * HOUR);
  });

  it("only after a sent step: queued, sending, drafted or unknown step 0 starts nothing", async () => {
    const c = await campaign({ delays: [1] });
    for (const status of ["queued", "sending", "drafted", "unknown", "failed", "cancelled"]) {
      const cc = await member(c);
      await msg(cc, 0, status, status === "drafted" ? 48 : undefined);
    }
    expect(await enqueue()).toBe(0);
  });

  it("the chain stops at an unknown, failed, cancelled or queued follow-up", async () => {
    const c = await campaign({ delays: [1, 2, 3] });
    for (const status of ["unknown", "failed", "cancelled", "queued", "sending"]) {
      const cc = await member(c);
      await msg(cc, 0, "sent", 200);
      await msg(cc, 1, status);
    }
    expect(await enqueue()).toBe(0);
  });

  it("stops after the last step", async () => {
    const c = await campaign({ delays: [1, 2] });
    const cc = await member(c);
    await msg(cc, 0, "sent", 300);
    await msg(cc, 1, "sent", 200);
    await msg(cc, 2, "sent", 100);
    expect(await enqueue()).toBe(0);
    // And a campaign with no follow-ups queues nothing.
    const none = await campaign({ delays: [] });
    await msg(await member(none), 0, "sent", 300);
    expect(await enqueue()).toBe(0);
  });

  it("is idempotent, also under two concurrent calls", async () => {
    const c = await campaign({ delays: [1] });
    const ccs = [];
    for (let i = 0; i < 5; i++) {
      const cc = await member(c);
      await msg(cc, 0, "sent", 30);
      ccs.push(cc);
    }
    const a = await pool.connect();
    const b = await pool.connect();
    try {
      const [x, y] = await Promise.all([enqueue(a), enqueue(b)]);
      expect(x + y).toBe(5);
    } finally {
      a.release();
      b.release();
    }
    expect(await enqueue()).toBe(0);
    const [{ n }] = await q<{ n: number }>("select count(*)::int as n from messages where step_no = 1");
    expect(n).toBe(5);
    const ev = await q<{ entity_id: string; payload: Record<string, unknown> }>(
      "select entity_id, payload from events where type = 'message.enqueued'",
    );
    expect(ev).toHaveLength(5);
    // PII-free: ids and the step only.
    expect(Object.keys(ev[0].payload).sort()).toEqual(["campaign_contact_id", "due_at", "step_no"]);
  });

  it("skips an older round when the contact has a newer round in the campaign", async () => {
    const c = await campaign({ delays: [1] });
    const person = await contact();
    const r1 = await member(c, person, 1);
    await msg(r1, 0, "sent", 48);
    const r2 = await member(c, person, 2);
    await msg(r2, 0, "queued");
    expect(await enqueue()).toBe(0);
    // Once round 2's first touch is sent and due, round 2 follows up (round 1 never does).
    await q("update messages set status = 'sent', sent_at = now() - interval '25 hours' where campaign_contact_id = $1", [r2]);
    expect(await enqueue()).toBe(1);
    expect(await rows(r1)).toHaveLength(1);
    expect(await rows(r2)).toHaveLength(2);
  });

  it("skips paused, draft-mode, cancelled and completed campaigns and inactive contacts", async () => {
    for (const opts of [{ status: "paused" }, { status: "cancelled" }, { status: "completed" }, { status: "draft" }]) {
      const c = await campaign({ delays: [1], ...opts });
      await msg(await member(c), 0, "sent", 48);
    }
    // Draft mode: the guard refuses follow-up steps there, so flip the mode after (as a backstop test).
    const drafting = await campaign({ delays: [1] });
    await q("update campaigns set mode = 'draft' where id = $1", [drafting]);
    await msg(await member(drafting), 0, "sent", 48);
    const live = await campaign({ delays: [1] });
    for (const status of ["replied", "bounced", "unsubscribed", "completed", "skipped"]) {
      await msg(await member(live, undefined, 1, status), 0, "sent", 48);
    }
    expect(await enqueue()).toBe(0);
    await q("update campaigns set status = 'running' where status = 'paused'");
    expect(await enqueue()).toBe(1);
  });

  it("skips OAuth mailboxes whose grant lacks gmail.readonly", async () => {
    const oauthMb = await createMailbox(owner, { authMode: "oauth", email: "oauth@vigor.test" });
    await q("update mailboxes set oauth_status = 'connected' where id = $1", [oauthMb]);
    await q(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub', 'v1.x.y.z', $2, $3)`,
      [oauthMb, [SEND], owner],
    );
    const c = await campaign({ delays: [1], mailboxId: oauthMb });
    const cc = await member(c);
    await msg(cc, 0, "sent", 48, oauthMb);
    expect(await enqueue()).toBe(0);
    await q("update private.mailbox_oauth_tokens set scopes = $2 where mailbox_id = $1", [oauthMb, [SEND, READONLY]]);
    expect(await enqueue()).toBe(1);
    // No token row at all: skipped as well.
    await q("delete from messages where step_no = 1");
    await q("delete from private.mailbox_oauth_tokens");
    expect(await enqueue()).toBe(0);
  });

  it("live edits apply to the next row it creates", async () => {
    const c = await campaign({ delays: [1, 3] });
    const cc = await member(c);
    await msg(cc, 0, "sent", 80);
    await msg(cc, 1, "sent", 50);
    // Step 2 is due (72 h after step 0)… until the rep moves it to day 5.
    await q("update campaign_steps set delay_days = 5 where campaign_id = $1 and step_no = 2", [c]);
    expect(await enqueue()).toBe(0);
    await q("update campaign_steps set delay_days = 3 where campaign_id = $1 and step_no = 2", [c]);
    // A step added later is picked up too.
    await q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 3, $2, 4)", [
      c,
      await template(),
    ]);
    expect(await enqueue()).toBe(1);
    expect((await rows(cc)).map((r) => r.step_no)).toEqual([0, 1, 2]);
    // Removing the remaining steps ends the chain.
    await q("update messages set status = 'sent', sent_at = now() - interval '30 hours' where campaign_contact_id = $1 and step_no = 2", [cc]);
    await q("delete from campaign_steps where campaign_id = $1 and step_no = 3", [c]);
    expect(await enqueue()).toBe(0);
  });

  it("respects p_limit", async () => {
    const c = await campaign({ delays: [1] });
    for (let i = 0; i < 3; i++) await msg(await member(c), 0, "sent", 30);
    expect((await q<{ n: number }>("select enqueue_due_followups(2) as n"))[0].n).toBe(2);
    expect(await enqueue()).toBe(1);
  });

  it("is service-role only", async () => {
    const grants = await q<{ grantee: string }>(
      `select grantee from information_schema.routine_privileges
        where routine_name = 'enqueue_due_followups' and privilege_type = 'EXECUTE'`,
    );
    const who = grants.map((g) => g.grantee);
    expect(who).toContain("service_role");
    expect(who).not.toContain("authenticated");
    expect(who).not.toContain("anon");
    expect(who).not.toContain("PUBLIC");
  });
});

describe("0013 campaign_steps shape (deferred, checked at commit)", () => {
  it("follow-ups must be contiguous 1..n with strictly increasing delays", async () => {
    const c = await campaign({ delays: [], status: "running" });
    const t = await template();
    const add = (n: number, d: number) =>
      q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, $2, $3, $4)", [c, n, t, d]);
    await expect(add(2, 3)).rejects.toThrow(/followup_steps_shape/); // gap: no step 1
    await add(1, 3);
    await expect(add(2, 3)).rejects.toThrow(/followup_steps_shape/); // not increasing
    await expect(add(2, 2)).rejects.toThrow(/followup_steps_shape/);
    await add(2, 4);
    await expect(q("update campaign_steps set delay_days = 5 where campaign_id = $1 and step_no = 1", [c])).rejects.toThrow(
      /followup_steps_shape/,
    );
    await expect(q("delete from campaign_steps where campaign_id = $1 and step_no = 1", [c])).rejects.toThrow(
      /followup_steps_shape/,
    );
    // Checked at commit: a transaction may pass through a bad shape.
    const cl = await pool.connect();
    try {
      await cl.query("begin");
      await cl.query("update campaign_steps set delay_days = 10 where campaign_id = $1 and step_no = 2", [c]);
      await cl.query("update campaign_steps set delay_days = 8 where campaign_id = $1 and step_no = 1", [c]);
      await cl.query("commit");
    } finally {
      cl.release();
    }
    expect((await q<{ delay_days: number }>("select delay_days from campaign_steps where campaign_id = $1 order by step_no", [c])).map((r) => r.delay_days)).toEqual([0, 8, 10]);
  });

  it("removing a step by any path cancels its queued messages (step_removed)", async () => {
    const c = await campaign({ delays: [1, 2] });
    const cc = await member(c);
    await msg(cc, 0, "sent", 100);
    await msg(cc, 1, "sent", 70);
    const queued = await msg(cc, 2, "queued");
    const other = await member(c);
    await msg(other, 0, "sent", 30);
    const kept = await msg(other, 1, "queued");
    await q("delete from campaign_steps where campaign_id = $1 and step_no = 2", [c]);
    const st = async (id: string) =>
      (await q<{ status: string; error: string | null }>("select status, error from messages where id = $1", [id]))[0];
    expect(await st(queued)).toEqual({ status: "cancelled", error: "step_removed" });
    expect(await st(kept)).toEqual({ status: "queued", error: null });
    const ev = await q<{ entity_id: string; payload: { error: string } }>(
      "select entity_id, payload from events where type = 'message.cancelled'",
    );
    expect(ev).toEqual([{ entity_id: queued, payload: { error: "step_removed" } }]);
  });
});

describe("0013 enqueue_due_followups vs a concurrent step edit", () => {
  it("never inserts a step removed, or re-timed, in a transaction that has not committed yet", async () => {
    const c = await campaign({ delays: [1, 3] });
    const cc = await member(c);
    await msg(cc, 0, "sent", 80);
    await msg(cc, 1, "sent", 50);
    // Step 2 is due now (72 h after step 0). An editor (setFollowupSteps' lock order) removes it…
    const editor = await pool.connect();
    try {
      await editor.query("begin");
      await editor.query("select 1 from campaigns where id = $1 for update", [c]);
      await editor.query("delete from campaign_steps where campaign_id = $1 and step_no = 2", [c]);
      // …while the materialiser runs: the locked campaign is skipped, not read from a stale snapshot.
      expect(await enqueue()).toBe(0);
      await editor.query("commit");
    } finally {
      editor.release();
    }
    expect(await enqueue()).toBe(0);
    expect((await rows(cc)).map((r) => r.step_no)).toEqual([0, 1]);

    // Re-timed to day 5 (not due yet): same outcome while uncommitted and after.
    await q("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 2, $2, 3)", [
      c,
      await template(),
    ]);
    const editor2 = await pool.connect();
    try {
      await editor2.query("begin");
      await editor2.query("select 1 from campaigns where id = $1 for update", [c]);
      await editor2.query("update campaign_steps set delay_days = 5 where campaign_id = $1 and step_no = 2", [c]);
      expect(await enqueue()).toBe(0);
      await editor2.query("commit");
    } finally {
      editor2.release();
    }
    expect(await enqueue()).toBe(0);
    expect(await rows(cc)).toHaveLength(2);
  });

  it("an edit that starts while the materialiser holds the campaign waits, then sees its row", async () => {
    const c = await campaign({ delays: [1, 3] });
    const cc = await member(c);
    await msg(cc, 0, "sent", 80);
    await msg(cc, 1, "sent", 50);
    const mat = await pool.connect();
    const editor = await pool.connect();
    try {
      await mat.query("begin");
      expect((await mat.query<{ n: number }>("select enqueue_due_followups() as n")).rows[0].n).toBe(1);
      await editor.query("begin");
      await editor.query("set lock_timeout = '200ms'");
      // The editor's campaign lock conflicts with the materialiser's share lock.
      await expect(editor.query("select 1 from campaigns where id = $1 for update", [c])).rejects.toMatchObject({
        code: "55P03",
      });
      await editor.query("rollback");
      await mat.query("commit");
    } finally {
      mat.release();
      editor.release();
    }
    // After the materialiser commits, removing step 2 cancels the row it made.
    await q("delete from campaign_steps where campaign_id = $1 and step_no = 2", [c]);
    expect((await rows(cc)).map((r) => [r.step_no, r.status])).toEqual([
      [0, "sent"],
      [1, "sent"],
      [2, "cancelled"],
    ]);
  });

  it("skips campaigns without follow-up steps", async () => {
    const c = await campaign({ delays: [] });
    await msg(await member(c), 0, "sent", 300);
    const live = await campaign({ delays: [1] });
    const cl = await pool.connect();
    try {
      // Not even locked: an editor on a campaign without follow-ups never waits on the materialiser.
      await cl.query("begin");
      expect((await cl.query<{ n: number }>("select enqueue_due_followups() as n")).rows[0].n).toBe(0);
      await expect(q("select 1 from campaigns where id = $1 for update nowait", [c])).resolves.toBeDefined();
      // A campaign with follow-ups is held for the run.
      await expect(q("select 1 from campaigns where id = $1 for update nowait", [live])).rejects.toMatchObject({
        code: "55P03",
      });
      await cl.query("commit");
    } finally {
      cl.release();
    }
  });
});

describe("0013 claim_next_message ordering", () => {
  it("claims a due follow-up before an earlier-due first touch", async () => {
    const c = await campaign({ delays: [1] });
    const first = await member(c);
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now() - interval '2 hours')",
      [first, mailbox],
    );
    const fu = await member(c);
    await msg(fu, 0, "sent", 48);
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 1, $2, now() - interval '1 minute')",
      [fu, mailbox],
    );
    // Not yet due follow-ups never jump the queue.
    const later = await member(c);
    await msg(later, 0, "sent", 48);
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 1, $2, now() + interval '1 hour')",
      [later, mailbox],
    );
    const order: [string, number][] = [];
    for (let i = 0; i < 3; i++) {
      const [r] = await q<{ campaign_contact_id: string | null; step_no: number | null }>(
        "select campaign_contact_id, step_no from claim_next_message($1)",
        [mailbox],
      );
      if (r.campaign_contact_id) order.push([r.campaign_contact_id, r.step_no as number]);
    }
    expect(order).toEqual([
      [fu, 1],
      [first, 0],
    ]);
  });

  it("orders follow-ups among themselves by due_at", async () => {
    const c = await campaign({ delays: [1] });
    const a = await member(c);
    const b = await member(c);
    for (const [cc, ago] of [
      [a, "1 minute"],
      [b, "5 minutes"],
    ] as const) {
      await msg(cc, 0, "sent", 48);
      await q(
        "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 1, $2, now() - $3::interval)",
        [cc, mailbox, ago],
      );
    }
    const [r] = await q<{ campaign_contact_id: string }>("select campaign_contact_id from claim_next_message($1)", [mailbox]);
    expect(r.campaign_contact_id).toBe(b);
  });
});
