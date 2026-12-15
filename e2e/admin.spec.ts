import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

// Admin mailboxes and suppressions (Task 12), against `next dev` with SENDING_ENABLED=false and the
// dev bypass user as admin. Seeds its own rows in vigor_dev and removes exactly those afterwards.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const RAVI = "ravi.shah@vigorlaunchpad.example";
const MAYA_BOX = "outreach.maya@vigorlaunchpad.example";
const RAVI_BOX = "outreach.ravi@vigorlaunchpad.example";
const NEW_BOX = "outreach.nora@vigorlaunchpad.example";
const SWITCH_BOX = "outreach.signin@vigorlaunchpad.example";
const THEMES = ["dark", "light"] as const;
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const SUPPRESSIONS: [kind: string, value: string, reason: string][] = [
  ["domain", "northwind-agency.example", "client"],
  ["domain", "brightloop-media.example", "competitor"],
  ["email", "dana.ruiz@harborview-studio.example", "unsubscribe"],
  ["email", "owen.price@stonebridge-labs.example", "bounce"],
  ["email", "priya.nair@kestrel-design.example", "complaint"],
  ["domain", "lumenfield.example", "manual"],
];
const CSV_DOMAINS = ["csv-one.example", "csv-two.example", "csv-three.example"];

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});

async function cleanup() {
  const values = [...SUPPRESSIONS.map((s) => s[1]), ...CSV_DOMAINS, "added.by.form.example"];
  const boxes = await pool.query<{ id: string }>("select id from mailboxes where email = any($1)", [
    [MAYA_BOX, RAVI_BOX, NEW_BOX, SWITCH_BOX],
  ]);
  const sups = await pool.query<{ id: string }>("select id from suppressions where value = any($1)", [values]);
  await pool.query("delete from campaigns where mailbox_id in (select id from mailboxes where email = $1)", [SWITCH_BOX]);
  const ids = [...boxes.rows, ...sups.rows].map((r) => r.id);
  await pool.query("delete from events where entity_id = any($1::uuid[]) or type = 'suppression.bulk_added'", [ids]);
  await pool.query("delete from suppressions where value = any($1)", [values]);
  await pool.query("delete from mailboxes where email = any($1)", [[MAYA_BOX, RAVI_BOX, NEW_BOX, SWITCH_BOX]]);
  await pool.query("delete from auth.users where lower(email) = $1", [RAVI]);
}

async function seed() {
  const dev =
    (await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL])).rows[0] ??
    (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL])).rows[0];
  await pool.query("update profiles set full_name = 'Maya Chen', role = 'admin' where id = $1", [dev.id]);
  const ravi = (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [RAVI])).rows[0];
  await pool.query("update profiles set full_name = 'Ravi Shah' where id = $1", [ravi.id]);
  // Maya warming, 9 days in (week 2, 40 a day); Ravi active at 100.
  await pool.query(
    "insert into mailboxes (email, owner_id, status, warmup_started_on, auth_mode) values ($1, $2, 'warming', current_date - 9, 'dwd')",
    [MAYA_BOX, dev.id],
  );
  await pool.query("insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'active', 'dwd')", [RAVI_BOX, ravi.id]);
  for (const [kind, value, reason] of SUPPRESSIONS)
    await pool.query("insert into suppressions (kind, value, reason) values ($1, $2, $3)", [kind, value, reason]);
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
async function shot(page: Page, name: string, fullPage = true) {
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage, animations: "disabled" });
}
async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
}
async function noSideScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

