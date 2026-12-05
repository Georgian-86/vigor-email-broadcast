import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Visual pass (design §7): screenshots for review against the anti-slop checklist (§6).
// They are written to e2e/__screenshots__/ and committed; this spec captures, it does not diff.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } } as const;
const THEMES = ["dark", "light"] as const;

async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}

const shot = (page: Page, name: string, fullPage = false) =>
  page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage, animations: "disabled" });

for (const theme of THEMES) {
  for (const [vp, size] of Object.entries(VIEWPORTS)) {
    test.describe(`${theme} ${vp}`, () => {
      test.use({ viewport: size });

      test("login", async ({ page }) => {
        await useTheme(page, theme);
        await page.goto("/login");
        await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
        await settle(page);
        await shot(page, `login-${vp}-${theme}`);
      });

      test("login with domain error", async ({ page }) => {
        await useTheme(page, theme);
        await page.goto("/login?error=domain");
        await expect(page.getByRole("alert")).toContainText("Use your Vigor Google account");
        await settle(page);
        await shot(page, `login-error-${vp}-${theme}`);
      });

      test("overview empty state", async ({ page }) => {
        await useTheme(page, theme);
        await page.goto("/");
        await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();
        await expect(page.getByText("No campaigns yet")).toBeVisible();
        await expect(page.getByRole("link", { name: "Import contacts" })).toHaveAttribute("href", "/contacts/import");
        if (theme === "light") await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        else await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
        await settle(page);
        await shot(page, `overview-${vp}-${theme}`);
      });
    });
  }

  test.describe(`${theme} mobile menu`, () => {
    test.use({ viewport: VIEWPORTS.mobile });
    test("menu sheet", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/");
      await page.getByRole("button", { name: "Open menu" }).click();
      const sheet = page.getByRole("dialog", { name: "Menu" });
      await expect(sheet.getByRole("link", { name: "Overview", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(sheet.getByText("No mailbox connected")).toBeVisible();
      await settle(page);
      await shot(page, `menu-mobile-${theme}`);
    });
  });

  test.describe(`${theme} rail`, () => {
    test.use({ viewport: { width: 900, height: 700 } });
    test("icon rail between 768 and 1024", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/");
      await expect(page.getByRole("link", { name: "Campaigns" })).toBeVisible();
      await settle(page);
      await shot(page, `overview-rail-${theme}`);
    });
  });

  test.describe(`${theme} ui inventory`, () => {
    test.use({ viewport: VIEWPORTS.desktop });

    test("every component", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/dev/ui");
      await expect(page.getByRole("heading", { name: "UI inventory" })).toBeVisible();
      await settle(page); // hydrated, so React handles the synthetic drag event
      const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
      await page.getByTestId("dropzone-drag").locator("button").dispatchEvent("dragover", { dataTransfer });
      await expect(page.getByTestId("dropzone-drag").getByText("Drop to upload")).toBeVisible();
      await page.getByTestId("focus-demo").focus();
      await settle(page);
      await shot(page, `ui-inventory-${theme}`, true);
    });

    test("overlays", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/dev/ui");
      await page.getByRole("button", { name: "Neutral toast" }).click();
      await page.getByRole("button", { name: "Success toast" }).click();
      await page.getByRole("button", { name: "Danger toast" }).click();
      await page.getByTestId("tooltip-demo").hover();
      await expect(page.getByRole("tooltip")).toBeVisible();
      await settle(page);
      await shot(page, `ui-toast-tooltip-${theme}`);
      await page.keyboard.press("Escape");

      await page.getByTestId("alert-demo").click();
      const dialog = page.getByRole("alertdialog", { name: "Cancel this campaign?" });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("button", { name: "Keep campaign" })).toBeFocused();
      await shot(page, `ui-alert-dialog-${theme}`);
    });
  });
}

test.describe("keyboard and theme", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  test("sidebar is keyboard reachable with a visible focus ring", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab"); // skip link
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Tab"); // logo
    await page.keyboard.press("Tab");
    const overview = page.getByRole("link", { name: "Overview", exact: true });
    await expect(overview).toBeFocused();
    const outline = await overview.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe("solid");
  });

  test("admin section is shown to admins", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Mailboxes" })).toHaveAttribute("href", "/admin/mailboxes");
    await expect(page.getByRole("link", { name: "Suppressions" })).toHaveAttribute("href", "/admin/suppressions");
  });

  test("theme toggle persists across reloads without a flash", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    // Server-rendered from the cookie: the attribute is in the initial HTML.
    const html = await (await page.request.get("/")).text();
    expect(html).toContain('data-theme="light"');
    await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
  });
});
