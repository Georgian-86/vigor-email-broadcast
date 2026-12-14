import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addContactsToCampaign } from "@/lib/campaign/add-contacts";
import { createDraftCampaign, setCampaignContacts, setCampaignMode, setCampaignTemplate } from "@/lib/campaign/draft";
import { saveTemplateStep, setFollowupSteps } from "@/lib/campaign/followups";
import { myTemplateOptions, reviewCheck } from "@/lib/campaign/queries";
import { FOLLOWUP_TEMPLATE_SUBJECT, followupTemplateInput } from "@/lib/campaign/followup-editor";
import { CampaignError, UnresolvedPlaceholders, scheduleCampaign } from "@/lib/campaign/schedule";
import { saveTemplate } from "@/lib/template/save";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

// Task 20 fix 1 (I1, PRD R5): follow-up templates are render- and policy-checked wherever the
// first email's is, and when follow-ups are set on a live campaign.
let pool: Pool;
let rep: string;
let mailbox: string;
let seq = 0;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];
const tpl = (body: string) =>
  saveTemplate(rep, { name: `T${seq++}`, subject: "Hello {{first_name|there}}", body_text: body, body_html: null }).then((t) => t.id);
const contact = async (company: string | null) =>
  (
    await q<{ id: string }>("insert into contacts (email, first_name, company) values ($1, 'Ana', $2) returning id", [
      `p${seq++}@example.org`,
      company,
    ])
  )[0].id;

async function draft(contacts: string[]) {
  const id = await createDraftCampaign(rep, { name: `C${seq++}`, mailboxId: mailbox });
  await setCampaignMode(rep, id, "send");
  await setCampaignTemplate(rep, id, await tpl("Hi {{first_name}}"));
  await setCampaignContacts(rep, id, contacts);
  return id;
}
const caught = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e) {
    return e;
  }
  throw new Error("expected a refusal");
};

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
  mailbox = await createMailbox(rep, { email: "rita@vigor.test" });
});

describe("review and scheduling check follow-up bodies", () => {
  it("reviewCheck names the follow-up whose body lacks a value; the subject is ignored", async () => {
    const c = await draft([await contact(null)]);
    const subjectOnly = await saveTemplate(rep, { name: "S", subject: "{{company}}", body_text: "Still keen?", body_html: null });
    await setFollowupSteps(rep, c, [
      { delayDays: 1, templateId: subjectOnly.id },
      { delayDays: 3, templateId: await tpl("About {{company}}") },
    ]);
    const check = await reviewCheck(rep, c);
    expect(check).toMatchObject({ ok: false, kind: "unresolved", step: 2, total: 1 });
    expect(!check.ok && check.kind === "unresolved" && check.rows[0].missing).toEqual(["company"]);
  });

  it("reviewCheck refuses a follow-up template that breaks the policy", async () => {
    const c = await draft([await contact("Halyard")]);
    const t = await tpl("Fine");
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: t }]);
    // Stored before the policy existed (or edited around it): the check is at use, not only at save.
    await q("update templates set body_html = '<p>Hi</p><img src=\"https://t.example/p.gif\">' where id = $1", [t]);
    expect(await reviewCheck(rep, c)).toMatchObject({ ok: false, kind: "template", message: expect.stringContaining("Follow-up 1") });
  });

  it("scheduleCampaign refuses, queues nothing, and names the follow-up", async () => {
    const c = await draft([await contact(null), await contact("Halyard")]);
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl("About {{company}}") }]);
    const err = await caught(scheduleCampaign(c, rep));
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    expect((err as UnresolvedPlaceholders).step).toBe(1);
    expect((err as UnresolvedPlaceholders).total).toBe(1);
    expect(await q("select 1 from messages")).toHaveLength(0);
    // A fallback fixes it.
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl("About {{company|your team}}") }]);
    expect((await scheduleCampaign(c, rep)).queued).toBe(2);
  });

  it("addContactsToCampaign refuses a contact the follow-up cannot render for", async () => {
    const c = await draft([await contact("Halyard")]);
    await setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl("About {{company}}") }]);
    await scheduleCampaign(c, rep);
    const err = await caught(addContactsToCampaign(rep, c, [await contact(null)]));
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    expect((err as UnresolvedPlaceholders).step).toBe(1);
    expect(await q("select 1 from messages")).toHaveLength(1);
  });
});

