import { expect, test, type Locator, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { noSideScroll } from "./helpers";

// Templates and the campaign wizard (Task 11), against `next dev` with SENDING_ENABLED=false.
// Seeds the dev bypass user's mailbox, two contact sets, two templates and two campaigns in
// vigor_dev, and removes exactly those rows afterwards. Screenshots go to e2e/__screenshots__/.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const MAILBOX = DEV_EMAIL;
const THEMES = ["dark", "light"] as const;
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

// Set A: free to email (wizard flow and the seeded draft). Set B: inside the seeded live campaign.
const SET_A = [
  ["clara.voss@marrowgate-studio.example", "Clara", "Voss", "Marrowgate Studio"],
  ["felix.ortega@windmere-creative.example", "Felix", "Ortega", "Windmere Creative"],
  ["greta.holm@pinecrest-digital.example", "Greta", "Holm", "Pinecrest Digital"],
  ["jonah.reyes@stillwater-labs.example", "Jonah", "Reyes", "Stillwater Labs"],
  ["maren.olsen@foxglove-brands.example", "Maren", "Olsen", "Foxglove Brands"],
  ["bram.kessler@ashgrove-partners.example", "Bram", "Kessler", null],
] as const;
const SET_B = [
  "yuki.mori@birchway-collective.example",
  "elena.marsh@cobaltreef-media.example",
  "hugo.lambert@driftwood-agency.example",
  "ivo.petrak@greyfield-media.example",
  "nadia.cole@larkspur-group.example",
  "pavel.novak@redcliff-works.example",
];
const TEMPLATE_NAMES = ["Agency intro", "Studio intro", "Q1 studio note", "Q1 studio note (copy)"];
const CAMPAIGN_NAMES = [
  "Spring agency outreach",
  "Q1 studio outreach",
  "Harbor studios, January",
  "Harbor studios, now",
  "Harbor studios, keyboard",
];

const LINT_TEMPLATE = {
  name: "Agency intro",
  subject: "{Quick question|A thought} for {{company|your team}}",
  body_text:
    "Hi {{first_name}},\n\nI run partnerships at Vigor Launchpad. We help studios like {{company|yours}} " +
    "launch client sites in half the time.\n\nClick here to see two recent launches: https://vigorlaunchpad.example/work\n\n" +
    "Worth a 15-minute call next week?\n\nMaya",
  body_html:
    "<p>Hi {{first_name}},</p><p>I run partnerships at Vigor Launchpad. We help studios like {{company|yours}} " +
    'launch client sites in half the time.</p><p><a href="https://vigorlaunchpad.example/work">Two recent launches</a></p>' +
    "<p>Worth a 15-minute call next week?</p><p>Maya</p>",
};

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});
let userId = "";
const seeded = { draft: "", live: "", template: "", liveTemplate: "" };

async function cleanup() {
  const camps = await pool.query<{ id: string }>(
    "select c.id from campaigns c join mailboxes m on m.id = c.mailbox_id where m.email = $1 and c.name = any($2)",
    [MAILBOX, CAMPAIGN_NAMES],
  );
  const tpls = await pool.query<{ id: string }>(
    "select t.id from templates t join profiles p on p.id = t.owner_id where p.email = $1 and t.name = any($2)",
    [DEV_EMAIL, TEMPLATE_NAMES],
  );
  const ids = [...camps.rows, ...tpls.rows].map((r) => r.id);
  await pool.query("delete from events where entity_id = any($1::uuid[])", [ids]);
  await pool.query("delete from campaigns where id = any($1::uuid[])", [camps.rows.map((r) => r.id)]); // cascades
  await pool.query("delete from templates where id = any($1::uuid[])", [tpls.rows.map((r) => r.id)]);
  await pool.query("delete from contacts where email = any($1)", [[...SET_A.map((c) => c[0]), ...SET_B]]);
  await pool.query("delete from mailboxes where email = $1", [MAILBOX]);
}

/** The same row the dev auth bypass creates (auth.users default id, profile via trigger). */
async function devUserId(): Promise<string> {
  const found = await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL]);
  if (found.rows[0]) return found.rows[0].id;
  const made = await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL]);
  return made.rows[0].id;
}

