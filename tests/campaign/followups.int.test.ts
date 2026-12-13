import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDraftCampaign, setCampaignMode, setCampaignTemplate } from "@/lib/campaign/draft";
import { setFollowupSteps } from "@/lib/campaign/followups";
import { TemplateLocked, saveTemplate } from "@/lib/template/save";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

let pool: Pool;
let rep: string;
let otherRep: string;
let admin: string;
let mailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

const tpl = (owner: string) =>
  saveTemplate(owner, { name: `T${seq++}`, subject: "Hi {{first_name}}", body_text: "Just checking in.", body_html: null }).then(
    (t) => t.id,
  );

const steps = (campaignId: string) =>
  q<{ step_no: number; delay_days: number; template_id: string }>(
    "select step_no, delay_days, template_id from campaign_steps where campaign_id = $1 order by step_no",
    [campaignId],
  );

/** A send-mode draft with a step-0 template, optionally moved to `status` afterwards. */
async function camp(status = "draft"): Promise<string> {
  const id = await createDraftCampaign(rep, { name: `C${seq++}`, mailboxId: mailbox });
  await setCampaignMode(rep, id, "send");
  await setCampaignTemplate(rep, id, await tpl(rep));
  if (status !== "draft") await q("update campaigns set status = $2 where id = $1", [id, status]);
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
     delete from contacts; delete from mailboxes; delete from profiles; delete from auth.users`,
  );
  rep = await createUser("rita@vigor.test");
  otherRep = await createUser("omar@vigor.test");
  admin = await createUser("ada@vigor.test", "admin");
  mailbox = await createMailbox(rep, { email: "rita@vigor.test" });
});

describe("setFollowupSteps", () => {
  it("writes steps 1..n with their delays, replacing what was there", async () => {
    const c = await camp();
    const [a, b] = [await tpl(rep), await tpl(rep)];
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: a },
      { delayDays: 3, templateId: a },
      { delayDays: 7, templateId: b },
      { delayDays: 9, templateId: b },
    ]);
    expect((await steps(c)).map((s) => [s.step_no, s.delay_days])).toEqual([
      [0, 0],
      [1, 1],
      [2, 3],
      [3, 7],
      [4, 9],
    ]);
    await setFollowupSteps(rep, c, [
      { delayDays: 2, templateId: b },
      { delayDays: 5, templateId: a },
    ]);
    expect((await steps(c)).map((s) => [s.step_no, s.delay_days, s.template_id])).toEqual([
      [0, 0, expect.any(String)],
      [1, 2, b],
      [2, 5, a],
    ]);
    await setFollowupSteps(rep, c, []);
    expect((await steps(c)).map((s) => s.step_no)).toEqual([0]);
    const ev = await q<{ payload: Record<string, unknown> }>("select payload from events where type = 'campaign.followups_set'");
    expect(ev.map((e) => e.payload)).toEqual([
      { steps: 4, cancelled: 0 },
      { steps: 2, cancelled: 0 },
      { steps: 0, cancelled: 0 },
    ]);
  });

  it("refuses more than 4 steps, non-integer, out-of-range or non-increasing delays", async () => {
    const c = await camp();
    const t = await tpl(rep);
    const bad: number[][] = [[1, 2, 3, 4, 5], [0], [31], [1.5], [3, 3], [5, 2], [Number.NaN]];
    for (const days of bad) {
      await expect(
        setFollowupSteps(rep, c, days.map((d) => ({ delayDays: d, templateId: t }))),
      ).rejects.toMatchObject({ code: "followups_invalid" });
    }
    await expect(setFollowupSteps(rep, c, "x" as never)).rejects.toMatchObject({ code: "followups_invalid" });
    expect((await steps(c)).map((s) => s.step_no)).toEqual([0]);
    await expect(
      setFollowupSteps(rep, c, [
        { delayDays: 1, templateId: t },
        { delayDays: 30, templateId: t },
      ]),
    ).resolves.toBeDefined();
  });

  it("only takes the campaign owner's templates", async () => {
    const c = await camp();
    const theirs = await tpl(otherRep);
    const adminTpl = await tpl(admin);
    await expect(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: theirs }])).rejects.toMatchObject({
      code: "no_template",
    });
    await expect(setFollowupSteps(admin, c, [{ delayDays: 1, templateId: adminTpl }])).rejects.toMatchObject({
      code: "template_not_owned",
    });
    await expect(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: "nope" }])).rejects.toMatchObject({
      code: "followups_invalid",
    });
    await expect(
      setFollowupSteps(rep, c, [{ delayDays: 1, templateId: "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11" }]),
    ).rejects.toMatchObject({ code: "no_template" });
    // An admin may set the rep's own templates on the rep's campaign.
    await expect(setFollowupSteps(admin, c, [{ delayDays: 1, templateId: await tpl(rep) }])).resolves.toBeDefined();
  });

  it("refuses templates with attachments", async () => {
    const c = await camp();
    const t = await tpl(rep);
    const sha = "b".repeat(64);
    await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 10, 'application/pdf')", [sha]);
    await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [t, sha]);
    await expect(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: t }])).rejects.toMatchObject({
      code: "followup_attachments",
    });
  });

  it("refuses draft-mode, finished and other people's campaigns", async () => {
    const t = await tpl(rep);
    const one = [{ delayDays: 1, templateId: t }];
    const drafting = await createDraftCampaign(rep, { name: "d", mailboxId: mailbox });
    await setCampaignMode(rep, drafting, "draft");
    await expect(setFollowupSteps(rep, drafting, one)).rejects.toMatchObject({ code: "followups_draft_mode" });
    await expect(setFollowupSteps(rep, await camp("cancelled"), one)).rejects.toMatchObject({ code: "not_editable" });
    // completed is not final (adding contacts reopens it), so its follow-ups stay editable.
    await expect(setFollowupSteps(rep, await camp("completed"), one)).resolves.toBeDefined();
    await expect(setFollowupSteps(otherRep, await camp(), one)).rejects.toMatchObject({ code: "not_found" });
    await expect(setFollowupSteps(rep, "not-a-uuid", one)).rejects.toMatchObject({ code: "not_found" });
  });

  it("works on a live campaign and locks the template it adds (R28)", async () => {
    const c = await camp("running");
    const t = await tpl(rep);
    await setFollowupSteps(rep, c, [{ delayDays: 2, templateId: t }]);
    await expect(
      saveTemplate(rep, { id: t, name: "x", subject: "Hi", body_text: "changed", body_html: null }),
    ).rejects.toBeInstanceOf(TemplateLocked);
  });

  it("cancels queued follow-ups whose step was removed and re-times those whose delay changed", async () => {
    const c = await camp("running");
    const t = await tpl(rep);
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: t },
      { delayDays: 3, templateId: t },
    ]);
    const contact = async () =>
      (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [`p${seq++}@example.org`]))[0].id;
    const member = async () =>
      (
        await q<{ id: string }>("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id", [
          c,
          await contact(),
        ])
      )[0].id;
    const ins = (cc: string, step: number, status: string, sentHoursAgo: number | null, due = "now()") =>
      q(
        `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
         values ($1, $2, $3, ${due}, $4, case when $5::float8 is null then null else now() - make_interval(secs => $5::float8 * 3600) end)`,
        [cc, step, mailbox, status, sentHoursAgo],
      );
    // a: step 2 queued (will be removed). b: step 1 queued (kept, delay 1 -> 4). d: step 2 sending (untouched).
    const a = await member();
    await ins(a, 0, "sent", 100);
    await ins(a, 1, "sent", 70);
    await ins(a, 2, "queued", null);
    const b = await member();
    await ins(b, 0, "sent", 30);
    await ins(b, 1, "queued", null);
    const d = await member();
    await ins(d, 0, "sent", 100);
    await ins(d, 1, "sent", 70);
    await ins(d, 2, "sending", null);

    const res = await setFollowupSteps(rep, c, [{ delayDays: 4, templateId: t }]);
    expect(res).toEqual({ steps: 1, cancelled: 1 });
    const status = async (cc: string, step: number) =>
      (
        await q<{ status: string; error: string | null; due_at: Date }>(
          "select status, error, due_at from messages where campaign_contact_id = $1 and step_no = $2",
          [cc, step],
        )
      )[0];
    expect(await status(a, 2)).toMatchObject({ status: "cancelled", error: "step_removed" });
    expect(await status(d, 2)).toMatchObject({ status: "sending", error: null });
    const kept = await status(b, 1);
    expect(kept.status).toBe("queued");
    const [{ sent_at }] = await q<{ sent_at: Date }>(
      "select sent_at from messages where campaign_contact_id = $1 and step_no = 0",
      [b],
    );
    expect(kept.due_at.getTime()).toBe(sent_at.getTime() + 4 * 24 * 3600_000);
    const ev = await q<{ entity_id: string; payload: { error: string } }>(
      "select entity_id, payload from events where type = 'message.cancelled'",
    );
    expect(ev.map((e) => e.payload.error)).toEqual(["step_removed"]);
  });

  it("waits for a materialiser run that holds the campaign, then cancels the row it queued", async () => {
    const c = await camp("running");
    const t = await tpl(rep);
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: t },
      { delayDays: 3, templateId: t },
    ]);
    const co = (await q<{ id: string }>("insert into contacts (email) values ($1) returning id", [`p${seq++}@example.org`]))[0].id;
    const cc = (await q<{ id: string }>("insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id", [c, co]))[0].id;
    for (const [step, h] of [
      [0, 80],
      [1, 50],
    ]) {
      await q(
        `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
         values ($1, $2, $3, now(), 'sent', now() - make_interval(hours => $4))`,
        [cc, step, mailbox, h],
      );
    }
    const mat = await pool.connect();
    let edit: Promise<{ steps: number; cancelled: number }>;
    try {
      await mat.query("begin");
      expect((await mat.query<{ n: number }>("select enqueue_due_followups() as n")).rows[0].n).toBe(1);
      edit = setFollowupSteps(rep, c, [{ delayDays: 1, templateId: t }]);
      await new Promise((r) => setTimeout(r, 200)); // the edit is now blocked on the campaign lock
      await mat.query("commit");
    } finally {
      mat.release();
    }
    expect(await edit).toEqual({ steps: 1, cancelled: 1 });
    expect(
      await q("select status, error from messages where campaign_contact_id = $1 and step_no = 2", [cc]),
    ).toEqual([{ status: "cancelled", error: "step_removed" }]);
  });

  it("switching a draft to draft mode drops its follow-ups", async () => {
    const c = await camp();
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl(rep) }]);
    await setCampaignMode(rep, c, "draft");
    expect((await steps(c)).map((s) => s.step_no)).toEqual([0]);
  });
});
