import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { followupAccess, homeSummary, listCampaignRows } from "@/lib/campaign/queries";
import { READONLY_SCOPE } from "@/lib/gmail/oauth";
import { repQuota } from "@/lib/quota";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Task 2 (simple UI): the Home page's one read-only query. RLS-scoped like its siblings.
let pool: Pool;
let rep: string;
let other: string;
let mailbox: string;
let otherMailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

async function campaign(owner: string, mb: string, name: string, status: string, opts: { template?: string } = {}) {
  // Step 0 is locked outside draft: add it while draft, then set the status.
  const [c] = await q<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', 'draft') returning id",
    [owner, mb, name],
  );
  if (opts.template) {
    await q("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [c.id, opts.template]);
  }
  if (status !== "draft") await q("update campaigns set status = $2 where id = $1", [c.id, status]);
  return c.id;
}

/** One contact in the campaign with one step-0 message; `sentAgo` is an SQL interval for sent_at. */
async function message(
  campaignId: string,
  mb: string,
  status: string,
  opts: { sentAgo?: string; ccStatus?: string } = {},
) {
  const [co] = await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [
    `p${seq++}@example.com`,
  ]);
  const [cc] = await q<{ id: string }>(
    "insert into campaign_contacts (campaign_id, contact_id, status) values ($1, $2, $3) returning id",
    [campaignId, co.id, opts.ccStatus ?? "active"],
  );
  await q(
    `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
     values ($1, 0, $2, now() - interval '1 day', $3, case when $4::text is null then null else now() - $4::interval end)`,
    [cc.id, mb, status, opts.sentAgo ?? null],
  );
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
     delete from campaigns; delete from templates; delete from contacts; delete from private.mailbox_oauth_tokens;
     delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rita@vigor.test");
  other = await createUser("omar@vigor.test");
  mailbox = await createMailbox(rep, { email: "rita@vigor.test", status: "warming" });
  await q("update mailboxes set warmup_started_on = current_date - 9 where id = $1", [mailbox]);
  otherMailbox = await createMailbox(other, { email: "omar@vigor.test" });
});