async function seed() {
  userId = await devUserId();
  await pool.query("update profiles set full_name = 'Maya Chen' where id = $1", [userId]);
  // Warming, started 9 days ago: week 2 of the ramp, 40 a day.
  const mb = await pool.query<{ id: string }>(
    "insert into mailboxes (email, owner_id, status, warmup_started_on, auth_mode) values ($1, $2, 'warming', current_date - 9, 'dwd') returning id",
    [MAILBOX, userId],
  );
  const mailboxId = mb.rows[0].id;
  const contactIds: string[] = [];
  for (const [email, first, last, company] of SET_A) {
    const r = await pool.query<{ id: string }>(
      "insert into contacts (email, first_name, last_name, company, domain) values ($1, $2, $3, $4, split_part($1, '@', 2)) returning id",
      [email, first, last, company],
    );
    contactIds.push(r.rows[0].id);
  }
  const t = await pool.query<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text, body_html) values ($1, $2, $3, $4, $5) returning id",
    [userId, LINT_TEMPLATE.name, LINT_TEMPLATE.subject, LINT_TEMPLATE.body_text, LINT_TEMPLATE.body_html],
  );
  seeded.template = t.rows[0].id;
  // The live campaign's template: locked while the campaign runs (R28).
  const lt = await pool.query<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, 'Q1 studio note', $2, $3) returning id",
    [userId, "A launch idea for {{company|your studio}}", "Hi {{first_name|there}},\n\nA short note about launch sites.\n\nMaya"],
  );
  seeded.liveTemplate = lt.rows[0].id;

  // A draft with everything chosen, for screenshots of every wizard step.
  const draft = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, 'Spring agency outreach', 'send', 'America/New_York', '09:30', '17:30', '{1,2,3,4,5}',
             '2027-01-04 09:30-05') returning id`,
    [userId, mailboxId],
  );
  seeded.draft = draft.rows[0].id;
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [
    seeded.draft,
    seeded.template,
  ]);
  await pool.query(
    "insert into campaign_contacts (campaign_id, contact_id) select $1, unnest($2::uuid[])",
    [seeded.draft, contactIds.slice(0, 5)],
  );

  // A running campaign with real-looking progress, for the detail screenshots. It sends any time, so
  // its status sentence reads "Sending now" whenever the spec runs.
  const live = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, 'Q1 studio outreach', 'send', 'draft', 'America/New_York', '00:00', '24:00', '{1,2,3,4,5,6,7}',
             now() - interval '2 days') returning id`,
    [userId, mailboxId],
  );
  seeded.live = live.rows[0].id;
  // Step 0 is locked outside draft (0013), so add it first, then go live.
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [
    seeded.live,
    seeded.liveTemplate,
  ]);
  await pool.query("update campaigns set status = 'running' where id = $1", [seeded.live]);
  const statuses = ["sent", "sent", "sent", "failed", "queued", "queued"];
  for (const [i, email] of SET_B.entries()) {
    const co = await pool.query<{ id: string }>(
      "insert into contacts (email, first_name, company, domain) values ($1, initcap(split_part($1, '.', 1)), " +
        "initcap(replace(split_part(split_part($1, '@', 2), '.', 1), '-', ' ')), split_part($1, '@', 2)) returning id",
      [email],
    );
    const cc = await pool.query<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [seeded.live, co.rows[0].id],
    );
    const status = statuses[i];
    await pool.query(
      `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error)
       values ($1, 0, $2, now() - make_interval(hours => $3), $4, case when $4 = 'sent' then now() - make_interval(hours => $3) end,
               case when $4 = 'failed' then 'gmail_400:invalidArgument' end)`,
      [cc.rows[0].id, mailboxId, 30 - i * 4, status],
    );
  }
}

test.describe.configure({ mode: "serial" });
test.use({ timezoneId: "America/New_York" });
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
/** Full-page shots pin the wizard's sticky footer in place so it does not cover content mid-page. */
async function shot(page: Page, name: string, fullPage = true) {
  if (fullPage) await page.addStyleTag({ content: "[data-wizard-footer],[data-sticky-actions]{position:static !important}" });
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage, animations: "disabled" });
}
async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
}
const step = (s: string) => `/campaigns/new?id=${seeded.draft}&step=${s}`;
const STEP_LABEL: Record<string, string> = { email: "Email", people: "People", followups: "Follow-ups", review: "Review & start" };
/** Keyboard only: Tab until `target` has focus. */
async function tabTo(page: Page, target: Locator, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement).catch(() => false)) return;
  }
  throw new Error("not reachable with Tab");
}

