import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

// Home with live campaigns (Task 2, simple UI), against `next dev` with SENDING_ENABLED=false.
// Seeds one delegated mailbox for the dev bypass user, a template and a running campaign in
// vigor_dev, and removes exactly those rows afterwards. Screenshots go to e2e/__screenshots__/.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const MAILBOX = "home.maya@vigorlaunchpad.example";
const TEMPLATE = "Home spec intro";
const CAMPAIGN = "Home spec outreach";
const PEOPLE = [
  "ada.lind@northwind-home.example",
  "ben.okoro@northwind-home.example",
  "cara.diaz@northwind-home.example",
  "dev.rao@northwind-home.example",
  "eli.park@northwind-home.example",
  "fay.ng@northwind-home.example",
];
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } } as const;
const THEMES = ["dark", "light"] as const;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});

async function cleanup() {
  const camps = await pool.query<{ id: string }>(
    "select c.id from campaigns c join mailboxes m on m.id = c.mailbox_id where m.email = $1",
    [MAILBOX],
  );
  const ids = camps.rows.map((r) => r.id);
  await pool.query("delete from events where entity_id = any($1::uuid[])", [ids]);
  await pool.query("delete from campaigns where id = any($1::uuid[])", [ids]); // cascades
  await pool.query(
    "delete from templates t using profiles p where p.id = t.owner_id and p.email = $1 and t.name = $2",
    [DEV_EMAIL, TEMPLATE],
  );
  await pool.query("delete from contacts where email = any($1)", [PEOPLE]);
  await pool.query("delete from mailboxes where email = $1", [MAILBOX]);
}

async function seed() {
  const found = await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL]);
  const userId =
    found.rows[0]?.id ??
    (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL])).rows[0].id;
  await pool.query("update profiles set full_name = 'Maya Chen' where id = $1", [userId]);
  // Warming, started 9 days ago: week 2 of the ramp, 40 a day.
  const mb = await pool.query<{ id: string }>(
    `insert into mailboxes (email, owner_id, status, warmup_started_on, auth_mode)
     values ($1, $2, 'warming', current_date - 9, 'dwd') returning id`,
    [MAILBOX, userId],
  );
  const mailboxId = mb.rows[0].id;
  const tpl = await pool.query<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, $2, 'Hi {{first_name|there}}', 'Hello') returning id",
    [userId, TEMPLATE],
  );
  // Send now (always-open window), so "Sending now" holds whatever the clock says.
  const camp = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, $3, 'send', 'draft', 'Asia/Kolkata', '00:00', '24:00', '{1,2,3,4,5,6,7}', now() - interval '1 hour')
     returning id`,
    [userId, mailboxId, CAMPAIGN],
  );
  const campaignId = camp.rows[0].id;
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [
    campaignId,
    tpl.rows[0].id,
  ]);
  await pool.query("update campaigns set status = 'running' where id = $1", [campaignId]);
  const statuses = ["sent", "sent", "sent", "failed", "queued", "queued"];
  for (const [i, email] of PEOPLE.entries()) {
    const co = await pool.query<{ id: string }>("insert into contacts (email, first_name) values ($1, $2) returning id", [
      email,
      email.split(".")[0],
    ]);
    // One person already replied to their first email (the reply check, not tracking).
    const cc = await pool.query<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id, status) values ($1, $2, $3) returning id",
      [campaignId, co.rows[0].id, i === 0 ? "replied" : "active"],
    );
    const status = statuses[i];
    await pool.query(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error)
       values ($1, 0, $2, now() - make_interval(mins => $3), $4,
               case when $4 = 'sent' then now() - make_interval(mins => $3) end,
               case when $4 = 'failed' then 'gmail_400:invalidArgument' end)`,
      [cc.rows[0].id, mailboxId, 30 - i * 4, status],
    );
  }
}

test.describe.configure({ mode: "serial" });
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

test("a running campaign shows its status word, its sentence and a matching meter", async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home", level: 1 })).toBeVisible();
  await expect(page.getByText("Hi Maya. Here's where things stand.")).toBeVisible();

  const campaigns = page.getByRole("region", { name: "Your campaigns" });
  const row = campaigns.getByRole("link", { name: new RegExp(CAMPAIGN) });
  await expect(row).toHaveAttribute("href", /^\/campaigns\/[\da-f-]{36}$/);
  await expect(row).toContainText("Sending");
  await expect(row).toContainText("Sending now. 3 of 6 emails sent. The other 2 go out about 1 every 30 seconds.");
  await expect(row.getByRole("meter", { name: `${CAMPAIGN} progress` })).toHaveAttribute("aria-valuetext", "3 of 6 sent");
  await expect(campaigns.getByRole("link", { name: "See all campaigns" })).toHaveAttribute("href", "/campaigns");
  await expect(campaigns).toContainText("Times are India time (IST).");

  const today = page.getByRole("region", { name: "Today" });
  await expect(today).toContainText("You’ve sent 3 of 40 emails today.");
  await expect(today).toContainText("1 person replied this week.");
  await expect(today.getByRole("meter", { name: "Sent today" })).toHaveAttribute("aria-valuetext", "3 of 40");

  // The daily-limit help is reachable by keyboard and names this week's warm-up cap.
  await today.getByText("of 40").focus();
  await expect(page.getByRole("tooltip")).toContainText("This week: 40 a day.");

  // A delegated mailbox: one line, no action (owner ruling, fix round 1).
  const gmail = page.getByRole("region", { name: "My Gmail" });
  await expect(gmail).toContainText(`${MAILBOX} · Connected`);
  await expect(gmail.getByRole("button")).toHaveCount(0);

  // One next step and the page's only primary button: the rep has a mailbox, contacts and an email.
  const next = page.getByRole("region", { name: "Start a campaign" });
  await expect(next.getByRole("link", { name: "New campaign" })).toHaveAttribute("href", "/campaigns/new");
});

for (const theme of THEMES) {
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    test(`home with campaigns ${vp} ${theme}`, async ({ page }) => {
      await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
      await page.setViewportSize(size);
      await page.goto("/");
      const next = page.getByRole("link", { name: "New campaign" });
      await expect(next).toBeInViewport({ ratio: 1 }); // the primary is on the first screen, mobile included
      await expect(page.getByRole("region", { name: "Your campaigns" })).toContainText(CAMPAIGN);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await settle(page);
      await page.screenshot({
        path: path.join(OUT, `home-with-campaigns-${vp}-${theme}.png`),
        fullPage: true,
        animations: "disabled",
      });
    });
  }
}
