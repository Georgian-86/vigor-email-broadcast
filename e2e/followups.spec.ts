import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

// Task 20 (advice Task D): follow-ups in the wizard, on the review step and on the live campaign
// page, against `next dev` with SENDING_ENABLED=false. Seeds the dev bypass user's mailbox,
// contacts, templates and two live campaigns in vigor_dev, and removes exactly those rows afterwards.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const MAILBOX = DEV_EMAIL;
const CONTACTS = [
  "rosa.lind@tidewater-studio.example", // wizard
  "tomas.berg@northlight-digital.example", // wizard
  "leah.park@copperline-media.example", // live, no follow-ups yet
  "omar.haddad@kestrel-works.example", // live with follow-ups: replied
  "ines.roth@bluefjord-labs.example", // live with follow-ups: follow-up 1 sent
];
const TEMPLATE_NAMES = ["Opener", "Quick nudge", "Deck nudge", "Kestrel nudge"];
const CAMPAIGN_NAMES = ["Tidewater outreach", "Copperline outreach, live", "Kestrel outreach, live"];

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});
const seeded = { bare: "", withFollowups: "", opener: "", nudge: "" };
const SHA = "f".repeat(64);

async function cleanup() {
  const camps = await pool.query<{ id: string }>(
    "select c.id from campaigns c join mailboxes m on m.id = c.mailbox_id where m.email = $1 and c.name = any($2)",
    [MAILBOX, CAMPAIGN_NAMES],
  );
  const tpls = await pool.query<{ id: string }>(
    "select t.id from templates t join profiles p on p.id = t.owner_id where p.email = $1 and t.name = any($2)",
    [DEV_EMAIL, TEMPLATE_NAMES],
  );
  await pool.query("delete from events where entity_id = any($1::uuid[])", [[...camps.rows, ...tpls.rows].map((r) => r.id)]);
  await pool.query("delete from campaigns where id = any($1::uuid[])", [camps.rows.map((r) => r.id)]); // cascades
  await pool.query("delete from templates where id = any($1::uuid[])", [tpls.rows.map((r) => r.id)]);
  await pool.query(
    "delete from attachment_blobs b where b.sha256 = $1 and not exists (select 1 from template_attachments ta where ta.blob_sha256 = b.sha256)",
    [SHA],
  );
  await pool.query("delete from contacts where email = any($1)", [CONTACTS]);
  await pool.query("delete from mailboxes where email = $1", [MAILBOX]);
}

