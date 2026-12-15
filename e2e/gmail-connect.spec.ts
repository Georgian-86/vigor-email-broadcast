import { expect, test } from "@playwright/test";
import path from "node:path";
import { Pool } from "pg";

// "My Gmail" card and the ?gmail= notices on Home (dev bypass user, vigor_dev). Seeds one OAuth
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
  await pool.query("delete from private.mailbox_oauth_tokens t using mailboxes m where m.id = t.mailbox_id and m.email = $1", [BOX]);
  await pool.query("delete from mailboxes where email = $1", [BOX]);
  await pool.end();
});

const shot = async (page: import("@playwright/test").Page, name: string) => {
  if (process.env.GMAIL_SHOT_DIR)
    await page.screenshot({ path: path.join(process.env.GMAIL_SHOT_DIR, `${name}.png`), animations: "disabled" });
};

test.use({ deviceScaleFactor: 1, viewport: { width: 1440, height: 900 } });

/** Task 2: signature and Disconnect sit behind a disclosure under the one-line status. */
async function openSettings(page: import("@playwright/test").Page) {
  await page.getByRole("region", { name: "My Gmail" }).getByText("Signature and connection settings").click();
  await expect(page.getByRole("region", { name: "My Gmail" }).locator("details")).toHaveAttribute("open", "");
}

test("not connected: card offers Connect Gmail", async ({ page }) => {
  await setBox(null);
  await page.goto("/");
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText(BOX);
  await expect(card).toContainText("Not connected. Nothing can be sent until you connect.");
  await expect(card.getByRole("button", { name: "Connect Gmail" })).toBeVisible();
  await shot(page, "gmail-not-connected");
});

test("connected: shows the date, a notice naming the mailbox, and Disconnect", async ({ page }) => {
  await setBox("connected");
  await page.goto("/?gmail=connected");
  await expect(page.getByText(`You can now send from ${BOX}.`)).toBeVisible();
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText(`${BOX} · Connected`);
  await openSettings(page);
  await expect(card).toContainText("Connected since 1 Dec 2026");
  await expect(card.getByRole("button", { name: /Disconnect/ })).toBeVisible();
  await shot(page, "gmail-connected");
});

test("needs reconnect: explains and offers Reconnect; failure notices use plain copy", async ({ page }) => {
  await setBox("needs_reconnect");
  await page.goto("/?gmail=email_mismatch");
  await expect(page.getByText("Sign in to Google with the same account you use here")).toBeVisible();
  const card = page.getByRole("region", { name: "My Gmail" });
  await expect(card).toContainText("Gmail signed us out. Reconnect to keep sending.");
  await expect(card.getByRole("button", { name: "Reconnect Gmail" })).toBeVisible();
  await shot(page, "gmail-needs-reconnect");
});

test("unknown ?gmail values render nothing and are never echoed", async ({ page }) => {
  await page.goto("/?gmail=%3Cb%3Eowned%3C%2Fb%3E");
  await expect(page.getByRole("heading", { name: "Home", level: 1 })).toBeVisible();
  await expect(page.getByText("owned")).toHaveCount(0);
});