for (const theme of THEMES) {
  test.describe(`${theme} screens`, () => {
    test.use({ viewport: DESKTOP });

    test("template editor shows lint warnings and a live preview", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/templates/${seeded.template}`);
      await expect(page.getByRole("heading", { name: "Agency intro", level: 1 })).toBeVisible();
      const checks = page.getByRole("region", { name: "Spam check" });
      await expect(checks).toContainText("things to check before sending");
      await expect(checks).toContainText('"click here"');
      await expect(checks).toContainText("{{first_name}} has no fallback");
      const preview = page.getByRole("article", { name: "Email preview" });
      await expect(preview).toContainText(/Hi [A-Z][a-z]+,/);
      await expect(preview).not.toContainText("Added automatically to every email");
      await expect(preview).not.toContainText("unsubscribe");
      await settle(page);
      await shot(page, `template-editor-${theme}`);

      await page.getByRole("tab", { name: "HTML" }).click();
      const frame = page.getByTitle("HTML version of the email");
      await expect(frame).toHaveAttribute("sandbox", "");
      expect(await frame.getAttribute("srcdoc")).toContain("default-src 'none'; style-src 'unsafe-inline'");
      await expect(page.frameLocator('iframe[title="HTML version of the email"]').getByText("Two recent launches")).toBeVisible();
      await settle(page);
      await shot(page, `template-editor-html-${theme}`);
    });

    test("a template used by a live campaign is read-only (R28)", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/templates/${seeded.liveTemplate}`);
      await expect(page.getByText("A live campaign uses this email")).toBeVisible();
      await expect(
        page.getByText("To keep emails consistent, it can't change until that campaign finishes or is stopped. Make a copy to edit."),
      ).toBeVisible();
      await expect(page.getByLabel("Subject")).toHaveAttribute("readonly", "");
      await expect(page.getByLabel("Message", { exact: true })).toHaveAttribute("readonly", "");
      await expect(page.getByRole("button", { name: "Save", exact: true })).toHaveCount(0);
      await expect(page.getByRole("group", { name: "Insert" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Make a copy" })).toBeVisible();
      await settle(page);
      await shot(page, `template-editor-locked-${theme}`);
    });

    test("templates and campaigns lists", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/templates");
      await expect(page.getByRole("link", { name: "Agency intro" })).toBeVisible();
      await expect(page.getByRole("row", { name: /Agency intro/ })).toContainText(/\d+ campaigns?|Not used yet/);
      await expect(page.getByRole("row", { name: /Agency intro/ })).toContainText("Has formatting");
      await expect(page.getByRole("link", { name: "Write a new email" })).toHaveAttribute("data-variant", "primary");
      await settle(page);
      await shot(page, `templates-list-${theme}`, false);
      await page.goto("/campaigns");
      // One row per campaign: name, status word, the status sentence and its progress bar.
      const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: /Q1 studio outreach.*Sending/ }) });
      await expect(row).toContainText("3 of 6 emails sent");
      await expect(row.getByRole("meter", { name: "Q1 studio outreach progress" })).toBeVisible();
      await expect(page.getByText("Times are India time (IST).")).toBeVisible();
      await settle(page);
      await shot(page, `campaigns-list-${theme}`, false);
    });

    for (const s of ["email", "people", "followups", "review"]) {
      test(`wizard ${s} step`, async ({ page }) => {
        await useTheme(page, theme);
        await page.goto(step(s));
        await expect(page.locator('[aria-current="step"]')).toContainText(STEP_LABEL[s]);
        if (s === "email") {
          await expect(page.getByRole("radio", { name: /Agency intro/ })).toHaveAttribute("aria-checked", "true");
          await expect(page.getByRole("heading", { name: /^What [A-Z][a-z]+ will see$/ })).toBeVisible();
          await expect(page.getByRole("heading", { name: "Spam check" })).toBeVisible();
        }
        if (s === "people") await expect(page.getByText(/^5 of \d+ selected$/)).toBeVisible();
        if (s === "followups") {
          await expect(page.getByRole("radio", { name: /No follow-ups/ })).toHaveAttribute("aria-checked", "true");
        }
        if (s === "review") {
          await expect(page.getByText("Test mode: no real emails go out here")).toBeVisible();
          // The plan in one sentence: 4 Jan 2027 09:30 New York is 8:00 PM IST; 5 people fit in one day.
          const plan = page.getByRole("group", { name: "Your plan" });
          await expect(plan).toContainText(
            `5 people will get this email from ${MAILBOX}, starting Mon 4 Jan 2027 at 8:00 PM, about 1 every 30 seconds.`,
          );
          await expect(plan).toContainText("Emails go out between 9:30 AM and 5:30 PM (New York), Mon to Fri.");
          await expect(plan).not.toContainText("days and finishes");
          await expect(page.getByText("Cap on start day")).toHaveCount(0);
          await expect(page.getByRole("radio", { name: /Pick a day and time/ })).toHaveAttribute("aria-checked", "true");
          await expect(page.getByRole("button", { name: "Schedule for Mon 4 Jan 2027 at 8:00 PM" })).toBeEnabled();
        }
        await settle(page);
        await shot(page, `wizard-${s}-${theme}`);
      });
    }

    test("campaign detail", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/campaigns/${seeded.live}`);
      await expect(page.getByRole("heading", { name: "Q1 studio outreach" })).toBeVisible();
      await expect(page.locator("main header").getByText("Sending", { exact: true })).toBeVisible();
      // One sentence and one bar lead the page; the pace comes from the mailbox's gap.
      const status = page.getByRole("region", { name: "Status", exact: true });
      await expect(status).toContainText("Sending now. 3 of 6 emails sent. The other 2 go out about 1 every 30 seconds.");
      await expect(status.getByRole("meter", { name: "Campaign progress" })).toBeVisible();
      await expect(status).toContainText("1 needs a look");
      // Needs a look is open: the person, a status word and a plain reason, no error code.
      const look = page.locator("details#needs-a-look");
      await expect(look).toHaveAttribute("open", "");
      await expect(look).toContainText("ivo.petrak@greyfield-media.example");
      await expect(look).toContainText("Gmail rejected this email.");
      await expect(look).not.toContainText("gmail_400");
      // One primary action.
      await expect(page.locator("main header").getByRole("link", { name: "Add people" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Pause sending" })).toBeVisible();
      // The tables wait behind "Show details".
      await expect(page.getByRole("region", { name: "Emails by status" })).toBeHidden();
      await settle(page);
      await shot(page, `campaign-detail-${theme}`);
      await page.getByText("Show details").click();
      await expect(page.getByRole("row", { name: /IST/ }).first()).toBeVisible(); // times are always IST
      const byStatus = page.getByRole("region", { name: "Emails by status" });
      await expect(byStatus.getByRole("row", { name: /Didn.t send 1/ })).toBeVisible();
      // Only non-zero statuses.
      await expect(byStatus.getByRole("row", { name: /Sending now/ })).toHaveCount(0);
      const latest = page.getByRole("region", { name: "Latest emails" });
      await expect(latest.getByRole("cell", { name: "Gmail rejected this email." })).toHaveAttribute(
        "title",
        "gmail_400:invalidArgument",
      );
      await settle(page);
      if (theme === "dark") await shot(page, "campaign-detail-details-open-dark");
      await page.getByText("Show details").click();
      await page.getByRole("button", { name: "Cancel campaign" }).click();
      const dialog = page.getByRole("alertdialog", { name: "Cancel this campaign?" });
      await expect(dialog).toContainText("Cancels 2 queued emails.");
      await expect(dialog.getByRole("button", { name: "Keep campaign" })).toBeFocused();
      await shot(page, `campaign-cancel-dialog-${theme}`, false);
      await dialog.getByRole("button", { name: "Keep campaign" }).click();
    });

    test("finished campaign: success bar, never red", async ({ page }) => {
      await useTheme(page, theme);
      await pool.query("update campaigns set status = 'completed' where id = $1", [seeded.live]);
      try {
        await page.goto(`/campaigns/${seeded.live}`);
        await expect(page.locator("main header").getByText("Finished", { exact: true })).toBeVisible();
        const status = page.getByRole("region", { name: "Status", exact: true });
        await expect(status).toContainText("Finished. 3 of 6 emails were sent.");
        const fill = status.getByRole("meter", { name: "Campaign progress" }).locator("div");
        await expect(fill).toHaveClass(/bg-success/);
        await expect(fill).not.toHaveClass(/bg-danger/);
        // Finished takes more people: Add people is the one primary.
        await expect(page.locator("main header").getByRole("link", { name: "Add people" })).toBeVisible();
        await expect(page.getByRole("button", { name: "Pause sending" })).toHaveCount(0);
        await settle(page);
        await shot(page, `campaign-detail-finished-${theme}`);
      } finally {
        await pool.query("update campaigns set status = 'running' where id = $1", [seeded.live]);
      }
    });
  });

  test.describe(`${theme} mobile`, () => {
    test.use({ viewport: MOBILE });
    test("campaign detail fits 390 px with its primary in the first viewport", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/campaigns/${seeded.live}`);
      await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText("Sending now. 3 of 6");
      await expect(page.getByRole("link", { name: "Add people" })).toBeInViewport();
      await noSideScroll(page);
      await page.getByText("Show details").click();
      await noSideScroll(page);
    });
    test("editor and review", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/templates/${seeded.template}`);
      await expect(page.getByRole("article", { name: "Email preview" })).toBeVisible();
      await settle(page);
      await noSideScroll(page);
      await shot(page, `template-editor-mobile-${theme}`);
      await page.goto(step("review"));
      await expect(page.getByText("Step 4 of 4: Review & start")).toBeVisible();
      await settle(page);
      await noSideScroll(page);
      await shot(page, `wizard-review-mobile-${theme}`);
    });
  });
}

test.describe("end to end", () => {
  test.use({ viewport: DESKTOP });

  test("writing a template blocks tracking markup and saves", async ({ page }) => {
    await page.goto("/templates/new");
    await page.getByLabel("Name — only you see this").fill("Studio intro");
    await page.getByLabel("Subject").fill("Launch faster at {{company|your studio}}");
    await page.getByLabel("Message", { exact: true }).fill(
      "Hi {{first_name|there}},\n\nWe build launch sites for studios like {{company|yours}}. Open to a short call?\n\nMaya",
    );
    await page.getByText("Add formatting (optional)").click();
    await page.getByRole("button", { name: "Add a formatted version" }).click();
    await page
      .getByLabel("Formatted version")
      .fill(
        '<p style="background:u&#114;l(https://t.example/p.gif)">Hi {{first_name|there}}</p>' +
          '<img src="https://t.example/open.gif"><a href="java&#x09;script:alert(1)">site</a>',
      );
    const blocking = page.getByRole("alert").filter({ hasText: "Fix before saving" });
    await expect(blocking).toContainText("Remove <img>");
    await expect(blocking).toContainText("Remove style= attributes");
    await expect(blocking).toContainText('The link "javascript:alert(1)"');
    await settle(page);
    await shot(page, "template-editor-violation-dark", false); // viewport: the sticky sidebar breaks full-page shots
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page).toHaveURL(/\/templates\/new$/); // blocked client-side
    await page.getByRole("button", { name: "Remove formatting" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Looks good. Nothing here should land it in spam." })).toBeVisible();
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page).toHaveURL(/\/templates\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: "Studio intro", level: 1 })).toBeVisible();
  });

  test("a locked template is duplicated into an editable copy", async ({ page }) => {
    await page.goto(`/templates/${seeded.liveTemplate}`);
    await page.getByRole("button", { name: "Make a copy" }).click();
    await expect(page).not.toHaveURL(new RegExp(seeded.liveTemplate));
    await expect(page.getByRole("heading", { name: "Q1 studio note (copy)", level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
    await expect(page.getByLabel("Subject")).not.toHaveAttribute("readonly", "");
  });

  test("Insert chips put a placeholder with its fallback at the cursor in the Message", async ({ page }) => {
    await page.goto("/templates/new");
    const message = page.getByLabel("Message", { exact: true });
    // Never touched: the chip adds at the end, and the cursor lands after it.
    await page.getByRole("button", { name: "Insert First name" }).click();
    await expect(message).toHaveValue("{{first_name|there}}");
    await expect(message).toBeFocused();
    await page.keyboard.type(", hello from");
    await page.getByRole("button", { name: "Insert Company" }).click();
    await expect(message).toHaveValue("{{first_name|there}}, hello from {{company|your team}}");
    // Their fallbacks keep the spam check quiet about blanks.
    await expect(page.getByRole("region", { name: "Spam check" })).not.toContainText("has no fallback");
    // Inside an existing placeholder: it goes after it, never splitting it.
    await message.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(5, 5));
    await page.getByRole("button", { name: "Insert Last name" }).click();
    await expect(message).toHaveValue("{{first_name|there}} {{last_name|}}, hello from {{company|your team}}");
    // Every chip has a fallback, so a contact without the field never blocks scheduling.
    await expect(page.getByRole("region", { name: "Spam check" })).not.toContainText("has no fallback");
  });

  test("the wizard schedules a campaign; pause, resume and cancel work", async ({ page }) => {
    await page.goto("/campaigns/new");

    // Email: no start screen; the draft is created on Continue.
    await expect(page.locator('[aria-current="step"]')).toContainText("Email");
    await page.getByRole("radio", { name: /Studio intro/ }).click();
    await expect(page.getByLabel("Campaign name")).toHaveValue(/^Studio intro, \d{1,2} [A-Z][a-z]{2}$/);
    await expect(page.getByRole("article", { name: "Email preview" })).toContainText(/Launch faster at /);
    await page.getByLabel("Campaign name").fill("Harbor studios, January");
    await page.getByRole("button", { name: "Continue" }).click();

    // People
    await expect(page.locator('[aria-current="step"]')).toContainText("People");
    await page.getByLabel("Search contacts").fill("studio");
    await expect(page.getByRole("row")).toHaveCount(2); // header + Marrowgate Studio
    await page.getByLabel("Search contacts").fill("");
    for (const email of [SET_A[0][0], SET_A[1][0], SET_A[2][0], SET_A[5][0]]) {
      await page.getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) }).click();
    }
    await expect(page.getByText(/^4 of \d+ selected$/)).toBeVisible();
    // Task 13: a contact emailed recently is offered with a badge; one still queued is not offered.
    await expect(page.getByRole("row", { name: new RegExp(`Emailed.*${SET_B[0].replace(/\./g, "\\.")}`) })).toBeVisible();
    await expect(page.getByText(SET_B[4])).toHaveCount(0);
    await page.getByRole("button", { name: "Continue with 4 people" }).click();

    // Follow-ups: none by default.
    await expect(page.locator('[aria-current="step"]')).toContainText("Follow-ups");
    await expect(page.getByRole("radio", { name: /No follow-ups/ })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: "Continue" }).click();

    // Review & start: Start now is the default; Pick a day and time reveals the fields, with IST
    // picked for a fresh draft whatever the browser's zone (this spec runs the browser in New York).
    await expect(page.locator('[aria-current="step"]')).toContainText("Review & start");
    await expect(page.getByRole("radio", { name: /Start now/ })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByLabel("Start date")).toHaveCount(0);
    await page.getByRole("radio", { name: /Pick a day and time/ }).click();
    await page.getByText(/^Sending hours: /).click();
    await expect(page.getByRole("combobox", { name: "Time zone" })).toHaveText(/IST/);
    await page.getByRole("combobox", { name: "Time zone" }).click();
    await page.getByRole("option", { name: /New York/ }).click();
    await expect(page.getByRole("combobox", { name: "Time zone" })).toHaveText(/New York/);
    await page.getByLabel("Start date").fill("2027-02-01");
    await page.getByLabel("Start time").fill("10:00");
    await page.getByLabel("Window opens").fill("09:30");
    await page.getByLabel("Window closes").fill("16:30");
    await page.getByRole("button", { name: "Fri", exact: true }).click(); // Mon to Thu
    await expect(page.getByText("Sending hours: between 9:30 AM and 4:30 PM (New York), Mon to Thu")).toBeVisible();
    await expect(page.getByText("Test mode: no real emails go out here")).toBeVisible();
    // The plan is recomputed on the server from what was saved: 1 Feb 2027 10:00 New York = 8:30 PM IST.
    const plan = page.getByRole("group", { name: "Your plan" });
    await expect(plan).toContainText(
      `4 people will get this email from ${MAILBOX}, starting Mon 1 Feb 2027 at 8:30 PM, about 1 every 30 seconds.`,
    );
    await expect(plan).toContainText("Emails go out between 9:30 AM and 4:30 PM (New York), Mon to Thu.");
    await settle(page);
    await shot(page, "wizard-review-later-dark");
    await page.getByRole("button", { name: "Schedule for Mon 1 Feb 2027 at 8:30 PM" }).click();

    // Detail
    await expect(page).toHaveURL(/\/campaigns\/[0-9a-f-]{36}$/);
    const id = page.url().split("/").pop()!;
    await expect(page.getByRole("heading", { name: "Harbor studios, January" })).toBeVisible();
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    // Times show in IST whatever the campaign's zone or the browser's: 1 Feb 2027 10:00 New York = 8:30 PM IST.
    await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText(
      "Starts Mon 1 Feb 2027 at 8:30 PM. 4 emails are ready to go.",
    );
    await page.getByText("Show details").click();
    await expect(page.getByText("Mon 1 Feb 2027, 20:30 IST").first()).toBeVisible();
    const msgs = await pool.query<{ status: string; due_at: Date }>(
      "select m.status, m.due_at from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id where cc.campaign_id = $1",
      [id],
    );
    expect(msgs.rows).toHaveLength(4);
    for (const m of msgs.rows) {
      expect(m.status).toBe("queued");
      // Mon 1 Feb 2027 10:00 New York = 15:00 UTC, inside the 09:30-16:30 window.
      expect(m.due_at.toISOString()).toBe("2027-02-01T15:00:00.000Z");
    }

    await page.getByRole("button", { name: "Pause sending" }).click();
    await expect(page.locator("main header").getByText("Paused", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText("Paused. 0 of 4 emails sent. Press Resume sending to carry on.");
    await page.getByRole("button", { name: "Resume sending" }).click();
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Cancel campaign" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
    await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText(
      "Stopped. 0 of 4 emails were sent. The other 4 won't be sent.",
    );
    // Stopped is read-only: no actions, no follow-ups card.
    await expect(page.locator("main header").getByRole("button")).toHaveCount(0);
    await expect(page.getByText("Change follow-ups")).toHaveCount(0);
    await expect
      .poll(async () =>
        (
          await pool.query<{ status: string }>(
            "select m.status from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id where cc.campaign_id = $1",
            [id],
          )
        ).rows.map((r) => r.status),
      )
      .toEqual(["cancelled", "cancelled", "cancelled", "cancelled"]);
  });

  test("Send now is the default: scheduling without touching a field starts now, still paced", async ({ page }) => {
    await page.goto("/campaigns/new");
    await page.getByRole("radio", { name: /Studio intro/ }).click();
    await page.getByLabel("Campaign name").fill("Harbor studios, now");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.locator('[aria-current="step"]')).toContainText("People");
    for (const email of [SET_A[3][0], SET_A[4][0]]) {
      await page.getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) }).click();
    }
    await page.getByRole("button", { name: "Continue with 2 people" }).click();

    await expect(page.locator('[aria-current="step"]')).toContainText("Follow-ups");
    await page.getByRole("button", { name: "Continue" }).click();

    // Review & start: Start now and Send for me are preselected, with no fields and the pacing note.
    await expect(page.locator('[aria-current="step"]')).toContainText("Review & start");
    const sendNow = page.getByRole("radio", { name: /Start now/ });
    await expect(sendNow).toHaveAttribute("aria-checked", "true");
    await expect(sendNow).toContainText("The first email goes out within a minute, then about 1 every 30 seconds.");
    await expect(page.getByLabel("Window opens")).toHaveCount(0);
    await page.getByText("More options").click();
    await expect(page.getByRole("radio", { name: /Send for me/ })).toHaveAttribute("aria-checked", "true");
    const plan = page.getByRole("group", { name: "Your plan" });
    await expect(plan).toContainText(
      new RegExp(`^2 people will get this email from ${MAILBOX.replace(/\./g, "\\.")}, starting today at \\d{1,2}:\\d{2} [AP]M, about 1 every 30 seconds\\.`),
    );
    await expect(plan).toContainText("Emails go out any time.");
    await settle(page);
    await shot(page, "wizard-review-send-now-dark");
    const before = Date.now();
    await page.getByRole("button", { name: "Start sending to 2 people" }).click();

    // Detail: queued due now, the start recorded, the window reads "any time".
    await expect(page).toHaveURL(/\/campaigns\/[0-9a-f-]{36}$/);
    const id = page.url().split("/").pop()!;
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    await expect(page.locator("main header")).toContainText(`From ${MAILBOX} · Sends any time, every day`);
    await expect(page.getByRole("region", { name: "Status", exact: true })).toContainText(/^Starts today at \d{1,2}:\d{2} [AP]M\. 2 emails are ready to go\./);
    type Row = { timezone: string; window_start: string; window_end: string; send_days: number[]; start_at: Date };
    const camp = await pool.query<Row>(
      "select timezone, window_start::text, window_end::text, send_days, start_at from campaigns where id = $1",
      [id],
    );
    expect(camp.rows[0]).toMatchObject({
      timezone: "Asia/Kolkata",
      window_start: "00:00:00",
      window_end: "24:00:00",
      send_days: [1, 2, 3, 4, 5, 6, 7],
    });
    expect(camp.rows[0].start_at.getTime()).toBeGreaterThanOrEqual(before - 5000);
    const msgs = await pool.query<{ status: string; due_at: Date }>(
      "select m.status, m.due_at from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id where cc.campaign_id = $1",
      [id],
    );
    expect(msgs.rows).toHaveLength(2);
    for (const m of msgs.rows) {
      expect(m.status).toBe("queued");
      expect(Math.abs(m.due_at.getTime() - camp.rows[0].start_at.getTime())).toBeLessThan(5000);
    }
    await page.goto("/campaigns");
    await expect(page.getByRole("link", { name: /Harbor studios, now/ })).toHaveAttribute("href", `/campaigns/${id}`);

    // Leave the contacts free for the specs that follow.
    await page.goto(`/campaigns/${id}`);
    await page.getByRole("button", { name: "Cancel campaign" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
    await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
  });

  test("keyboard only: Tab, Space, Enter and arrow keys take a campaign from New campaign to its page", async ({ page }) => {
    await page.goto("/campaigns/new");
    // Each step's heading takes focus, so Tab starts from the top of the step.
    await expect(page.getByRole("heading", { name: "Which email do you want to send?" })).toBeFocused();
    const studio = page.getByRole("radio", { name: /Studio intro/ });
    await tabTo(page, page.getByRole("radiogroup", { name: "Email" }).locator('[aria-checked="true"]'));
    for (let i = 0; i < 6 && (await studio.getAttribute("aria-checked")) !== "true"; i++) await page.keyboard.press("ArrowDown");
    await expect(studio).toHaveAttribute("aria-checked", "true");
    await expect(studio).toBeFocused();
    await tabTo(page, page.getByLabel("Campaign name"));
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Harbor studios, keyboard");
    await tabTo(page, page.getByRole("button", { name: "Continue" }));
    await page.keyboard.press("Enter");

    await expect(page.getByRole("heading", { name: "Who should get it?" })).toBeFocused();
    await tabTo(page, page.getByLabel("Search contacts"));
    await page.keyboard.type("maren");
    await tabTo(page, page.getByRole("checkbox", { name: `Select ${SET_A[4][0]}` }));
    await page.keyboard.press("Space");
    await expect(page.getByText(/^1 of \d+ selected$/)).toBeVisible();
    await tabTo(page, page.getByRole("button", { name: "Continue with 1 person" }));
    await page.keyboard.press("Enter");

    await expect(page.getByRole("heading", { name: "Follow up if they don't reply?" })).toBeFocused();
    await tabTo(page, page.getByRole("button", { name: "Continue" }));
    await page.keyboard.press("Enter");

    await expect(page.getByRole("heading", { name: "Check and start" })).toBeFocused();
    await tabTo(page, page.getByRole("button", { name: "Start sending to 1 person" }));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/campaigns\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: "Harbor studios, keyboard" })).toBeVisible();
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    // Leave the contact free for the specs that follow.
    await page.getByRole("button", { name: "Cancel campaign" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
    await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
  });

  test("old step links open the step that holds them now", async ({ page }) => {
    await page.goto(step("schedule"));
    await expect(page).toHaveURL(new RegExp(`id=${seeded.draft}&step=review$`));
    await expect(page.locator('[aria-current="step"]')).toContainText("Review & start");
    for (const [old, now] of [["mode", "review"], ["contacts", "people"], ["template", "email"]]) {
      await page.goto(step(old));
      await expect(page).toHaveURL(new RegExp(`step=${now}$`));
    }
  });

  test("picking Gmail drafts with follow-ups asks first; Keep sending for me changes nothing", async ({ page }) => {
    await pool.query("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 1, $2, 3)", [
      seeded.draft,
      seeded.template,
    ]);
    try {
      await page.goto(step("review"));
      await page.getByText("More options").click();
      await page.getByRole("radio", { name: /Save as Gmail drafts/ }).click();
      const dialog = page.getByRole("alertdialog", {
        name: "Gmail drafts can't have follow-ups. Remove your 1 follow-up and save as drafts?",
      });
      await expect(dialog.getByRole("button", { name: "Remove follow-ups" })).toBeVisible();
      await expect(dialog.getByRole("button", { name: "Keep sending for me" })).toBeFocused();
      await settle(page);
      await shot(page, "wizard-review-drafts-dialog-dark", false);
      await dialog.getByRole("button", { name: "Keep sending for me" }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByRole("radio", { name: /Send for me/ })).toHaveAttribute("aria-checked", "true");
      // Focus returns to the checked card, not the page body.
      await expect(page.getByRole("radio", { name: /Send for me/ })).toBeFocused();
      const row = await pool.query<{ mode: string; steps: number }>(
        "select mode, (select count(*)::int from campaign_steps where campaign_id = c.id and step_no > 0) as steps from campaigns c where id = $1",
        [seeded.draft],
      );
      expect(row.rows[0]).toEqual({ mode: "send", steps: 1 });
    } finally {
      await pool.query("delete from campaign_steps where campaign_id = $1 and step_no > 0", [seeded.draft]);
    }
  });

  test("review lists contacts that would render with a blank", async ({ page }) => {
    // Bram Kessler has no company, and this template has no fallback for it.
    await pool.query("update templates set body_text = 'Hi {{first_name}}, about {{company}}.' where id = $1", [
      seeded.template,
    ]);
    await pool.query(
      "insert into campaign_contacts (campaign_id, contact_id) select $1, id from contacts where email = $2",
      [seeded.draft, SET_A[5][0]],
    );
    await page.goto(step("review"));
    await expect(page.getByText("1 contact is missing a value the template needs")).toBeVisible();
    await expect(page.getByRole("row", { name: /bram\.kessler.*\{\{company\}\}/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Schedule for Mon 4 Jan 2027 at 8:00 PM" })).toBeDisabled();
    await settle(page);
    await shot(page, "wizard-review-unresolved-dark");
  });

  test("Task 13: add contacts to an existing campaign from its page, with the recent-contact warning and preview", async ({
    page,
  }) => {
    // What the live campaign already sent to Yuki (stored body) and Elena (no stored body).
    await pool.query(
      `update messages m set subject = 'A launch idea for Birchway', body_text = $2
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.id = m.campaign_contact_id and co.email = $1`,
      [SET_B[0], "Hi Yuki,\n\nA short note about launch sites. <b>not markup</b>\n\nMaya"],
    );
    await pool.query(
      `update messages m set subject = 'A launch idea for Cobaltreef', body_text = null
         from campaign_contacts cc join contacts co on co.id = cc.contact_id
        where cc.id = m.campaign_contact_id and co.email = $1`,
      [SET_B[1]],
    );
    await page.goto(`/campaigns/${seeded.live}`);
    await page.getByRole("link", { name: "Add people" }).click();
    // The first visit to /add compiles the route in `next dev`, which can take longer than the default
    // 5 s on a cold server (this was the long-standing failure here); the URL check itself is unchanged.
    await expect(page).toHaveURL(new RegExp(`/campaigns/${seeded.live}/add$`), { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Add people to Q1 studio outreach" })).toBeVisible();
    // Nothing picked yet: the button says what to do.
    await expect(page.getByRole("button", { name: "Add 0 people" })).toBeDisabled();
    await expect(page.getByText("Pick at least one person.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Upload a list" })).toHaveAttribute("href", `/contacts/import?campaign=${seeded.live}`);
    // Queued elsewhere: not offered. Already in this campaign: offered for a new round.
    await expect(page.getByText(SET_B[4])).toHaveCount(0);
    await expect(page.getByRole("row", { name: new RegExp(`${SET_B[0].replace(/\./g, "\\.")}.*Already in this campaign|Already in this campaign.*${SET_B[0].replace(/\./g, "\\.")}`) })).toBeVisible();

    for (const email of [SET_A[3][0], SET_B[0], SET_B[1]]) {
      await page.getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) }).click();
    }
    const panel = page.getByRole("region", { name: "Recently contacted" });
    await expect(panel).toContainText("2 selected contacts were emailed by the team in the last 14 days");
    const yuki = panel.getByTestId("recent-contact").filter({ hasText: SET_B[0] });
    await expect(yuki).toContainText(/Contacted (today|1 day ago) by Maya Chen/);
    await expect(yuki).toContainText("Q1 studio outreach");
    await expect(yuki).toContainText("Subject: A launch idea for Birchway");
    await yuki.getByText("Preview", { exact: true }).click();
    await expect(yuki.locator("pre")).toContainText("A short note about launch sites. <b>not markup</b>"); // escaped text
    const elena = panel.getByTestId("recent-contact").filter({ hasText: SET_B[1] });
    await elena.getByText("Preview", { exact: true }).click();
    await expect(elena).toContainText("Preview not available (older than 30 days or sent before this feature)");
    await settle(page);
    await shot(page, "campaign-add-contacts-dark");

    await page.getByRole("button", { name: "Add 3 people" }).click();
    await expect(page).toHaveURL(new RegExp(`/campaigns/${seeded.live}$`));
    const rows = await pool.query<{ email: string; round: number; status: string }>(
      `select co.email, cc.round, m.status from campaign_contacts cc join contacts co on co.id = cc.contact_id
         join messages m on m.campaign_contact_id = cc.id
        where cc.campaign_id = $1 and co.email = any($2) order by co.email, cc.round`,
      [seeded.live, [SET_A[3][0], SET_B[0], SET_B[1]]],
    );
    expect(rows.rows.map((r) => [r.email, r.round, r.status])).toEqual([
      [SET_B[1], 1, "sent"],
      [SET_B[1], 2, "queued"],
      [SET_A[3][0], 1, "queued"],
      [SET_B[0], 1, "sent"],
      [SET_B[0], 2, "queued"],
    ]);
  });
});
