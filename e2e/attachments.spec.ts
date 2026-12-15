import { expect, test, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

// Task 14: template attachments, against `next dev` with SENDING_ENABLED=false and the local
// attachment store (ATTACHMENT_STORE_DIR, playwright.config.ts) standing in for Supabase Storage.
// Seeds the dev bypass user's mailbox, two contacts, two templates and two campaigns in vigor_dev,
// and removes exactly those rows afterwards.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const MAILBOX = DEV_EMAIL;
const CONTACTS = ["ines.vale@quarrylight-studio.example", "otto.brandt@saltmarsh-digital.example"];
const TEMPLATE_NAMES = ["Deck follow-up", "Deck follow-up (live)"];
const CAMPAIGN_NAMES = ["Deck outreach, spring", "Deck outreach, live"];
const PDF = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n".repeat(20));
const LOCKED_PDF = Buffer.from("%PDF-1.4\n% locked template file\n%%EOF\n".repeat(30));
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});
const seeded = { template: "", lockedTemplate: "", draft: "", live: "", mailbox: "", contact: "" };

async function cleanup() {
  await pool.query(
    "delete from campaigns c using mailboxes m where m.id = c.mailbox_id and m.email = $1 and c.name = any($2)",
    [MAILBOX, CAMPAIGN_NAMES],
  );
  await pool.query(
    "delete from templates t using profiles p where p.id = t.owner_id and p.email = $1 and t.name = any($2)",
    [DEV_EMAIL, TEMPLATE_NAMES],
  );
  await pool.query(
    "delete from attachment_blobs b where b.sha256 = any($1) and not exists (select 1 from template_attachments ta where ta.blob_sha256 = b.sha256)",
    [[sha(PDF), sha(LOCKED_PDF)]],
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
  const mb = await pool.query<{ id: string }>(
    "insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'active', 'dwd') returning id",
    [MAILBOX, userId],
  );
  seeded.mailbox = mb.rows[0].id;
  const contactIds: string[] = [];
  for (const email of CONTACTS) {
    const [first, last] = email.split("@")[0].split(".");
    const r = await pool.query<{ id: string }>(
      "insert into contacts (email, first_name, last_name, company, domain) values ($1, initcap($2), initcap($3), 'Quarrylight Studio', split_part($1, '@', 2)) returning id",
      [email, first, last],
    );
    contactIds.push(r.rows[0].id);
  }
  const subject = "Our launch deck for {{company|your team}}";
  const body = "Hi {{first_name|there}},\n\nI attached our two-page launch deck. Worth a look before a short call?\n\nMaya";
  seeded.template = (
    await pool.query<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, $2, $3, $4) returning id",
      [userId, TEMPLATE_NAMES[0], subject, body],
    )
  ).rows[0].id;
  seeded.lockedTemplate = (
    await pool.query<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text) values ($1, $2, $3, $4) returning id",
      [userId, TEMPLATE_NAMES[1], subject, body],
    )
  ).rows[0].id;
  // The locked template already has a file (rows only: it is never downloaded here).
  await pool.query("insert into attachment_blobs (sha256, size_bytes, mime) values ($1, $2, 'application/pdf') on conflict do nothing", [
    sha(LOCKED_PDF),
    LOCKED_PDF.length,
  ]);
  await pool.query("insert into template_attachments (template_id, blob_sha256, filename) values ($1, $2, 'Pricing 2027.pdf')", [
    seeded.lockedTemplate,
    sha(LOCKED_PDF),
  ]);

  seeded.draft = (
    await pool.query<{ id: string }>(
      `insert into campaigns (owner_id, mailbox_id, name, mode, timezone, window_start, window_end, send_days, start_at)
       values ($1, $2, $3, 'send', 'America/New_York', '09:30', '17:30', '{1,2,3,4,5}', '2027-01-04 09:30-05') returning id`,
      [userId, mb.rows[0].id, CAMPAIGN_NAMES[0]],
    )
  ).rows[0].id;
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [seeded.draft, seeded.template]);
  await pool.query("insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[])", [seeded.draft, contactIds]);

  const live = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, $3, 'send', 'draft', 'America/New_York', '09:00', '17:00', '{1,2,3,4,5}', now()) returning id`,
    [userId, mb.rows[0].id, CAMPAIGN_NAMES[1]],
  );
  // Step 0 is locked outside draft (0013), so add it first, then go live.
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [
    live.rows[0].id,
    seeded.lockedTemplate,
  ]);
  await pool.query("update campaigns set status = 'running' where id = $1", [live.rows[0].id]);
  seeded.live = live.rows[0].id;
  seeded.contact = contactIds[1];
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

test("attach a small PDF in the template editor: listed with its size and the budget", async ({ page }) => {
  await page.goto(`/templates/${seeded.template}`);
  const section = page.getByRole("region", { name: "Files (optional)" });
  await expect(section).toBeVisible();
  await expect(section.getByText("0 MB of 17 MB")).toBeVisible();
  await expect(section.getByText("Attachments on a first email lower inbox placement")).toHaveCount(0);

  await page.getByTestId("attachment-input").setInputFiles({ name: "Vigor launch deck.pdf", mimeType: "application/pdf", buffer: PDF });

  const files = section.getByRole("list", { name: "Attached files" });
  await expect(files.getByText("Vigor launch deck.pdf")).toBeVisible();
  await expect(files.getByText("2 KB")).toBeVisible();
  await expect(section.getByText("< 0.1 MB of 17 MB")).toBeVisible();
  await expect(
    section.getByText(
      "Attachments on a first email lower inbox placement and are often blocked by recipient servers above 10 MB. Prefer a link when you can.",
    ),
  ).toBeVisible();
  // The email preview lists it too.
  await expect(page.getByRole("region", { name: "Preview" }).getByRole("list", { name: "Attachments" })).toContainText(
    "Vigor launch deck.pdf",
  );

  // Stored once, verified, content-addressed.
  const rows = await pool.query("select b.sha256, b.size_bytes, b.mime, ta.filename from template_attachments ta join attachment_blobs b on b.sha256 = ta.blob_sha256 where ta.template_id = $1", [
    seeded.template,
  ]);
  expect(rows.rows).toEqual([{ sha256: sha(PDF), size_bytes: PDF.length, mime: "application/pdf", filename: "Vigor launch deck.pdf" }]);

  // Survives a reload.
  await page.reload();
  await expect(page.getByRole("list", { name: "Attached files" }).getByText("Vigor launch deck.pdf")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: path.join(OUT, "template-attachments-dark.png"), fullPage: true, animations: "disabled" });
});

test("a renamed executable is refused and nothing is attached", async ({ page }) => {
  await page.goto(`/templates/${seeded.template}`);
  await page.getByTestId("attachment-input").setInputFiles({
    name: "invoice.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.concat([Buffer.from("MZ"), Buffer.alloc(400, 0x90)]),
  });
  await expect(page.getByRole("region", { name: "Files (optional)" }).getByRole("alert")).toContainText(
    "Only PDF, PNG, JPEG and Word (.docx) files can be attached.",
  );
  await expect(page.getByRole("list", { name: "Attached files" }).getByRole("listitem")).toHaveCount(1);
});

test("the wizard review step lists the attachments with the deliverability warning", async ({ page }) => {
  await page.goto(`/campaigns/new?id=${seeded.draft}&step=review`);
  const review = page.getByRole("region", { name: "Review" });
  await expect(review.getByText("Attachments", { exact: true })).toBeVisible();
  await expect(review.getByRole("list", { name: "Attachments" })).toContainText("Vigor launch deck.pdf");
  await expect(review.getByRole("list", { name: "Attachments" })).toContainText("2 KB");
  await expect(review.getByText("This campaign sends attachments")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: path.join(OUT, "wizard-review-attachments-dark.png"), fullPage: true, animations: "disabled" });
});

test("a locked template lists its attachment but cannot add or remove", async ({ page }) => {
  await page.goto(`/templates/${seeded.lockedTemplate}`);
  const section = page.getByRole("region", { name: "Files (optional)" });
  await expect(section.getByText("Pricing 2027.pdf")).toBeVisible();
  await expect(section.getByRole("button", { name: "Remove Pricing 2027.pdf" })).toBeDisabled();
  await expect(section.getByRole("button", { name: "Add a file" })).toHaveCount(0);
});

test("removing an attachment updates the list and the budget", async ({ page }) => {
  await page.goto(`/templates/${seeded.template}`);
  const section = page.getByRole("region", { name: "Files (optional)" });
  await section.getByRole("button", { name: "Remove Vigor launch deck.pdf" }).click();
  await expect(section.getByRole("list", { name: "Attached files" })).toHaveCount(0);
  await expect(section.getByText("0 MB of 17 MB")).toBeVisible();
  // The blob stays for the daily GC (24 h grace).
  expect((await pool.query("select 1 from attachment_blobs where sha256 = $1", [sha(PDF)])).rowCount).toBe(1);
});

test("the campaign page says when a file couldn't be read: nobody received those emails", async ({ page }) => {
  const cc = await pool.query<{ id: string }>(
    "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
    [seeded.live, seeded.contact],
  );
  await pool.query(
    `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, error)
     values ($1, 0, $2, now() - interval '1 hour', 'failed', 'attachment_unavailable')`,
    [cc.rows[0].id, seeded.mailbox],
  );
  await page.goto(`/campaigns/${seeded.live}`);
  await expect(page.getByText("A file on this email couldn't be read", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      "1 email didn't go out and nobody received it. Make a copy of the email, add the file again, and use the copy for this person.",
    ),
  ).toBeVisible();
  const look = page.locator("details#needs-a-look");
  await expect(look).toContainText(CONTACTS[1]);
  await expect(look).toContainText("A file on the email couldn't be read.");
});
