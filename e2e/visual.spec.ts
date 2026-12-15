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

/** Rail (768–1023px): the aside is 56px and nothing in it (logo included) spills past it. */
async function expectRailContained(page: Page) {
  const aside = page.locator("aside");
  const box = await aside.boundingBox();
  expect(box?.width).toBe(56);
  const overflow = await aside.evaluate((el) => {
    const right = el.getBoundingClientRect().right;
    return [...el.querySelectorAll("*")]
      .filter((n) => getComputedStyle(n).display !== "none" && n.getBoundingClientRect().width > 0)
      .filter((n) => !n.closest(".sr-only") && !n.classList.contains("sr-only"))
      .filter((n) => n.getBoundingClientRect().right > right + 0.5)
      .map((n) => n.outerHTML.slice(0, 80));
  });
  expect(overflow).toEqual([]);
}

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

      test("home empty state", async ({ page }) => {
        await useTheme(page, theme);
        await page.goto("/");
        await expect(page.getByRole("heading", { name: "Home", level: 1 })).toBeVisible();
        await expect(page.getByText("No campaigns running.")).toBeVisible();
        // Task 2: the dev user (an admin) owns no mailbox, so the one next step is to add it.
        const next = page.getByRole("region", { name: "Connect your Gmail" });
        await expect(next).toContainText("Vigor sends from your own Gmail. Add it once and you're set.");
        const cta = page.getByRole("link", { name: "Add my Gmail" });
        await expect(cta).toHaveAttribute("href", "/admin/mailboxes");
        await expect(cta).toBeInViewport({ ratio: 1 }); // first screen, mobile included
        // Task 11: the "My Gmail" region says so and names the address to add.
        const gmail = page.getByRole("region", { name: "My Gmail" });
        await expect(gmail).toContainText("No Gmail added yet.");
        await expect(gmail).toContainText("maya.chen@vigorlaunchpad.example in Mailboxes, then connect it here.");
        if (theme === "light") await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
        else await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
        await settle(page);
        await shot(page, `home-${vp}-${theme}`);
      });

      // Simple UI Task 6: empty lists say what the page is for and offer the one next step.
      const EMPTY = [
        {
          page: "campaigns",
          url: "/campaigns",
          title: "No campaigns yet",
          body: "A campaign sends one email to the people you choose, a few at a time, from your Gmail.",
          primary: "New campaign",
        },
        {
          page: "contacts",
          url: "/contacts",
          title: "No contacts yet",
          body: "Upload a spreadsheet with an email column. Names and company are optional but make emails feel personal.",
          primary: "Add contacts",
        },
        {
          page: "templates",
          url: "/templates",
          title: "No emails yet",
          body: "Write it once with blanks like {{first_name}}. Vigor fills them in for each person.",
          primary: "Write a new email",
        },
      ];
      for (const e of EMPTY)
        test(`${e.page} empty state`, async ({ page }) => {
          await useTheme(page, theme);
          await page.goto(e.url);
          const main = page.getByRole("main");
          await expect(main.getByRole("heading", { name: e.title })).toBeVisible();
          await expect(main.getByText(e.body)).toBeVisible();
          // Exactly one accent button, in the first screen.
          const primary = main.getByRole("link", { name: e.primary });
          await expect(primary).toHaveCount(1);
          await expect(primary).toHaveAttribute("data-variant", "primary");
          await expect(primary).toBeInViewport({ ratio: 1 });
          await expect(main.locator('[data-variant="primary"]')).toHaveCount(1);
          if (e.page === "contacts")
            await expect(main.getByRole("link", { name: "Download a sample sheet" })).toHaveAttribute(
              "href",
              "/sample-contacts.csv",
            );
          await settle(page);
          await shot(page, `${e.page}-empty-${vp}-${theme}`);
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
      await expect(sheet.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(sheet.getByText("No Gmail connected")).toBeVisible();
      await settle(page);
      await shot(page, `menu-mobile-${theme}`);
    });
  });

  test.describe(`${theme} rail`, () => {
    test.use({ viewport: { width: 900, height: 700 } });
    test("icon rail between 768 and 1024", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/");
      await expect(page.getByRole("link", { name: "Campaigns", exact: true })).toBeVisible();
      await settle(page);
      await expectRailContained(page);
      await shot(page, `home-rail-${theme}`);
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

test.describe("rail without JavaScript", () => {
  test.use({ viewport: { width: 900, height: 700 }, javaScriptEnabled: false });
  test("server HTML already renders the collapsed rail", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Home", level: 1 })).toBeVisible();
    await expectRailContained(page);
    await expect(page.locator("aside").getByText("No Gmail connected")).toBeHidden();
    await shot(page, "home-rail-nojs-dark");
  });
});

test.describe("keyboard and theme", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  test("sidebar is keyboard reachable with a visible focus ring", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab"); // skip link
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Tab"); // logo
    await page.keyboard.press("Tab");
    const home = page.getByRole("link", { name: "Home", exact: true });
    await expect(home).toBeFocused();
    const outline = await home.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).toBe("solid");
  });

  test("theme toggle in the mobile sheet stays in sync after reopening", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobile);
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.keyboard.press("Escape");
    await open.click();
    const toggle = page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Switch to dark theme" });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.*/);
  });

  test("disabled dropzone is dimmed and ignores hover", async ({ page }) => {
    await page.goto("/dev/ui");
    const disabled = page.getByTestId("dropzone-disabled").locator("button");
    await expect(disabled).toBeDisabled();
    expect(await disabled.evaluate((el) => getComputedStyle(el).opacity)).toBe("0.5");
    const idle = await page.getByTestId("dropzone-idle").locator("button").evaluate((el) => getComputedStyle(el).backgroundColor);
    await disabled.hover({ force: true });
    expect(await disabled.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(idle);
  });

  test("admin section is shown to admins", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Mailboxes" })).toHaveAttribute("href", "/admin/mailboxes");
    await expect(page.getByRole("link", { name: "Do-not-email list" })).toHaveAttribute("href", "/admin/suppressions");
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