for (const theme of THEMES) {
  test.describe(`${theme} screens`, () => {
    test.use({ viewport: DESKTOP });

    test("mailboxes", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/admin/mailboxes");
      await expect(page.getByRole("heading", { name: "Mailboxes", level: 1 })).toBeVisible();
      await expect(page.getByRole("row", { name: new RegExp(`${MAYA_BOX}.*Warming up`) })).toContainText("/ 40");
      await expect(page.getByRole("row", { name: new RegExp(`${RAVI_BOX}.*Active`) })).toContainText("/ 100");
      await expect(page.getByText("Test mode: no real emails go out here")).toBeVisible();
      // Carry-over 2: the sidebar shows the signed-in rep's own sent-today against today's cap.
      const quota = page.getByRole("region", { name: "Sending quota" });
      await expect(quota).toContainText("Sent today");
      await expect(quota).toContainText("/ 40");
      await settle(page);
      await shot(page, `admin-mailboxes-${theme}`);
    });

    test("add mailbox dialog validates the limit and the domain", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/admin/mailboxes");
      await page.getByRole("button", { name: "Add mailbox" }).click();
      const dialog = page.getByRole("dialog", { name: "Add mailbox" });
      await dialog.getByLabel("Mailbox address").fill("someone@gmail.com");
      await dialog.getByLabel("Daily limit").fill("120");
      await dialog.getByRole("button", { name: "Add mailbox" }).click();
      await expect(dialog.getByText("The mailbox must be on @vigorlaunchpad.example.")).toBeVisible();
      await expect(dialog.getByText("Daily limit must be a whole number from 1 to 100.")).toBeVisible();
      await expect(dialog.getByText("Choose who owns this mailbox.")).toBeVisible();
      await shot(page, `admin-mailboxes-dialog-${theme}`, false);
    });

    test("suppressions", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/admin/suppressions");
      await expect(page.getByRole("heading", { name: "Suppressions", level: 1 })).toBeVisible();
      await expect(page.getByRole("row", { name: /northwind-agency\.example.*Existing client/ })).toBeVisible();
      await expect(page.getByRole("row", { name: /dana\.ruiz@harborview-studio\.example.*Unsubscribed/ })).toBeVisible();
      await settle(page);
      await shot(page, `admin-suppressions-${theme}`);
    });
  });

  test.describe(`${theme} mobile`, () => {
    test.use({ viewport: MOBILE });
    for (const [name, url] of [
      ["mailboxes", "/admin/mailboxes"],
      ["suppressions", "/admin/suppressions"],
    ] as const) {
      test(`${name} fit a phone`, async ({ page }) => {
        await useTheme(page, theme);
        await page.goto(url);
        await expect(page.getByRole("heading", { name: new RegExp(name, "i"), level: 1 })).toBeVisible();
        await settle(page);
        await noSideScroll(page);
        await shot(page, `admin-${name}-mobile-${theme}`);
      });
    }
  });
}

