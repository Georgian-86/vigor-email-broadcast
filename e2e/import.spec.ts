import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

// Import flow (design §7): screenshots of the mapping and review steps in both themes,
// plus one end-to-end save. The dev database is seeded with one teammate's recent send (a real
// sent message, 10 days ago) and two suppressions, and cleaned up afterwards. Task 13: a recent
// contact is a badge on a New row, not a block. MX checks are skipped by IMPORT_SKIP_MX.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });
const FIXTURE = path.join(__dirname, "fixtures/prospects.csv");
const THEMES = ["dark", "light"] as const;

const TEAMMATE = "priya.nair@vigorlaunchpad.example";
const TEAMMATE_CAMPAIGN = "Brightwell follow-up (import e2e)";
const SEEDED_CONTACTS = [
  "amara.okafor@brightwell-media.example",
  "kenji.watanabe@copperline-agency.example",
];
const SAVED_EMAILS = [
  "ines.moreau@halyard-studio.example",
  "kenji.watanabe@copperline-agency.example",
  "tomas.lindqvist@northpier-creative.example",
  "lucia.ferrer@saltmarsh-digital.example",
  "owen.brandt@tallowfield-labs.example",
  "sofia.petrov@quayside-brands.example",
  "dev.malhotra@ridgeback-partners.example",
  "hanna.eklund@ironbridge-collective.example",
];

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});

async function cleanup() {
  await pool.query(
    "delete from campaigns where name = $1 and owner_id in (select id from profiles where email = $2)",
    [TEAMMATE_CAMPAIGN, TEAMMATE],
  ); // cascades to campaign_contacts and messages
  await pool.query("delete from mailboxes where email = $1", [TEAMMATE]);
  await pool.query("delete from contacts where email = any($1)", [
    [...SEEDED_CONTACTS, ...SAVED_EMAILS],
  ]);
  await pool.query("delete from suppressions where value = any($1)", [
    ["rafael.duarte@blackthorn-media.example", "ledgerline-group.example"],
  ]);
  await pool.query(
    "delete from events where type = 'contacts.imported' and payload->>'seeded' is null and created_at > now() - interval '1 hour'",
  );
  await pool.query("delete from profiles where email = $1", [TEAMMATE]);
  await pool.query("delete from auth.users where email = $1", [TEAMMATE]);
}