describe("setFollowupSteps checks the templates it adds", () => {
  it("on a live campaign, refuses a body that does not render for its active contacts", async () => {
    const c = await draft([await contact(null)]);
    await scheduleCampaign(c, rep);
    const err = await caught(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl("About {{company}}") }]));
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    expect((err as UnresolvedPlaceholders).step).toBe(1);
    expect((err as UnresolvedPlaceholders).rows).toEqual([{ email: expect.stringMatching(/@example\.org$/), missing: ["company"] }]);
    expect(await q("select 1 from campaign_steps where campaign_id = $1 and step_no > 0", [c])).toHaveLength(0);
  });

  it("on a draft, saves (the review step checks later) but still applies the policy", async () => {
    const c = await draft([await contact(null)]);
    await expect(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: await tpl("About {{company}}") }])).resolves.toEqual({
      steps: 1,
      cancelled: 0,
    });
    const bad = await tpl("Fine");
    await q("update templates set body_html = '<p>Hi</p><img src=\"https://t.example/p.gif\">' where id = $1", [bad]);
    const err = await caught(setFollowupSteps(rep, c, [{ delayDays: 2, templateId: bad }]));
    expect(err).toBeInstanceOf(CampaignError);
    expect((err as CampaignError).code).toBe("template_invalid");
    expect((err as Error).message).toContain("Follow-up 1");
  });
});

describe("saveTemplateStep (one transaction)", () => {
  it("a refused follow-up set leaves the first email's template unchanged", async () => {
    const c = await draft([await contact("Halyard")]);
    const before = await q<{ template_id: string }>("select template_id from campaign_steps where campaign_id = $1 and step_no = 0", [c]);
    const next = await tpl("A new opener");
    const withFiles = await tpl("Deck attached");
    await q("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 10, 'application/pdf')", ["a".repeat(64)]);
    await q("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'deck.pdf')", [withFiles, "a".repeat(64)]);
    const err = await caught(saveTemplateStep(rep, c, next, [{ delayDays: 1, templateId: withFiles }]));
    expect((err as CampaignError).code).toBe("followup_attachments");
    expect(await q("select template_id from campaign_steps where campaign_id = $1 and step_no = 0", [c])).toEqual(before);
    await expect(saveTemplateStep(rep, c, next, [{ delayDays: 1, templateId: await tpl("Nudge") }])).resolves.toBeUndefined();
    expect(await q("select step_no from campaign_steps where campaign_id = $1 order by step_no", [c])).toEqual([
      { step_no: 0 },
      { step_no: 1 },
    ]);
    // Bad shapes are refused before anything is written.
    expect(((await caught(saveTemplateStep(rep, c, before[0].template_id, [{ delayDays: 0, templateId: next }]))) as CampaignError).code).toBe(
      "followups_invalid",
    );
    expect(await q("select template_id from campaign_steps where campaign_id = $1 and step_no = 0", [c])).toEqual([{ template_id: next }]);
  });
});

describe("Task 21 Part B: a follow-up template written in place", () => {
  it("is a normal template (Templates page path), listed for the owner, and still render-checked when follow-ups are saved", async () => {
    const c = await draft([await contact(null)]);
    await scheduleCampaign(c, rep);
    const { id } = await saveTemplate(rep, followupTemplateInput("Nudge 2", "Hi {{first_name}}, any thoughts on {{company}}?"));
    expect(await q("select owner_id, subject, body_html from templates where id = $1", [id])).toEqual([
      { owner_id: rep, subject: FOLLOWUP_TEMPLATE_SUBJECT, body_html: null },
    ]);
    expect((await myTemplateOptions(rep)).map((t) => t.name)).toContain("Nudge 2");
    // The live render check still names the missing value; nothing is saved.
    const err = await caught(setFollowupSteps(rep, c, [{ delayDays: 1, templateId: id }]));
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    expect((err as UnresolvedPlaceholders).rows[0].missing).toEqual(["company"]);
    expect(await q("select 1 from campaign_steps where campaign_id = $1 and step_no > 0", [c])).toHaveLength(0);
  });

  it("goes through the same validation: an empty body is refused and nothing is stored", async () => {
    const before = (await q("select count(*)::int as n from templates"))[0];
    await expect(saveTemplate(rep, followupTemplateInput("Empty", "  "))).rejects.toMatchObject({
      errors: { body_text: expect.any(String) },
    });
    expect((await q("select count(*)::int as n from templates"))[0]).toEqual(before);
  });
});