async function seed() {
  const found = await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL]);
  const userId =
    found.rows[0]?.id ??
    (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL])).rows[0].id;
  await pool.query("update profiles set full_name = 'Maya Chen' where id = $1", [userId]);
  const mailboxId = (
    await pool.query<{ id: string }>(
      "insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'active', 'dwd') returning id",
      [MAILBOX, userId],
    )
  ).rows[0].id;
  const contactIds: string[] = [];
  for (const email of CONTACTS) {
    const [first, last] = email.split("@")[0].split(".");
    const r = await pool.query<{ id: string }>(
      "insert into contacts (email, first_name, last_name, company, domain) values ($1, initcap($2), initcap($3), " +
        "initcap(replace(split_part(split_part($1, '@', 2), '.', 1), '-', ' ')), split_part($1, '@', 2)) returning id",
      [email, first, last],
    );
    contactIds.push(r.rows[0].id);
  }
  const tpl = async (name: string, subject: string, body: string) =>
    (
      await pool.query<{ id: string }>(
        "insert into templates (owner_id, name, subject, body_text) values ($1, $2, $3, $4) returning id",
        [userId, name, subject, body],
      )
    ).rows[0].id;
  seeded.opener = await tpl(
    "Opener",
    "Launch sites for {{company|your studio}}",
    "Hi {{first_name|there}},\n\nWe build launch sites for studios. Open to a short call?\n\nMaya",
  );
  seeded.nudge = await tpl("Quick nudge", "unused", "Hi {{first_name|there}},\n\nJust bringing this back to the top of your inbox.\n\nMaya");
  const deck = await tpl("Deck nudge", "unused", "Hi {{first_name|there}},\n\nOur deck is attached.\n\nMaya");
  await pool.query("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, 100, 'application/pdf') on conflict do nothing", [SHA]);
  await pool.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'Deck.pdf')", [deck, SHA]);

  /** A running send-mode campaign: steps are added while it is a draft (0013), then it goes live. */
  async function live(name: string, delays: number[]) {
    const id = (
      await pool.query<{ id: string }>(
        `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
         values ($1, $2, $3, 'send', 'draft', 'Asia/Kolkata', '00:00', '24:00', '{1,2,3,4,5,6,7}', now() - interval '3 days')
         returning id`,
        [userId, mailboxId, name],
      )
    ).rows[0].id;
    await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [id, seeded.opener]);
    for (const [i, d] of delays.entries()) {
      await pool.query("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, $2, $3, $4)", [
        id,
        i + 1,
        seeded.nudge,
        d,
      ]);
    }
    await pool.query("update campaigns set status = 'running' where id = $1", [id]);
    return id;
  }
  async function member(campaignId: string, contactId: string, status = "active") {
    return (
      await pool.query<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id, status) values ($1, $2, $3) returning id",
        [campaignId, contactId, status],
      )
    ).rows[0].id;
  }
  async function msg(cc: string, step: number, status: string, hoursAgo: number, error: string | null = null) {
    await pool.query(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error, gmail_thread_id, subject)
       values ($1, $2, $3, now() - make_interval(hours => $4), $5,
               case when $5 = 'sent' then now() - make_interval(hours => $4) end, $6, 'th_e2e', 'Launch sites for you')`,
      [cc, step, mailboxId, hoursAgo, status, error],
    );
  }

  seeded.bare = await live(CAMPAIGN_NAMES[1], []);
  await msg(await member(seeded.bare, contactIds[2]), 0, "sent", 5);

  seeded.withFollowups = await live(CAMPAIGN_NAMES[2], [1, 3]);
  const omar = await member(seeded.withFollowups, contactIds[3], "replied");
  await msg(omar, 0, "sent", 60);
  await msg(omar, 1, "cancelled", 30, "replied");
  const ines = await member(seeded.withFollowups, contactIds[4]);
  await msg(ines, 0, "sent", 50);
  await msg(ines, 1, "sent", 26);
}

test.describe.configure({ mode: "serial" });
test.use({ timezoneId: "America/New_York", viewport: { width: 1440, height: 900 } });
test.beforeAll(async () => {
  await cleanup();
  await seed();
});
test.afterAll(async () => {
  await cleanup();
  await pool.end();
});

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
async function shot(page: Page, name: string) {
  await page.addStyleTag({ content: "[data-wizard-footer]{position:static !important}" });
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: "disabled" });
}
async function useDark(page: Page) {
  await page.context().addCookies([{ name: "theme", value: "dark", url: "http://localhost:3000" }]);
}
const steps = async (campaignId: string) =>
  (
    await pool.query<{ step_no: number; delay_days: number; template_id: string }>(
      "select step_no, delay_days, template_id from campaign_steps where campaign_id = $1 and step_no > 0 order by step_no",
      [campaignId],
    )
  ).rows.map((r) => [r.step_no, r.delay_days, r.template_id]);
const dayInputs = (page: Page) => page.getByRole("spinbutton", { name: /^Follow-up \d day$/ });

test("wizard → review: follow-ups are optional, default to days 1, 3, 7 and 9, and schedule with the campaign", async ({
  page,
}) => {
  await useDark(page);
  await page.goto("/campaigns/new");
  await page.getByLabel("Campaign name").fill(CAMPAIGN_NAMES[0]);
  await page.getByRole("button", { name: "Start with contacts" }).click();
  for (const email of CONTACTS.slice(0, 2)) {
    await page.getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) }).click();
  }
  await page.getByRole("button", { name: "Continue with 2 contacts" }).click();

  // Template: a delegated mailbox starts in Gmail drafts mode, so follow-ups are hidden with a reason.
  await expect(page.locator('[aria-current="step"]')).toContainText("Template");
  await expect(page.getByText("Choose Send automatically on the next step, then come back here to add follow-ups.")).toBeVisible();
  await expect(page.getByRole("switch", { name: "Set follow-ups" })).toHaveCount(0);
  await page.getByRole("combobox", { name: "Template" }).click();
  await page.getByRole("option", { name: "Opener" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("radio", { name: /Send automatically/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText("Schedule");
  await page.getByRole("button", { name: "Continue" }).click();

  // Review: none yet; Change goes back to the Template step, where they now show.
  const review = page.getByRole("region", { name: "Review" });
  const row = review.locator("dl > div").filter({ has: page.locator("dt", { hasText: /^Follow-ups$/ }) });
  await expect(row).toContainText("None");
  await row.getByRole("link", { name: "Change" }).click();

  await expect(page.locator('[aria-current="step"]')).toContainText("Template");
  const toggle = page.getByRole("switch", { name: "Set follow-ups" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(dayInputs(page)).toHaveCount(0); // collapsed
  await toggle.click();
  await expect(dayInputs(page)).toHaveCount(4);
  for (const [i, d] of ["1", "3", "7", "9"].entries()) await expect(dayInputs(page).nth(i)).toHaveValue(d);
  // Fixed subject, no subject field.
  await expect(page.getByText("Re: Launch sites for {{company|your studio}}")).toBeVisible();
  await expect(page.getByText("Follow-ups stop when the contact replies. Adding a step locks its template.")).toBeVisible();
  // Templates with files are listed but cannot be picked.
  await page.getByRole("combobox", { name: "Template for all follow-ups" }).click();
  await expect(page.getByRole("option", { name: /Deck nudge \(has files, not allowed in follow-ups\)/ })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("option", { name: "Quick nudge" }).click();
  await expect(page.getByRole("combobox", { name: "Template for all follow-ups" })).toHaveText(/Quick nudge/);
  await settle(page);
  await shot(page, "wizard-template-followups-dark");

  // A bad day is caught before saving.
  await dayInputs(page).nth(1).fill("1");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Each follow-up must come later than the one before it." })).toBeVisible();
  await dayInputs(page).nth(1).fill("3");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText("Mode");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator('[aria-current="step"]')).toContainText("Schedule");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.locator('[aria-current="step"]')).toContainText("Review");
  await expect(row).toContainText("Days 1, 3, 7 and 9, using Quick nudge");
  await expect(review.getByText("Follow-ups add sends up to 9 days after each first email.")).toBeVisible();
  const id = new URL(page.url()).searchParams.get("id")!;
  expect(await steps(id)).toEqual([
    [1, 1, seeded.nudge],
    [2, 3, seeded.nudge],
    [3, 7, seeded.nudge],
    [4, 9, seeded.nudge],
  ]);
  await settle(page);
  await shot(page, "wizard-review-followups-dark");
  await page.getByRole("button", { name: "Send 2 emails now" }).click();

  // Live: the same editor, on, with the saved days; edits apply to follow-ups not sent yet.
  await expect(page).toHaveURL(new RegExp(`/campaigns/${id}$`));
  await expect(page.getByText("Follow-ups: day 1 (Quick nudge), day 3 (Quick nudge), day 7 (Quick nudge) and day 9 (Quick nudge).")).toBeVisible();
  await page.getByText("Change follow-ups").click();
  await expect(page.getByRole("switch", { name: "Set follow-ups" })).toHaveAttribute("aria-checked", "true");
  for (const [i, d] of ["1", "3", "7", "9"].entries()) await expect(dayInputs(page).nth(i)).toHaveValue(d);
  await page.getByRole("button", { name: "Remove follow-up 4" }).click();
  await page.getByRole("button", { name: "Save follow-ups" }).click();
  await expect(page.getByText("Follow-ups saved: 3 steps", { exact: true })).toBeVisible();
  await expect.poll(() => steps(id)).toEqual([
    [1, 1, seeded.nudge],
    [2, 3, seeded.nudge],
    [3, 7, seeded.nudge],
  ]);

  // Leave the contacts free.
  await page.getByRole("button", { name: "Cancel campaign" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
  await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
  // Stopped: the follow-ups card is gone, so nothing can change them.
  await expect(page.getByText("Change follow-ups")).toHaveCount(0);
  await expect(page.getByRole("switch", { name: "Set follow-ups" })).toHaveCount(0);
});

test("a live campaign without follow-ups can add them after launch", async ({ page }) => {
  await page.goto(`/campaigns/${seeded.bare}`);
  await expect(page.getByText("No follow-ups. Vigor can email people again in the same thread if they don't reply.")).toBeVisible();
  await page.getByText("Change follow-ups").click();
  const toggle = page.getByRole("switch", { name: "Set follow-ups" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(page.getByRole("button", { name: "Save follow-ups" })).toHaveCount(0);
  await toggle.click();
  await page.getByRole("combobox", { name: "Template for all follow-ups" }).click();
  await page.getByRole("option", { name: "Quick nudge" }).click();
  await page.getByRole("button", { name: "Save follow-ups" }).click();
  await expect(page.getByText("Follow-ups saved: 4 steps", { exact: true })).toBeVisible();
  await expect.poll(() => steps(seeded.bare)).toHaveLength(4);
  // The first email went 5 hours ago: follow-up 1 is due a day after it.
  await page.getByText("Show details").click();
  const progress = page.getByRole("region", { name: "Each person" });
  await expect(progress.getByRole("row", { name: /leah\.park/ })).toContainText(
    /First email sent (today|tomorrow|\w{3} \d{1,2} \w{3}( \d{4})?) at \d{1,2}:\d{2} [AP]M, next not before (today|tomorrow|\w{3} \d{1,2} \w{3}( \d{4})?)$/,
  );
});

test("per-contact progress reads 'Stopped: replied' and the next follow-up, in IST", async ({ page }) => {
  await useDark(page);
  await page.goto(`/campaigns/${seeded.withFollowups}`);
  const card = page.getByRole("region", { name: "Follow-ups" });
  await expect(card).toContainText("Follow-ups: day 1 (Quick nudge) and day 3 (Quick nudge). They stop when someone replies.");
  // Ines got follow-up 1: what was sent stays, changes apply to the rest.
  await expect(card).toContainText("Follow-ups already sent stay as they were. Changes apply to the ones not sent yet.");
  await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText("1 replied");
  await page.getByText("Show details").click();
  const progress = page.getByRole("region", { name: "Each person" });
  await expect(progress.getByRole("row", { name: /omar\.haddad/ })).toContainText("Stopped: replied");
  await expect(progress.getByRole("row", { name: /ines\.roth/ })).toContainText(
    /Follow-up 1 of 2 sent (today|tomorrow|\w{3} \d{1,2} \w{3}( \d{4})?) at \d{1,2}:\d{2} [AP]M, next not before (today|tomorrow|\w{3} \d{1,2} \w{3}( \d{4})?)$/,
  );
  await expect(page.getByText("Days 1 and 3, using Quick nudge")).toBeVisible();
  await expect(page.getByRole("row", { name: /omar\.haddad.*Follow-up 1: Contact replied/ })).toBeVisible();
  await settle(page);
  await shot(page, "campaign-followups-dark");
});

test("Task 21: the summary counts every contact, and a follow-up template can be written in place", async ({ page }) => {
  await useDark(page);
  await page.goto(`/campaigns/${seeded.withFollowups}`);

  // Summary: Omar replied before follow-up 1; Ines got follow-up 1 and waits for follow-up 2.
  await page.getByText("Show details").click();
  const summary = page.getByRole("region", { name: "Follow-up progress" });
  await expect(summary.getByText("First email sent to 2 of 2 people")).toBeVisible();
  const cells = async (step: number) =>
    (await summary.getByRole("row", { name: new RegExp(`^Follow-up ${step}\\b`) }).getByRole("cell").allTextContents()).map((t) =>
      t.trim(),
    );
  // Step · Sent · Waiting · Replied · Stopped
  expect(await cells(1)).toEqual(["Follow-up 1", "1", "0", "1", "0"]);
  expect(await cells(2)).toEqual(["Follow-up 2", "0", "1", "1", "0"]);

  // Write a template from the follow-ups editor.
  await page.getByText("Change follow-ups").click();
  await page.getByRole("button", { name: "New follow-up template", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "New follow-up template" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Re: Launch sites for {{company|your studio}}")).toBeVisible();
  await expect(dialog.getByText("(automatic)")).toBeVisible();
  await expect(dialog.getByLabel("Name")).toBeFocused();
  // Esc closes it; nothing is kept.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "New follow-up template", exact: true }).click();
  // Empty: refused with field errors, nothing saved.
  await dialog.getByRole("button", { name: "Save template" }).click();
  await expect(dialog.getByText("Give the template a name so you can find it in the campaign wizard.")).toBeVisible();
  await expect(dialog.getByText("Write the plain-text version.", { exact: false })).toBeVisible();
  const named = async () =>
    (await pool.query("select subject from templates where name = 'Kestrel nudge'")).rows as { subject: string }[];
  expect(await named()).toEqual([]);

  await dialog.getByLabel("Name").fill("Kestrel nudge");
  await dialog.getByLabel("Body").fill("Hi {{first_name|there}},\n\n{Any|Some} thoughts on the launch site idea?\n\nMaya");
  await settle(page);
  await page.screenshot({ path: path.join(OUT, "campaign-followup-template-dark.png"), animations: "disabled" });
  await dialog.getByRole("button", { name: "Save template" }).click();
  await expect(dialog).toHaveCount(0);
  expect(await named()).toEqual([{ subject: "Following up" }]);
  const created = (await pool.query<{ id: string }>("select id from templates where name = 'Kestrel nudge'")).rows[0].id;

  // Picked where it was opened; saving the follow-ups uses it (and still checks it renders).
  await expect(page.getByRole("combobox", { name: "Template for all follow-ups" })).toHaveText(/Kestrel nudge/);
  await page.getByRole("button", { name: "Save follow-ups" }).click();
  await expect(page.getByText("Follow-ups saved: 2 steps", { exact: true })).toBeVisible();
  await expect.poll(() => steps(seeded.withFollowups)).toEqual([
    [1, 1, created],
    [2, 3, created],
  ]);

  // A normal template: on the Templates page like any other.
  await page.goto("/templates");
  await expect(page.getByText("Kestrel nudge")).toBeVisible();
  // Fix 1: marked as a follow-up template (its subject is a stand-in).
  await expect(page.getByRole("row", { name: /Kestrel nudge/ }).getByText("Follow-up", { exact: true })).toBeVisible();
  await expect(page.getByRole("row", { name: /Quick nudge/ }).getByText("Follow-up", { exact: true })).toHaveCount(0);
});