test.describe.configure({ mode: "serial" });
test.beforeAll(async () => {
  await cleanup();
  const { rows } = await pool.query<{ id: string }>(
    "insert into auth.users (email) values ($1) returning id",
    [TEAMMATE],
  );
  await pool.query(
    "update profiles set full_name = 'Priya Nair' where id = $1",
    [rows[0].id],
  );
  const mb = await pool.query<{ id: string }>(
    "insert into mailboxes (email, owner_id, auth_mode) values ($1, $2, 'dwd') returning id",
    [TEAMMATE, rows[0].id],
  );
  const camp = await pool.query<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', 'running') returning id",
    [rows[0].id, mb.rows[0].id, TEAMMATE_CAMPAIGN],
  );
  for (const [i, email] of SEEDED_CONTACTS.entries()) {
    const days = i === 0 ? 10 : 120;
    const co = await pool.query<{ id: string }>(
      "insert into contacts (email, status, last_contacted_at, last_contacted_by) values ($1, 'contacted', now() - $2::interval, $3) returning id",
      [email, `${days} days`, rows[0].id],
    );
    const cc = await pool.query<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [camp.rows[0].id, co.rows[0].id],
    );
    await pool.query(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, subject, body_text)
       values ($1, 0, $2, now() - $3::interval, 'sent', now() - $3::interval, 'A launch idea', 'Hi there')`,
      [cc.rows[0].id, mb.rows[0].id, `${days} days`],
    );
  }
  await pool.query(
    "insert into suppressions (kind, value, reason) values ('email', 'rafael.duarte@blackthorn-media.example', 'unsubscribe'), ('domain', 'ledgerline-group.example', 'client')",
  );
});
test.afterAll(async () => {
  await cleanup();
  await pool.end();
});

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
const shot = (page: Page, name: string) =>
  page.screenshot({
    path: path.join(OUT, `${name}.png`),
    animations: "disabled",
    fullPage: true,
  });

async function toMapping(page: Page, theme: (typeof THEMES)[number]) {
  await page
    .context()
    .addCookies([
      { name: "theme", value: theme, url: "http://localhost:3000" },
    ]);
  await page.goto("/contacts/import");
  await settle(page); // hydrated before the file input is used
  await page.locator('input[type="file"]').setInputFiles(FIXTURE);
  await expect(
    page.getByRole("heading", { name: /First 3 rows of prospects.csv/ }),
  ).toBeVisible();
}

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
} as const;

for (const theme of THEMES) {
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    test.describe(`${theme} ${vp} import`, () => {
      test.use({ viewport: size });
      const suffix = vp === "desktop" ? theme : `${vp}-${theme}`;

      test("mapping step is prefilled from the headers", async ({ page }) => {
        await toMapping(page, theme);
        await expect(page.getByRole("combobox", { name: /^Email/ })).toHaveText(
          "Email",
        );
        await expect(
          page.getByRole("combobox", { name: /^First name/ }),
        ).toHaveText("First name");
        await expect(
          page.getByRole("combobox", { name: /^Company/ }),
        ).toHaveText("Company");
        await settle(page);
        await shot(page, `import-mapping-${suffix}`);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });

      test("summary step sorts rows into three tabs; recent contact is a badge", async ({ page }) => {
        await toMapping(page, theme);
        await page.getByRole("button", { name: "Check 15 rows" }).click();
        await expect(page.getByRole("tab", { name: /^New/ })).toContainText(
          "9",
        );
        await expect(page.getByRole("tab", { name: /^Already contacted/ })).toHaveCount(0);
        await expect(
          page.getByRole("tab", { name: /^Suppressed/ }),
        ).toContainText("2");
        await expect(page.getByRole("tab", { name: /^Invalid/ })).toContainText(
          "4",
        );
        await settle(page);
        await shot(page, `import-summary-${suffix}`);
        // Wide tables scroll inside their own container; the page itself must not scroll sideways.
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    });
  }
}

test("summary shows who emailed a contact recently (a badge, not a block), and why rows are held back", async ({
  page,
}) => {
  await toMapping(page, "dark");
  await page.getByRole("button", { name: "Check 15 rows" }).click();
  await expect(
    page.getByRole("row", { name: /amara\.okafor.*Contacted 10 days ago by Priya Nair/ }),
  ).toBeVisible();
  // Beyond 14 days: no badge.
  await expect(page.getByRole("row", { name: /kenji\.watanabe/ })).not.toContainText("Contacted");
  await expect(page.getByText(/1 of them was emailed by the team in the last 14 days/)).toBeVisible();
  await page.getByRole("tab", { name: /^Suppressed/ }).click();
  await expect(page.getByText("Existing client")).toBeVisible();
  await page.getByRole("tab", { name: /^Invalid/ }).click();
  await expect(page.getByText("Repeated earlier in the file")).toBeVisible();
  await expect(page.getByText("Disposable email domain")).toBeVisible();
});

test("saving writes only the new rows", async ({ page }) => {
  await toMapping(page, "dark");
  await page.getByRole("button", { name: "Check 15 rows" }).click();
  await page.getByRole("button", { name: "Save 9 contacts" }).click();
  await expect(
    page.getByRole("heading", { name: "9 contacts saved" }),
  ).toBeVisible();
  const { rows } = await pool.query<{ email: string }>(
    "select email from contacts where email = any($1)",
    [
      [
        ...SAVED_EMAILS,
        ...SEEDED_CONTACTS,
        "mei.tanaka@ledgerline-group.example",
        "rafael.duarte@blackthorn-media.example",
      ],
    ],
  );
  // The 9 new rows (the recently contacted one included); suppressed rows are absent.
  expect(rows.map((r) => r.email).sort()).toEqual(
    [...SAVED_EMAILS, "amara.okafor@brightwell-media.example"].sort(),
  );
  const amara = await pool.query(
    "select last_contacted_by is not null as kept from contacts where email = 'amara.okafor@brightwell-media.example'",
  );
  expect(amara.rows[0].kept).toBe(true);
});
