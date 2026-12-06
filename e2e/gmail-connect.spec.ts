import { expect, test } from "@playwright/test";
import path from "node:path";
import { Pool } from "pg";

// "My Gmail" card and the ?gmail= notices on Overview (dev bypass user, vigor_dev). Seeds one OAuth
// mailbox for that user and removes it afterwards. Set GMAIL_SHOT_DIR to also save screenshots.
const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const BOX = "gmailconnect.maya@vigorlaunchpad.example";
const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});

async function setBox(status: "connected" | "needs_reconnect" | null) {
  await pool.query("update mailboxes set oauth_status = $2, oauth_connected_at = $3 where email = $1", [
    BOX,
    status,
    status === "connected" ? "2026-12-01T10:00:00Z" : null,
  ]);
}

test.beforeAll(async () => {
  const dev = (await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL])).rows[0] ??
    (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL])).rows[0];
  await pool.query("delete from mailboxes where email = $1", [BOX]);
  await pool.query(
    "insert into mailboxes (email, owner_id, status, auth_mode) values ($1, $2, 'warming', 'oauth')",
    [BOX, dev.id],
  );
});
test.afterAll(async () => {
  await pool.query("delete from mailboxes where email = $1", [BOX]);
  await pool.end();
});

const shot = async (page: import("@playwright/test").Page, name: string) => {
  if (process.env.GMAIL_SHOT_DIR)
    await page.screenshot({ path: path.join(process.env.GMAIL_SHOT_DIR, `${name}.png`), animations: "disabled" });
};

test.use({ deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });

test("not connected: card offers Connect Gmail", async ({ page }) => {
  await setBox(null);
  await page.goto("/");
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText(BOX);
  await expect(card).toContainText("Not connected");
  await expect(card.getByRole("button", { name: "Connect Gmail" })).toBeVisible();
  await shot(page, "gmail-not-connected");
});

test("connected: shows the date, a notice naming the mailbox, and Disconnect", async ({ page }) => {
  await setBox("connected");
  await page.goto("/?gmail=connected");
  await expect(page.getByText(`You can now send from ${BOX}.`)).toBeVisible();
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText("Connected since Dec 1, 2026");
  await expect(card.getByRole("button", { name: /Disconnect/ })).toBeVisible();
  await shot(page, "gmail-connected");
});

test("needs reconnect: explains and offers Reconnect; failure notices use plain copy", async ({ page }) => {
  await setBox("needs_reconnect");
  await page.goto("/?gmail=email_mismatch");
  await expect(page.getByText("Sign in to Google with the same account you use here")).toBeVisible();
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText("Google stopped accepting the connection");
  await expect(card.getByRole("button", { name: "Reconnect Gmail" })).toBeVisible();
  await shot(page, "gmail-needs-reconnect");
});

test("unknown ?gmail values render nothing and are never echoed", async ({ page }) => {
  await page.goto("/?gmail=%3Cb%3Eowned%3C%2Fb%3E");
  await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();
  await expect(page.getByText("owned")).toHaveCount(0);
});

test("disconnect asks for confirmation first and can be cancelled", async ({ page }) => {
  await setBox("connected");
  await page.goto("/");
  await page.getByRole("region", { name: "My Gmail" }).getByRole("button", { name: /Disconnect/ }).click();
  const dialog = page.getByRole("alertdialog", { name: "Disconnect Gmail?" });
  await expect(dialog).toContainText("Queued emails wait until you reconnect.");
  await dialog.getByRole("button", { name: "Keep connected" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("region", { name: "My Gmail" })).toContainText("Connected");
});
