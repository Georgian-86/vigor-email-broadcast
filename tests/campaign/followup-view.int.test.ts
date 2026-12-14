import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDraftCampaign, setCampaignMode, setCampaignTemplate } from "@/lib/campaign/draft";
import { setFollowupSteps } from "@/lib/campaign/followups";
import { contactProgress, followupAccess, followupSummaryRows, getCampaign } from "@/lib/campaign/queries";
import { followupCounts } from "@/lib/campaign/followup-progress";
import { saveTemplate } from "@/lib/template/save";
import { READONLY_SCOPE, SEND_SCOPE } from "@/lib/gmail/oauth";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Task 20 (advice Task D): what the wizard review and the live campaign page read.
let pool: Pool;
let rep: string;
let otherRep: string;
let mailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

const tpl = (name: string) =>
  saveTemplate(rep, { name, subject: "Launch idea for {{company|you}}", body_text: "Just checking in.", body_html: null }).then(
    (t) => t.id,
  );

async function sendCamp(): Promise<string> {
  const id = await createDraftCampaign(rep, { name: `C${seq++}`, mailboxId: mailbox });
  await setCampaignMode(rep, id, "send");
  await setCampaignTemplate(rep, id, await tpl(`First ${seq++}`));
  return id;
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
    `delete from events; delete from messages; delete from campaign_contacts; delete from campaigns;
     delete from template_attachments; delete from attachment_blobs; delete from templates;
     delete from contacts; delete from private.mailbox_oauth_tokens; delete from mailboxes; delete from profiles;
     delete from auth.users`,
  );
  rep = await createUser("rita@vigor.test");
  otherRep = await createUser("omar@vigor.test");
  mailbox = await createMailbox(rep, { email: "rita@vigor.test" });
});

describe("getCampaign: follow-ups", () => {
  it("lists the follow-up steps in order with their template names, and step 0's subject", async () => {
    const c = await sendCamp();
    const [nudge, last] = [await tpl("Nudge"), await tpl("Last try")];
    let view = await getCampaign(rep, c);
    expect(view!.followups).toEqual([]);
    expect(view!.template!.subject).toBe("Launch idea for {{company|you}}");
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: nudge },
      { delayDays: 3, templateId: nudge },
      { delayDays: 7, templateId: last },
    ]);
    view = await getCampaign(rep, c);
    expect(view!.followups).toEqual([
      { stepNo: 1, delayDays: 1, templateId: nudge, templateName: "Nudge" },
      { stepNo: 2, delayDays: 3, templateId: nudge, templateName: "Nudge" },
      { stepNo: 3, delayDays: 7, templateId: last, templateName: "Last try" },
    ]);
  });
});

describe("followupAccess (reconnect banner)", () => {
  async function oauthBox(scopes: string[] | null, status: "connected" | "needs_reconnect" | null = "connected") {
    const id = await createMailbox(rep, { email: `oauth${seq++}@vigor.test`, authMode: "oauth" });
    await q("update mailboxes set oauth_status = $2 where id = $1", [id, status]);
    if (scopes) {
      await q(
        `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
         values ($1, 'sub', 'v1.x.y.z', $2, $3)`,
        [id, scopes, rep],
      );
    }
    return id;
  }

  it("delegated mailboxes always can (the service account holds readonly)", async () => {
    expect(await followupAccess(rep, mailbox)).toBe("ok");
  });

  it("an OAuth mailbox with readonly can; without it, or needing a reconnect, cannot", async () => {
    expect(await followupAccess(rep, await oauthBox([SEND_SCOPE, READONLY_SCOPE]))).toBe("ok");
    expect(await followupAccess(rep, await oauthBox([SEND_SCOPE]))).toBe("no_readonly");
    expect(await followupAccess(rep, await oauthBox([SEND_SCOPE, READONLY_SCOPE], "needs_reconnect"))).toBe(
      "needs_reconnect",
    );
    expect(await followupAccess(rep, await oauthBox(null, null))).toBe("not_connected");
  });

  it("a mailbox the user cannot see reads as ok (nothing to say)", async () => {
    const theirs = await createMailbox(otherRep, { email: "omar@vigor.test", authMode: "oauth" });
    expect(await followupAccess(rep, theirs)).toBe("ok");
  });
});

