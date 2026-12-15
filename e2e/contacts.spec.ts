import { expect, test } from "@playwright/test";
import { Pool } from "pg";

// /contacts (Task 11): the sidebar link used to 404. Seeds two contacts in vigor_dev, one already
// contacted by a teammate, and removes exactly those afterwards.
const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const TEAMMATE = "jonas.berg@vigorlaunchpad.example";
const A = "e2e.contacts.amara@brightwell-media.example";
const B = "e2e.contacts.kenji@copperline-agency.example";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});

const MATE_BOX = "outreach.jonas@vigorlaunchpad.example";

async function cleanup() {
  await pool.query(
    "delete from campaigns where mailbox_id in (select id from mailboxes where email = $1)",
    [MATE_BOX],
  );
  await pool.query("delete from mailboxes where email = $1", [MATE_BOX]);
  await pool.query("delete from contacts where email = any($1)", [[A, B]]);
  await pool.query("delete from auth.users where lower(email) = $1", [TEAMMATE]);
}

test.beforeAll(async () => {
  await cleanup();
  if (!(await pool.query("select 1 from auth.users where lower(email) = $1", [DEV_EMAIL])).rowCount)
    await pool.query("insert into auth.users (email) values ($1)", [DEV_EMAIL]);
  const mate = (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [TEAMMATE])).rows[0];
  await pool.query("update profiles set full_name = 'Jonas Berg' where id = $1", [mate.id]);
  await pool.query(
    `insert into contacts (email, first_name, last_name, company) values ($1, 'Amara', 'Okafor', 'Brightwell Media')`,
    [A],
  );
  const kenji = (
    await pool.query<{ id: string }>(
      `insert into contacts (email, first_name, last_name, company, status)
       values ($1, 'Kenji', 'Watanabe', 'Copperline', 'contacted') returning id`,
      [B],
    )
  ).rows[0];
  // "Last contacted" comes from the latest message with status 'sent' (review I3).
  const box = (
    await pool.query<{ id: string }>(
      "insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'active', 'dwd') returning id",
      [MATE_BOX, mate.id],
    )
  ).rows[0];
  const camp = (
    await pool.query<{ id: string }>(
      "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'e2e contacts', 'send', 'completed') returning id",
      [mate.id, box.id],
    )
  ).rows[0];
  const cc = (
    await pool.query<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [camp.id, kenji.id],
    )
  ).rows[0];
  await pool.query(
    `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at)
     values ($1, 0, $2, '2026-12-10T14:00:00Z', 'sent', '2026-12-10T14:00:00Z')`,
    [cc.id, box.id],
  );
});
test.afterAll(async () => {
  await cleanup();
  await pool.end();
});

test.use({ viewport: { width: 1440, height: 900 } });

test("sidebar -> Contacts renders the list (no 404), with search and the Add contacts button", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("complementary").getByRole("link", { name: "Contacts" }).click();
  // On a cold `next dev` the first visit compiles /contacts, which can take longer than the 5 s
  // default (fails the same way on the Task 7 base). The assertion itself is unchanged.
  await expect(page).toHaveURL(/\/contacts$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "Contacts", level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add contacts" })).toHaveAttribute("href", "/contacts/import");

  await page.getByRole("searchbox", { name: "Search contacts" }).or(page.getByLabel("Search contacts")).fill("e2e.contacts");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=e2e\.contacts/);
  const amara = page.getByRole("row", { name: new RegExp(A.replace(/\./g, "\\.")) });
  await expect(amara).toContainText("Amara Okafor");
  await expect(amara).toContainText("Brightwell Media");
  // The added date sits on the company line, visible without hover.
  await expect(amara).toContainText("Added today");
  await expect(amara).toContainText("Never");
  const kenji = page.getByRole("row", { name: new RegExp(B.replace(/\./g, "\\.")) });
  // "Last emailed" reads relative ("5 days ago by Jonas Berg"); the exact date is its title.
  await expect(kenji.getByTitle("10 Dec 2026")).toContainText(/^(\d+ days ago|\d+ Dec( 2026)?) by Jonas Berg$/);
  // Status shows only once something has happened.
  await expect(kenji).toContainText("Emailed");
  await expect(amara).not.toContainText("Not emailed yet");

  // Review M5: a page past the end lands on the last page, not an empty "No contacts yet".
  await page.goto("/contacts?q=e2e.contacts&page=99");
  await expect(page).toHaveURL(/page=1/);
  await expect(page.getByRole("row", { name: new RegExp(A.replace(/\./g, "\\.")) })).toBeVisible();

  // Enter in the box searches too.
  await page.getByLabel("Search contacts").fill("no-such-contact-xyz");
  await page.getByLabel("Search contacts").press("Enter");
  await expect(page.getByText("No matches")).toBeVisible();
});
