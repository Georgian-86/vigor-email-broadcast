import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";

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

  // A running campaign with real-looking progress, for the detail screenshots.
  const live = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, status, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, 'Q1 studio outreach', 'send', 'draft', 'America/New_York', '09:00', '17:00', '{1,2,3,4,5}',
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
  if (fullPage) await page.addStyleTag({ content: "[data-wizard-footer]{position:static !important}" });
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage, animations: "disabled" });
}
async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
}
async function noSideScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}
const step = (s: string) => `/campaigns/new?id=${seeded.draft}&step=${s}`;

for (const theme of THEMES) {
  test.describe(`${theme} screens`, () => {
    test.use({ viewport: DESKTOP });

    test("template editor shows lint warnings and a live preview", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto(`/templates/${seeded.template}`);
      await expect(page.getByRole("heading", { name: "Agency intro", level: 1 })).toBeVisible();
      const checks = page.getByRole("region", { name: "Deliverability checks" });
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
      await expect(page.getByText("Used by 1 live campaign. Duplicate it to make changes.")).toBeVisible();
      await expect(page.getByLabel("Subject")).toHaveAttribute("readonly", "");
      await expect(page.getByLabel("Plain-text version")).toHaveAttribute("readonly", "");
      await expect(page.getByRole("button", { name: "Save template" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Duplicate" })).toBeVisible();
      await settle(page);
      await shot(page, `template-editor-locked-${theme}`);
    });

    test("templates and campaigns lists", async ({ page }) => {
      await useTheme(page, theme);
      await page.goto("/templates");
      await expect(page.getByRole("link", { name: "Agency intro" })).toBeVisible();
      await settle(page);
      await shot(page, `templates-list-${theme}`, false);
      await page.goto("/campaigns");
      await expect(page.getByRole("row", { name: /Q1 studio outreach.*Sending/ })).toContainText("3 of 6");
      await settle(page);
      await shot(page, `campaigns-list-${theme}`, false);
    });

    for (const s of ["email", "people", "followups", "review"]) {
      test(`wizard ${s} step`, async ({ page }) => {
        await useTheme(page, theme);
        await page.goto(step(s));
        const label = { email: "Email", people: "People", followups: "Follow-ups", review: "Review & start" }[s]!;
        await expect(page.locator('[aria-current="step"]')).toContainText(label);
        if (s === "people") await expect(page.getByText(/^5 of \d+ selected$/)).toBeVisible();
        if (s === "review") {
          await expect(page.getByText("Test mode: no real emails go out here")).toBeVisible();
          // The draft starts 4 Jan 2027 at 09:30 New York (20:00 IST), past the warm-up ramp: one day.
          const plan = page.getByRole("region", { name: "What will happen" });
          await expect(plan).toContainText("5 people will get this email from");
          await expect(plan).toContainText("starting Mon 4 Jan 2027 at 8:00 PM");
          await expect(plan).not.toContainText("UTC");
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
      // One sentence first; the failed email is listed with a plain reason, open by default.
      await expect(page.getByRole("region", { name: "Status" })).toContainText("3 of 6 emails sent");
      await expect(page.getByText("1 email needs a look")).toBeVisible();
      await expect(page.getByRole("list", { name: "Emails that need a look" })).toContainText("Gmail rejected this email.");
      await expect(page.getByText("Times are India time (IST).")).toBeVisible();
      // The tables are one click away.
      await page.getByText("Show details", { exact: true }).click();
      await expect(page.getByRole("row", { name: /Didn't send 1/ })).toBeVisible();
      await settle(page);
      await shot(page, `campaign-detail-${theme}`);
      await page.getByRole("button", { name: "Cancel campaign" }).click();
      const dialog = page.getByRole("alertdialog", { name: "Cancel this campaign?" });
      await expect(dialog).toContainText("The 2 emails still waiting won't be sent.");
      await expect(dialog.getByRole("button", { name: "Keep campaign" })).toBeFocused();
      await shot(page, `campaign-cancel-dialog-${theme}`, false);
      await dialog.getByRole("button", { name: "Keep campaign" }).click();
    });
  });

  test.describe(`${theme} mobile`, () => {
    test.use({ viewport: MOBILE });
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
    await page.getByLabel("Name").fill("Studio intro");
    await page.getByLabel("Subject").fill("Launch faster at {{company|your studio}}");
    await page.getByLabel("Plain-text version").fill(
      "Hi {{first_name|there}},\n\nWe build launch sites for studios like {{company|yours}}. Open to a short call?\n\nMaya",
    );
    await page.getByRole("button", { name: "Add an HTML version" }).click();
    await page
      .getByLabel("HTML version", { exact: false })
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
    await page.getByRole("button", { name: "Save template" }).click();
    await expect(page).toHaveURL(/\/templates\/new$/); // blocked client-side
    await page.getByRole("button", { name: "Remove HTML version" }).click();
    await expect(page.getByRole("status").filter({ hasText: "No deliverability problems found." })).toBeVisible();
    await page.getByRole("button", { name: "Save template" }).click();
    await expect(page).toHaveURL(/\/templates\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: "Studio intro", level: 1 })).toBeVisible();
  });

  test("a locked template is duplicated into an editable copy", async ({ page }) => {
    await page.goto(`/templates/${seeded.liveTemplate}`);
    await page.getByRole("button", { name: "Duplicate" }).click();
    await expect(page).not.toHaveURL(new RegExp(seeded.liveTemplate));
    await expect(page.getByRole("heading", { name: "Q1 studio note (copy)", level: 1 })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save template" })).toBeVisible();
    await expect(page.getByLabel("Subject")).not.toHaveAttribute("readonly", "");
  });

  test("the wizard schedules a campaign; pause, resume and cancel work", async ({ page }) => {
    // Email (step 1): the start screen is folded in; the draft is created on Continue.
    await page.goto("/campaigns/new");
    await expect(page.locator('[aria-current="step"]')).toContainText("Email");
    await page.getByRole("radio", { name: /^Studio intro/ }).click();
    await expect(page.getByRole("article", { name: "Email preview" })).toContainText("Launch faster at your studio");
    await page.getByLabel("Campaign name").fill("Harbor studios, January");
    // CC and BCC are optional and tucked away; a bad address blocks Continue until it is fixed.
    await page.getByText("Copy teammates (CC and BCC): none").click();
    await page.locator('input[name="cc"]').fill("sam@");
    await page.locator('input[name="cc"]').blur();
    await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
    await page.locator('input[name="cc"]').fill("sam@vigorlaunchpad.example");
    await expect(page.getByText("Copy teammates (CC and BCC): 1 address")).toBeVisible();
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
    await expect(page.getByRole("row", { name: new RegExp(`${SET_B[0].replace(/\./g, "\\.")}.*Emailed`) })).toBeVisible();
    await expect(page.getByText(SET_B[4])).toHaveCount(0);
    await page.getByRole("button", { name: "Continue with 4 people" }).click();

    // Follow-ups: optional; a delegated mailbox starts as Gmail drafts, so they are off with a reason.
    await expect(page.locator('[aria-current="step"]')).toContainText("Follow-ups");
    await page.getByRole("button", { name: "Continue" }).click();

    // Review & start: choose Send for me, then a day, time and sending hours. Each choice saves.
    await expect(page.locator('[aria-current="step"]')).toContainText("Review & start");
    await expect(page.getByText("Test mode: no real emails go out here")).toBeVisible();
    await page.getByRole("radio", { name: /^Send for me/ }).click();
    await expect(page.getByRole("button", { name: "Start sending to 4 people" })).toBeVisible();
    await expect(page.getByRole("radio", { name: /^Start now/ })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: /^Pick a day and time/ }).click();
    await page.getByText(/^Sending hours:/).click();
    // IST is picked for a fresh draft whatever the browser's zone (this spec runs the browser in New York).
    await expect(page.getByRole("combobox", { name: "Time zone" })).toHaveText(/IST/);
    await page.getByRole("combobox", { name: "Time zone" }).click();
    await page.getByRole("option", { name: /New York/ }).click();
    await expect(page.getByRole("combobox", { name: "Time zone" })).toHaveText(/New York/);
    await page.getByLabel("Start date").fill("2027-02-01");
    await page.getByLabel("Start date").blur();
    await page.getByLabel("Start time").fill("10:00");
    await page.getByLabel("Start time").blur();
    await page.getByLabel("From", { exact: true }).fill("09:30");
    await page.getByLabel("From", { exact: true }).blur();
    await page.getByLabel("Until").fill("16:30");
    await page.getByLabel("Until").blur();
    await page.getByRole("button", { name: "Fri", exact: true }).click(); // Mon to Thu
    await expect(page.getByText("Sending hours: between 9:30 AM and 4:30 PM, Monday to Thursday (New York time)")).toBeVisible();
    // 1 Feb 2027 10:00 New York = 20:30 IST: the summary and the button say so in IST.
    const plan = page.getByRole("region", { name: "What will happen" });
    await expect(plan).toContainText("4 people will get this email from");
    await expect(plan).toContainText("starting Mon 1 Feb 2027 at 8:30 PM");
    await expect(page.getByRole("complementary", { name: "Your campaign" })).toContainText("sam@vigorlaunchpad.example");
    await page.getByRole("button", { name: "Schedule for Mon 1 Feb 2027 at 8:30 PM" }).click();

    // Detail
    await expect(page).toHaveURL(/\/campaigns\/[0-9a-f-]{36}$/);
    const id = page.url().split("/").pop()!;
    await expect(page.getByRole("heading", { name: "Harbor studios, January" })).toBeVisible();
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "Status" })).toContainText("Starts Mon 1 Feb 2027 at 8:30 PM. 4 emails ready to go.");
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
    await page.getByRole("button", { name: "Resume sending" }).click();
    await expect(page.locator("main header").getByText("Scheduled", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Cancel campaign" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
    await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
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

  test("Start now is the default: a keyboard-only run starts now, still paced", async ({ page }) => {
    await page.goto("/campaigns/new");
    // Email: one template is always chosen; pick Studio intro with the keyboard, then Continue.
    await expect(page.locator('[role="radio"][aria-checked="true"]')).toHaveCount(1);
    await page.getByRole("radio", { name: /^Studio intro/ }).focus();
    await page.keyboard.press("Space");
    await expect(page.getByRole("radio", { name: /^Studio intro/ })).toHaveAttribute("aria-checked", "true");
    await page.getByLabel("Campaign name").fill("Harbor studios, now");
    await page.getByRole("button", { name: "Continue" }).focus();
    await page.keyboard.press("Enter");

    await expect(page.locator('[aria-current="step"]')).toContainText("People");
    for (const email of [SET_A[3][0], SET_A[4][0]]) {
      await page.getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) }).getByRole("checkbox").focus();
      await page.keyboard.press("Space");
    }
    await page.getByRole("button", { name: "Continue with 2 people" }).focus();
    await page.keyboard.press("Enter");

    await expect(page.locator('[aria-current="step"]')).toContainText("Follow-ups");
    await page.getByRole("button", { name: "Continue" }).focus();
    await page.keyboard.press("Enter");

    // Review: Start now is preselected with no fields; Send for me is one arrow key away.
    await expect(page.locator('[aria-current="step"]')).toContainText("Review & start");
    await expect(page.getByRole("radio", { name: /^Start now/ })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByLabel("Start date")).toHaveCount(0);
    await page.getByRole("radio", { name: /^Save as Gmail drafts/ }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("radio", { name: /^Send for me/ })).toHaveAttribute("aria-checked", "true");
    const start = page.getByRole("button", { name: "Start sending to 2 people" });
    await expect(start).toBeEnabled();
    const review = page.getByRole("region", { name: "Review" });
    await expect(review.getByText("Right away", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "What will happen" })).toContainText(
      `2 people will get this email from ${MAILBOX}, starting right away, about 1 every 30 seconds.`,
    );
    await settle(page);
    await shot(page, "wizard-review-send-now-dark");
    const before = Date.now();
    await start.focus();
    await page.keyboard.press("Enter");

    // Detail: queued due now, the start recorded, sending at any time.
    await expect(page).toHaveURL(/\/campaigns\/[0-9a-f-]{36}$/);
    const id = page.url().split("/").pop()!;
    await expect(page.locator("main header").getByText("Sending", { exact: true })).toBeVisible();
    await expect(page.locator("main header")).toContainText(`Sends from ${MAILBOX}, at any time of day.`);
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
    await expect(page.getByRole("row", { name: /Harbor studios, now/ })).toBeVisible();

    // Leave the contacts free for the specs that follow.
    await page.goto(`/campaigns/${id}`);
    await page.getByRole("button", { name: "Cancel campaign" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel campaign" }).click();
    await expect(page.locator("main header").getByText("Stopped", { exact: true })).toBeVisible();
  });

  test("old step links go to the new steps", async ({ page }) => {
    await page.goto(step("schedule"));
    await expect(page).toHaveURL(/step=review$/);
    await page.goto(step("contacts"));
    await expect(page).toHaveURL(/step=people$/);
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
    await expect(page.locator("[data-wizard-footer]").getByRole("button").last()).toBeDisabled();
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
    await page.waitForLoadState("networkidle");
    await page.getByRole("link", { name: "Add people" }).click();
    // The first visit compiles this route in the dev server, which can take a while under load.
    await expect(page).toHaveURL(new RegExp(`/campaigns/${seeded.live}/add$`), { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "Add contacts to Q1 studio outreach" })).toBeVisible();
    // Queued elsewhere: not offered. Already in this campaign: offered for a new round.
    await expect(page.getByText(SET_B[4])).toHaveCount(0);
    await expect(page.getByRole("row", { name: new RegExp(`${SET_B[0].replace(/\./g, "\\.")}.*In this campaign`) })).toBeVisible();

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

    await page.getByRole("button", { name: "Add 3 contacts" }).click();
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