describe("homeSummary", () => {
  it("a user with no mailbox: nothing to send from, zero quota", async () => {
    const nobody = await createUser("nina@vigor.test");
    const s = await homeSummary(nobody);
    expect(s.hasMailbox).toBe(false);
    expect(s.gmailAccess).toBeNull();
    expect(s.sentToday).toBe(0);
    expect(s.capToday).toBe(0);
    expect(s.live).toEqual([]);
    expect(s.drafts).toEqual([]);
    expect(s.warmup).toBeNull();
    expect(s.mailboxCount).toBe(0);
    expect(s.delegated).toEqual([]);
    expect(s.fullName).toBeNull();
  });

  it("returns the user's own name for the greeting", async () => {
    await q("update profiles set full_name = 'Rita Shah' where id = $1", [rep]);
    await q("update profiles set full_name = 'Omar Diaz' where id = $1", [other]);
    expect((await homeSummary(rep)).fullName).toBe("Rita Shah");
  });

  it("counts only the rep's own campaigns, templates, drafts and replies (RLS)", async () => {
    const [tpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Intro', 'Hi', 'Hello') returning id",
      [rep],
    );
    const [otherTpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Theirs', 'Hi', 'Hello') returning id",
      [other],
    );

    const draft = await campaign(rep, mailbox, "Half done", "draft");
    const running = await campaign(rep, mailbox, "Running one", "running", { template: tpl.id });
    await campaign(rep, mailbox, "Paused one", "paused", { template: tpl.id });
    await campaign(rep, mailbox, "Scheduled one", "scheduled", { template: tpl.id });
    const done = await campaign(rep, mailbox, "Finished one", "completed", { template: tpl.id });
    const theirs = await campaign(other, otherMailbox, "Not mine", "running", { template: otherTpl.id });

    await message(running, mailbox, "sent", { sentAgo: "1 minute" });
    await message(running, mailbox, "sent", { sentAgo: "2 minutes", ccStatus: "replied" }); // reply this week
    await message(running, mailbox, "queued");
    await message(done, mailbox, "sent", { sentAgo: "10 days", ccStatus: "replied" }); // too old
    await message(theirs, otherMailbox, "sent", { sentAgo: "1 minute", ccStatus: "replied" }); // not mine

    const s = await homeSummary(rep);
    expect(s.hasMailbox).toBe(true);
    expect(s.gmailAccess).toBe("ok"); // delegated mailbox
    expect(s.templates).toBe(1);
    expect(s.drafts).toEqual([{ id: draft, name: "Half done", contacts: 0, hasTemplate: false }]);
    expect(s.live.map((c) => c.name).sort()).toEqual(["Paused one", "Running one", "Scheduled one"]);
    const row = s.live.find((c) => c.id === running)!;
    expect(row.counts).toEqual({ sent: 2, queued: 1 });
    expect(row.messages).toBe(3);
    expect(row.done).toBe(2);
    expect(row.min_gap_s).toBe(25);
    expect(row.max_gap_s).toBe(30);
    expect(row.access).toBe("ok");
    expect(row.daily).toEqual({ sent: 2, cap: 40 });
    expect(s.repliesLast7d).toBe(1);
    // Contacts are one team-wide pool.
    expect(s.contacts).toBe(5);
    expect(s.warmup).toEqual({ week: 2, cap: 40 });
    expect(s.mailboxCount).toBe(1);
    expect(s.delegated).toEqual([{ id: mailbox, email: "rita@vigor.test" }]);
  });

  it("sentToday and capToday equal the sidebar's repQuota", async () => {
    const running = await campaign(rep, mailbox, "Running one", "running");
    await message(running, mailbox, "sent", { sentAgo: "1 minute" });
    await message(running, mailbox, "sent", { sentAgo: "3 minutes" });
    await message(running, mailbox, "sent", { sentAgo: "3 days" });
    const s = await homeSummary(rep);
    const quota = await repQuota(rep);
    expect(s.sentToday).toBe(quota!.sent);
    expect(s.capToday).toBe(quota!.cap);
    expect(s.sentToday).toBe(2);
  });

  it("warm-up help uses the warming mailbox's own cap, not the sum across mailboxes", async () => {
    await createMailbox(rep, { email: "rita.two@vigor.test", status: "active", maxDaily: 100 });
    const s = await homeSummary(rep);
    expect(s.mailboxCount).toBe(2);
    expect(s.capToday).toBe(140);
    expect(s.warmup).toEqual({ week: 2, cap: 40 });
  });

  it("an admin's Home shows only the admin's own mailboxes, drafts, campaigns and replies", async () => {
    const admin = await createUser("ada@vigor.test", "admin");
    const adminBox = await createMailbox(admin, { email: "ada@vigor.test" });
    const [tpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Rep tpl', 'Hi', 'Hello') returning id",
      [rep],
    );
    // A rep's work, which an admin can see elsewhere under RLS, must not appear on the admin's Home.
    await campaign(rep, mailbox, "Rep draft", "draft");
    const repLive = await campaign(rep, mailbox, "Rep live", "running", { template: tpl.id });
    await message(repLive, mailbox, "sent", { sentAgo: "1 minute", ccStatus: "replied" });
    const adminLive = await campaign(admin, adminBox, "Admin live", "running");
    await campaign(admin, adminBox, "Admin draft", "draft");
    await message(adminLive, adminBox, "sent", { sentAgo: "2 minutes" });

    const s = await homeSummary(admin);
    expect(s.mailboxCount).toBe(1);
    expect(s.delegated).toEqual([{ id: adminBox, email: "ada@vigor.test" }]);
    expect(s.drafts.map((d) => d.name)).toEqual(["Admin draft"]);
    expect(s.live.map((c) => c.name)).toEqual(["Admin live"]);
    expect(s.templates).toBe(0);
    expect(s.repliesLast7d).toBe(0);
    expect(s.sentToday).toBe(1);
    expect(s.sentToday).toBe((await repQuota(admin))!.sent);
  });

  it("caps the live list at five, most recent first", async () => {
    for (let i = 0; i < 7; i++) await campaign(rep, mailbox, `Live ${i}`, "running");
    const s = await homeSummary(rep);
    expect(s.live).toHaveLength(5);
    expect(s.live[0].name).toBe("Live 6");
  });

  it("gmailAccess matches followupAccess for an OAuth mailbox in each state", async () => {
    await q("delete from mailboxes where id = $1", [mailbox]);
    const box = await createMailbox(rep, { email: "rita.oauth@vigor.test", authMode: "oauth" });
    expect((await homeSummary(rep)).gmailAccess).toBe("not_connected");
    await q("update mailboxes set oauth_status = 'connected' where id = $1", [box]);
    await q(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub', 'v1.x.y.z', $2, $3)`,
      [box, ["https://www.googleapis.com/auth/gmail.send"], rep],
    );
    expect((await homeSummary(rep)).gmailAccess).toBe("no_readonly");
    expect(await followupAccess(rep, box)).toBe("no_readonly");
    await q("update private.mailbox_oauth_tokens set scopes = scopes || $2::text where mailbox_id = $1", [
      box,
      READONLY_SCOPE,
    ]);
    expect((await homeSummary(rep)).gmailAccess).toBe("ok");
    await q("update mailboxes set oauth_status = 'needs_reconnect' where id = $1", [box]);
    expect((await homeSummary(rep)).gmailAccess).toBe("needs_reconnect");
  });
});

