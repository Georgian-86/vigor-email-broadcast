import { defineConfig } from "@playwright/test";

// e2e runs against `next dev` with the dev auth bypass (never set in production; see R5)
// and sending disabled. The bypass user lives in DATABASE_URL (default: local vigor_dev).
export default defineConfig({
  testDir: "e2e",
  // Specs share one dev database and the one dev-bypass user (sidebar quota sums that user's mailboxes).
  workers: 1,
  snapshotPathTemplate: "e2e/__screenshots__/{arg}{ext}",
  use: {
    baseURL: "http://localhost:3000",
    deviceScaleFactor: 2,
    // Sandboxes with a preinstalled Chromium that doesn't match this Playwright version set
    // PLAYWRIGHT_CHROMIUM_PATH (e.g. /opt/pw-browsers/chromium) instead of `playwright install`.
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : undefined,
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/login",
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      AUTH_DEV_USER_EMAIL: process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example",
      AUTH_DEV_USER_ROLE: process.env.AUTH_DEV_USER_ROLE ?? "admin",
      SENDING_ENABLED: "false",
      // Mailbox onboarding only accepts addresses on this domain.
      ALLOWED_DOMAIN: "vigorlaunchpad.example",
      // Import preview skips real DNS so screenshots are deterministic.
      IMPORT_SKIP_MX: "true",
      // Test-only secret; e2e/unsubscribe.spec.ts signs tokens with the same value.
      UNSUBSCRIBE_SECRET: "e2e-unsubscribe-secret-0123456789abcdef",
      // Shown in the template preview's compliance footer.
      COMPANY_POSTAL_ADDRESS: "Vigor Launchpad, 210 Harbor Street, Suite 4, Portland, ME 04101",
      // Task 14: attachments go to a local folder instead of Supabase Storage (dev/e2e only).
      ATTACHMENT_STORE_DIR: process.env.ATTACHMENT_STORE_DIR ?? "/tmp/vigor-e2e-attachments",
      DATABASE_URL: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
    },
  },
});