test.describe("behaviour", () => {
  test.use({ viewport: DESKTOP });

  test("adds a mailbox and tests the connection with a readable result", async ({ page }) => {
    await page.goto("/admin/mailboxes");
    await page.getByRole("button", { name: "Add mailbox" }).click();
    const dialog = page.getByRole("dialog", { name: "Add mailbox" });
    await dialog.getByLabel("Mailbox address").fill(NEW_BOX);
    await dialog.getByRole("combobox", { name: "Owner" }).click();
    await page.getByRole("option", { name: RAVI }).click();
    await dialog.getByLabel("Daily limit").fill("60");
    await dialog.getByRole("button", { name: "Add mailbox" }).click();
    const row = page.getByRole("row", { name: new RegExp(NEW_BOX) });
    await expect(row).toContainText("Warming up");
    await expect(row).toContainText("/ 20"); // warm-up starts today: week 1
    await expect(row).toContainText("Not connected"); // Auth left untouched: Connect Gmail is the default (Task 11)
    await row.getByRole("button", { name: "Test connection" }).click();
    // The e2e server has no APP_BASE_URL: the failure is explained, never a raw error.
    await expect(page.getByText("Connection test failed", { exact: true })).toBeVisible();
    await expect(page.getByText("APP_BASE_URL is not set").first()).toBeVisible();
  });

  test("an admin can change the sign-in type; the dialog counts live campaigns (Task 11)", async ({ page }) => {
    // Self-contained (review M7): its own OAuth mailbox owned by Ravi, with one running campaign.
    await pool.query("delete from campaigns where mailbox_id in (select id from mailboxes where email = $1)", [SWITCH_BOX]);
    await pool.query("delete from mailboxes where email = $1", [SWITCH_BOX]);
    const ravi = (await pool.query<{ id: string }>("select id from profiles where email = $1", [RAVI])).rows[0];
    const box = (
      await pool.query<{ id: string }>(
        "insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'active', 'oauth') returning id",
        [SWITCH_BOX, ravi.id],
      )
    ).rows[0];
    await pool.query(
      "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'e2e sign-in switch', 'send', 'running')",
      [ravi.id, box.id],
    );

    await page.goto("/admin/mailboxes");
    const row = page.getByRole("row", { name: new RegExp(SWITCH_BOX) });
    await expect(row).toContainText("Not connected");
    const open = async () => {
      await row.getByRole("button", { name: `Change sign-in type for ${SWITCH_BOX}` }).click();
      return page.getByRole("dialog", { name: "Change sign-in type?" });
    };

    let dialog = await open();
    await expect(dialog).toContainText("1 scheduled or running campaign uses this mailbox.");
    await dialog.getByRole("button", { name: "Switch to Domain-wide delegation" }).click();
    await expect(page.getByText("Sign-in type changed", { exact: true })).toBeVisible();
    await expect(row).toContainText("Delegation");

    dialog = await open();
    await expect(dialog).toContainText("Their emails wait until the owner connects Gmail.");
    await dialog.getByRole("button", { name: "Switch to Connect Gmail (owner)" }).click();
    await expect(row).toContainText("Not connected");

    // Connected: switching to delegation is refused with a clear reason, and nothing changes.
    await pool.query("update mailboxes set oauth_status = 'connected', oauth_connected_at = now() where email = $1", [SWITCH_BOX]);
    await page.reload();
    await expect(row).toContainText("Gmail connected");
    dialog = await open();
    await dialog.getByRole("button", { name: "Switch to Domain-wide delegation" }).click();
    await expect(page.getByText("Sign-in type not changed", { exact: true })).toBeVisible();
    await expect(page.getByText("Disconnect Gmail on this mailbox first").first()).toBeVisible();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await expect(row).toContainText("Gmail connected");
  });

  test("uploads a CSV of three domains and reports added and skipped", async ({ page }) => {
    await page.goto("/admin/suppressions");
    await page.getByRole("button", { name: "Upload CSV" }).click();
    const dialog = page.getByRole("dialog", { name: "Upload suppressions" });
    const csv = ["domain", ...CSV_DOMAINS, CSV_DOMAINS[0].toUpperCase(), "not a domain"].join("\n");
    await dialog.locator('input[type="file"]').setInputFiles({
      name: "domains.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(csv),
    });
    await expect(dialog).toContainText("3 added, 1 skipped as duplicates, 1 line not an email or domain");
    await shot(page, "admin-suppressions-upload-dark", false);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("row", { name: /csv-two\.example/ })).toBeVisible();

    // The same file again adds nothing.
    await page.getByRole("button", { name: "Upload CSV" }).click();
    await page.getByRole("dialog", { name: "Upload suppressions" }).locator('input[type="file"]').setInputFiles({
      name: "domains.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(CSV_DOMAINS.join("\n")),
    });
    await expect(page.getByRole("dialog")).toContainText("0 added, 3 skipped as duplicates");
  });

  test("rejects an upload over 1 MB before sending it", async ({ page }) => {
    await page.goto("/admin/suppressions");
    await page.getByRole("button", { name: "Upload CSV" }).click();
    await page.getByRole("dialog").locator('input[type="file"]').setInputFiles({
      name: "huge.csv",
      mimeType: "text/csv",
      buffer: Buffer.alloc(1024 * 1024 + 10, "a"),
    });
    await expect(page.getByRole("dialog")).toContainText("larger than 1 MB");
  });

  test("adds one suppression, then removes it after confirming", async ({ page }) => {
    await page.goto("/admin/suppressions");
    await page.getByRole("button", { name: "Add suppression" }).click();
    const dialog = page.getByRole("dialog", { name: "Add suppression" });
    await dialog.getByLabel("Domain").fill("@Added.By.Form.example");
    await dialog.getByRole("button", { name: "Add to list" }).click();
    const row = page.getByRole("row", { name: /added\.by\.form\.example/ });
    await expect(row).toBeVisible();
    await row.getByRole("button", { name: "Remove added.by.form.example" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Remove from suppression list?" });
    await expect(confirm.getByRole("button", { name: "Keep suppressed" })).toBeFocused();
    await confirm.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByRole("row", { name: /added\.by\.form\.example/ })).toHaveCount(0);
  });

  test("search narrows the list", async ({ page }) => {
    await page.goto("/admin/suppressions?q=harborview");
    await expect(page.getByRole("row", { name: /dana\.ruiz@harborview-studio\.example/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /northwind-agency/ })).toHaveCount(0);
  });

  test("sign out returns to the login page", async ({ page }) => {
    await page.goto("/admin/mailboxes");
    await page.getByRole("complementary").getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
});