describe("cancelled counts for the progress bars (Task 3 fix round 1 follow-up)", () => {
  it("Home rows and the campaigns list carry the cancelled count", async () => {
    const [tpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Intro', 'Hi', 'Hello') returning id",
      [rep],
    );
    const running = await campaign(rep, mailbox, "With a cancelled one", "running", { template: tpl.id });
    await message(running, mailbox, "sent", { sentAgo: "1 minute" });
    await message(running, mailbox, "cancelled");
    await message(running, mailbox, "queued");
    const row = (await homeSummary(rep)).live.find((c) => c.id === running)!;
    expect([row.messages, row.done, row.cancelled]).toEqual([3, 1, 1]);
    const listed = (await listCampaignRows(rep)).find((c) => c.id === running)!;
    expect([listed.messages, listed.done, listed.cancelled]).toEqual([3, 1, 1]);
  });
});

describe("listCampaignRows (simple UI Task 6: the campaigns list's rows)", () => {
  it("lists every status of the user's own campaigns, newest first, with counts, access and today's quota", async () => {
    const [tpl] = await q<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, 'Intro', 'Hi', 'Hello') returning id",
      [rep],
    );
    const ids: string[] = [];
    for (const status of ["draft", "scheduled", "running", "paused", "completed", "cancelled"]) {
      ids.push(await campaign(rep, mailbox, `C ${status}`, status, { template: tpl.id }));
      await q("update campaigns set created_at = now() - make_interval(mins => $2) where id = $1", [ids.at(-1), 100 - ids.length]);
    }
    await message(ids[2], mailbox, "sent", { sentAgo: "1 minute" });
    await message(ids[2], mailbox, "queued");
    const theirs = await campaign(other, otherMailbox, "Theirs", "running", { template: tpl.id });

    const rows = await listCampaignRows(rep);
    expect(rows.map((r) => r.status)).toEqual(["cancelled", "completed", "paused", "running", "scheduled", "draft"]);
    expect(rows.some((r) => r.id === theirs)).toBe(false);
    const running = rows.find((r) => r.id === ids[2])!;
    expect(running.counts).toEqual({ sent: 1, queued: 1 });
    expect([running.messages, running.done, running.contacts]).toEqual([2, 1, 2]);
    expect(running.min_gap_s).toBeGreaterThan(0);
    expect(running.window_start).toMatch(/^\d\d:\d\d$/);
    // Delegated (createMailbox default) mailboxes are always able to send.
    expect(running.access).toBe("ok");
    // Same numbers as homeSummary's row for the same campaign.
    const home = (await homeSummary(rep)).live.find((c) => c.id === ids[2])!;
    expect(running).toEqual(home);
  });

  it("a user without campaigns gets an empty list", async () => {
    expect(await listCampaignRows(other)).toEqual([]);
  });
});