describe("contactProgress", () => {
  it("returns each contact row with its messages and status, newest round first, RLS-scoped", async () => {
    const c = await sendCamp();
    const nudge = await tpl("Nudge");
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: nudge }]);
    await q("update campaigns set status = 'running' where id = $1", [c]);
    const contact = async (email: string) => (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [email]))[0].id;
    const [ana, ben] = [await contact("ana@example.org"), await contact("ben@example.org")];
    const cc = async (co: string, status = "active", round = 1) =>
      (
        await q<{ id: string }>(
          "insert into campaign_contacts (campaign_id, contact_id, status, round) values ($1, $2, $3, $4) returning id",
          [c, co, status, round],
        )
      )[0].id;
    const msg = (ccId: string, step: number, status: string, hoursAgo: number, error: string | null = null) =>
      q(
        `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error)
         values ($1, $2, $3, now() - make_interval(hours => $4), $5,
                 case when $5 = 'sent' then now() - make_interval(hours => $4) end, $6)`,
        [ccId, step, mailbox, hoursAgo, status, error],
      );
    const anaCc = await cc(ana, "replied");
    await msg(anaCc, 0, "sent", 48);
    await msg(anaCc, 1, "cancelled", 20, "replied");
    const benCc = await cc(ben);
    await msg(benCc, 0, "sent", 5);

    const rows = await contactProgress(rep, c);
    expect(rows.map((r) => [r.email, r.status, r.round, r.messages.map((m) => [m.step_no, m.status, m.error])])).toEqual([
      ["ben@example.org", "active", 1, [[0, "sent", null]]],
      [
        "ana@example.org",
        "replied",
        1,
        [
          [0, "sent", null],
          [1, "cancelled", "replied"],
        ],
      ],
    ]);
    expect(rows.map((r) => r.replacedBy)).toEqual([null, null]);
    expect(rows[1].messages[0].sent_at).toBeInstanceOf(Date);
    expect(rows[1].messages[0].due_at).toBeInstanceOf(Date);
    expect(await contactProgress(otherRep, c)).toEqual([]);
  });
});

describe("Task 21: replaced rounds and the follow-up summary", () => {
  async function setup() {
    const c = await sendCamp();
    const nudge = await tpl("Nudge");
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: nudge },
      { delayDays: 3, templateId: nudge },
    ]);
    await q("update campaigns set status = 'running' where id = $1", [c]);
    const contact = async (email: string) => (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [email]))[0].id;
    const cc = async (co: string, status = "active", round = 1) =>
      (
        await q<{ id: string }>(
          "insert into campaign_contacts (campaign_id, contact_id, status, round) values ($1, $2, $3, $4) returning id",
          [c, co, status, round],
        )
      )[0].id;
    const msg = (ccId: string, step: number, status: string, hoursAgo: number, error: string | null = null) =>
      q(
        `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error)
         values ($1, $2, $3, now() - make_interval(hours => $4), $5,
                 case when $5 = 'sent' then now() - make_interval(hours => $4) end, $6)`,
        [ccId, step, mailbox, hoursAgo, status, error],
      );
    return { c, contact, cc, msg };
  }

  it("contactProgress says which rows a newer round of the same contact replaced", async () => {
    const { c, contact, cc, msg } = await setup();
    const ana = await contact("ana@example.org");
    const old = await cc(ana, "active", 1);
    await msg(old, 0, "sent", 100);
    const r2 = await cc(ana, "active", 2);
    await msg(r2, 0, "sent", 2);
    const rows = await contactProgress(rep, c);
    expect(rows.map((r) => [r.round, r.replacedBy])).toEqual([
      [2, null],
      [1, 2],
    ]);
  });

  it("followupSummaryRows returns every contact's latest round, past the 50-row table limit, RLS-scoped", async () => {
    const { c, contact, cc, msg } = await setup();
    // 60 contacts with only the first email sent: all waiting for follow-up 1.
    const ids = (
      await q<{ id: string }>(
        "insert into contacts (email) select 'bulk' || g || '@example.org' from generate_series(1, 60) g returning id",
      )
    ).map((r) => r.id);
    const ccIds = (
      await q<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[]) returning id",
        [c, ids],
      )
    ).map((r) => r.id);
    await q(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
       select unnest($1::uuid[]), 0, $2, now() - interval '2 hours', 'sent', now() - interval '2 hours'`,
      [ccIds, mailbox],
    );
    // Follow-up 1 sent, then replied before follow-up 2.
    const rex = await cc(await contact("rex@example.org"), "replied");
    await msg(rex, 0, "sent", 80);
    await msg(rex, 1, "sent", 50);
    await msg(rex, 2, "cancelled", 2, "replied");
    // Unsubscribed before follow-up 1.
    const una = await cc(await contact("una@example.org"), "unsubscribed");
    await msg(una, 0, "sent", 30);
    // First email failed.
    const fay = await cc(await contact("fay@example.org"));
    await msg(fay, 0, "failed", 3, "gmail_400:bad");
    // Two rounds: only round 2 counts (its first email is queued).
    const two = await contact("two@example.org");
    const two1 = await cc(two, "active", 1);
    await msg(two1, 0, "sent", 200);
    await msg(two1, 1, "sent", 170);
    await msg(await cc(two, "active", 2), 0, "queued", 0);

    expect((await contactProgress(rep, c)).length).toBe(50);
    const rows = await followupSummaryRows(rep, c);
    expect(rows.length).toBe(64);
    expect(rows.every((r) => r.replacedBy == null)).toBe(true);
    expect(followupCounts(rows, [1, 3], "send")).toEqual({
      contacts: 64,
      firstSent: 62,
      steps: [
        { step: 1, sent: 1, waiting: 61, replied: 0, bouncedUnsubscribed: 1, other: 1 },
        { step: 2, sent: 0, waiting: 61, replied: 1, bouncedUnsubscribed: 1, other: 1 },
      ],
    });
    expect(await followupSummaryRows(otherRep, c)).toEqual([]);
  });
});
