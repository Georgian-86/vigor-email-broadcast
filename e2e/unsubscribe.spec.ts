import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { makeUnsubToken } from "../src/lib/unsubscribe/token";

// Public unsubscribe pages (RFC 8058 confirm + done + invalid link), both themes, both viewports.
// Must match UNSUBSCRIBE_SECRET in playwright.config.ts. Only GET pages are captured: no DB writes.
const SECRET = "e2e-unsubscribe-secret-0123456789abcdef";
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } } as const;
const THEMES = ["dark", "light"] as const;
const token = makeUnsubToken("sam.rivera@northwind-studio.example", SECRET);

async function expectPublicMetadata(page: Page, title: string) {
  await expect(page).toHaveTitle(title);
  await expect(page.locator('meta[name="description"]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
const shot = (page: Page, name: string) =>
  page.screenshot({ path: path.join(OUT, `${name}.png`), animations: "disabled" });

for (const theme of THEMES) {
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    test.describe(`unsubscribe ${theme} ${vp}`, () => {
      test.use({ viewport: size, deviceScaleFactor: 2 });
      test.beforeEach(async ({ page }) => {
        await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
      });

      test("confirm", async ({ page }) => {
        await page.goto(`/u/${token}`); // GET redirects to /confirm
        await expect(page).toHaveURL(`/u/${token}/confirm`);
        const form = page.locator("form");
        await expect(form).toHaveAttribute("method", "post");
        await expect(form).toHaveAttribute("action", `/u/${token}`);
        await expect(page.getByRole("button", { name: "Unsubscribe" })).toBeVisible();
        await expect(page.getByRole("link")).toHaveCount(0);
        await expectPublicMetadata(page, "Unsubscribe · Vigor Launchpad");
        await settle(page);
        await shot(page, `unsubscribe-confirm-${vp}-${theme}`);
      });

      test("done", async ({ page }) => {
        await page.goto(`/u/${token}/done`);
        await expect(page.getByRole("heading", { name: "You're unsubscribed" })).toBeVisible();
        await expect(page.getByRole("link")).toHaveCount(0);
        await expectPublicMetadata(page, "Unsubscribed · Vigor Launchpad");
        await settle(page);
        await shot(page, `unsubscribe-done-${vp}-${theme}`);
      });

      test("invalid link", async ({ page }) => {
        await page.goto("/u/v1.bm9ib2R5.AAAA/confirm");
        await expect(page.getByRole("heading", { name: "This link isn't valid" })).toBeVisible();
        await expect(page.locator("form")).toHaveCount(0);
        await expectPublicMetadata(page, "Unsubscribe · Vigor Launchpad");
        await settle(page);
        await shot(page, `unsubscribe-invalid-${vp}-${theme}`);
      });
    });
  }
}