test("disconnect asks for confirmation first and can be cancelled", async ({ page }) => {
  await setBox("connected");
  await page.goto("/");
  // A second click closes the disclosure again (native <details>, no script).
  const details = page.getByRole("region", { name: "My Gmail" }).locator("details");
  await openSettings(page);
  await page.getByRole("region", { name: "My Gmail" }).getByText("Signature and connection settings").click();
  await expect(details).not.toHaveAttribute("open");
  await openSettings(page);
  await page.getByRole("region", { name: "My Gmail" }).getByRole("button", { name: /Disconnect/ }).click();
  const dialog = page.getByRole("alertdialog", { name: "Disconnect Gmail?" });
  await expect(dialog).toContainText("Queued emails wait until you reconnect.");
  await dialog.getByRole("button", { name: "Keep connected" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("region", { name: "My Gmail" })).toContainText("Connected");
});

const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
const SEND = "https://www.googleapis.com/auth/gmail.send";
const COMPOSE = "https://www.googleapis.com/auth/gmail.compose";

/** A stored grant (dummy ciphertext; never decrypted here) with or without gmail.readonly. */
async function setGrant(readonly: boolean) {
  await pool.query("delete from private.mailbox_oauth_tokens t using mailboxes m where m.id = t.mailbox_id and m.email = $1", [BOX]);
  await pool.query(
    `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
     select id, 'e2e-sub', 'v1.e2e.not-a-token', $2, owner_id from mailboxes where email = $1`,
    [BOX, ["openid", "email", SEND, COMPOSE, ...(readonly ? [READONLY] : [])]],
  );
}
async function setSignature(html: string | null, text: string | null, enabled = false) {
  await pool.query(
    "update mailboxes set signature_html = $2, signature_text = $3, signature_enabled = $4, signature_synced_at = $5 where email = $1",
    [BOX, html, text, enabled, html === null && text === null ? null : "2026-12-06T15:30:00Z"],
  );
}

test.describe("signature", () => {
  test.afterEach(async () => {
    await setSignature(null, null);
  });

  test("connected without gmail.readonly: offers Reconnect to import your signature", async ({ page }) => {
    await setBox("connected");
    await setGrant(false);
    await page.goto("/");
    // The disclosure opens from the keyboard too (native <summary>).
    await page.getByRole("region", { name: "My Gmail" }).locator("summary", { hasText: "Signature and connection settings" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("region", { name: "My Gmail" }).locator("details")).toHaveAttribute("open", "");
    const sig = page.getByRole("region", { name: "My Gmail" }).getByRole("region", { name: "Signature" });
    await expect(sig.getByRole("button", { name: "Reconnect to import your signature" })).toBeVisible();
    await expect(sig.getByRole("button", { name: "Import signature" })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "My Gmail" })).toContainText("can't see replies");
    await expect(page.getByRole("region", { name: "My Gmail" }).getByRole("button", { name: "Reconnect Gmail" })).toBeVisible();
  });

  test("readonly granted, not imported: offers Import signature", async ({ page }) => {
    await setBox("connected");
    await setGrant(true);
    await page.goto("/");
    await openSettings(page);
    const sig = page.getByRole("region", { name: "Signature" });
    await expect(sig.getByRole("button", { name: "Import signature" })).toBeVisible();
    await expect(sig).toContainText("Your logo is kept; other images are removed to keep cold emails out of spam.");
    await shot(page, "gmail-signature-import");
  });

  test("imported: sandboxed preview, flagged link, switch, refresh and draft-mode note", async ({ page }) => {
    await setBox("connected");
    await setGrant(true);
    await setSignature(
      '<div><b>Maya Chen</b><br>Account Executive<br><a href="https://evil.example/x">www.vigorlaunchpad.example</a></div>',
      "Maya Chen\nAccount Executive\nwww.vigorlaunchpad.example (https://evil.example/x)",
    );
    await page.goto("/");
    await openSettings(page);
    const sig = page.getByRole("region", { name: "Signature" });
    const frame = sig.locator("iframe");
    await expect(frame).toHaveAttribute("sandbox", "");
    await expect(page.frameLocator('iframe[title="Your signature as recipients see it"]').getByText("Maya Chen")).toBeVisible();
    await expect(sig).toContainText("Your logo is kept; other images are removed to keep cold emails out of spam.");
    await expect(sig).toContainText("The link shown as www.vigorlaunchpad.example goes to https://evil.example/x");
    await expect(sig).toContainText("In Draft mode the signature is already included; don\u2019t add it again in Gmail.");
    await expect(sig).toContainText("Last synced Sun 6 Dec 2026, 21:00 IST");
    await expect(sig.getByRole("button", { name: "Refresh signature" })).toBeVisible();

    const toggle = sig.getByRole("switch", { name: "Add to my emails" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect
      .poll(async () => (await pool.query("select signature_enabled from mailboxes where email = $1", [BOX])).rows[0].signature_enabled)
      .toBe(true);
    await shot(page, "gmail-signature-imported");
  });

  test("not connected: no signature section", async ({ page }) => {
    await setBox(null);
    await page.goto("/");
    await expect(page.getByRole("region", { name: "My Gmail" })).toContainText("Not connected. Nothing can be sent until you connect.");
    await expect(page.getByRole("region", { name: "My Gmail" }).getByText("Signature and connection settings")).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Signature" })).toHaveCount(0);
  });
});
