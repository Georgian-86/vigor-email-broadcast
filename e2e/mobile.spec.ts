import { expect, test, type Locator, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { makeUnsubToken } from "../src/lib/unsubscribe/token";
import { noSideScroll, smallTouchTargets } from "./helpers";

// Mobile that works (simple UI Task 5): every page in the audit list at 390 x 844, in both themes,
// has no sideways scroll, shows its one primary button in the first viewport, and every visible
// control is a 44 x 44 px touch target. Seeds its own rows in vigor_dev (the dev bypass user is an
// admin) and removes exactly those afterwards. Mobile dark screenshots go to e2e/__screenshots__/.
const OUT = path.join(__dirname, "__screenshots__");
mkdirSync(OUT, { recursive: true });

const DEV_EMAIL = process.env.AUTH_DEV_USER_EMAIL ?? "maya.chen@vigorlaunchpad.example";
const MAILBOX = "mobile.maya@vigorlaunchpad.example";
const OTHER = "mobile.ravi@vigorlaunchpad.example";
const OTHER_BOX = "mobile.outreach.ravi@vigorlaunchpad.example";
const THEMES = ["dark", "light"] as const;
const MOBILE = { width: 390, height: 844 };
// Must match UNSUBSCRIBE_SECRET in playwright.config.ts (as in unsubscribe.spec.ts). GET pages only.
const UNSUB_TOKEN = makeUnsubToken("sam.rivera@northwind-studio.example", "e2e-unsubscribe-secret-0123456789abcdef");
/**
 * Pages whose Ruling 3 primary is not an accent (variant="primary") button yet. Task 7 makes "Add
 * to the list" the do-not-email list's primary; remove the entry then. Every other page must
 * already show its primary as the accent button.
 */
const PRIMARY_PENDING = new Set(["do-not-email list"]);

const PEOPLE = [
  ["ines.vidal@mobile-larkfield.example", "Ines", "Vidal", "Larkfield Studio"],
  ["oskar.berg@mobile-tidewater.example", "Oskar", "Berg", "Tidewater Creative Partners International"],
  ["lena.fischer@mobile-hollowbrook.example", "Lena", "Fischer", "Hollowbrook"],
  ["tomas.reyes@mobile-saltmarsh.example", "Tomas", "Reyes", null],
  ["a.very.long.address.for.wrapping@mobile-northern-lights-design-collective.example", "Aurora", null, "Northern Lights"],
  ["mira.koh@mobile-quarry.example", "Mira", "Koh", "Quarry Labs"],
] as const;
const SUPPRESSED = ["mobile-blocked-agency.example", "nobody.here@mobile-blocked-agency.example"];
const TEMPLATES = ["Mobile intro", "Mobile follow-up note"];
const CAMPAIGNS = ["Mobile draft outreach", "Mobile running outreach", "Mobile paused outreach", "Mobile finished outreach"];

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/vigor_dev",
});
const seeded = { draft: "", running: "", paused: "", finished: "", template: "", editable: "" };

async function cleanup() {
  const camps = await pool.query<{ id: string }>(
    "select c.id from campaigns c join mailboxes m on m.id = c.mailbox_id where m.email = any($1)",
    [[MAILBOX, OTHER_BOX]],
  );
  const tpls = await pool.query<{ id: string }>(
    "select t.id from templates t join profiles p on p.id = t.owner_id where p.email = $1 and t.name = any($2)",
    [DEV_EMAIL, TEMPLATES],
  );
  const boxes = await pool.query<{ id: string }>("select id from mailboxes where email = any($1)", [[MAILBOX, OTHER_BOX]]);
  const ids = [...camps.rows, ...tpls.rows, ...boxes.rows].map((r) => r.id);
  await pool.query("delete from events where entity_id = any($1::uuid[])", [ids]);
  await pool.query("delete from campaigns where id = any($1::uuid[])", [camps.rows.map((r) => r.id)]);
  await pool.query("delete from templates where id = any($1::uuid[])", [tpls.rows.map((r) => r.id)]);
  await pool.query("delete from contacts where email = any($1)", [PEOPLE.map((p) => p[0])]);
  await pool.query("delete from suppressions where value = any($1)", [SUPPRESSED]);
  await pool.query("delete from private.mailbox_oauth_tokens t using mailboxes m where m.id = t.mailbox_id and m.email = $1", [OTHER_BOX]);
  await pool.query("delete from mailboxes where email = any($1)", [[MAILBOX, OTHER_BOX]]);
  await pool.query("delete from auth.users where lower(email) = $1", [OTHER]);
}

async function devUserId(): Promise<string> {
  const found = await pool.query<{ id: string }>("select id from auth.users where lower(email) = $1", [DEV_EMAIL]);
  const id =
    found.rows[0]?.id ??
    (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [DEV_EMAIL])).rows[0].id;
  await pool.query("update profiles set full_name = 'Maya Chen', role = 'admin' where id = $1", [id]);
  return id;
}

async function campaign(
  userId: string,
  mailboxId: string,
  name: string,
  templateId: string,
  contactIds: string[],
  status: "draft" | "running" | "paused" | "completed",
  statuses: string[] = [],
) {
  const c = await pool.query<{ id: string }>(
    `insert into campaigns (owner_id, mailbox_id, name, mode, timezone, window_start, window_end, send_days, start_at)
     values ($1, $2, $3, 'send', 'Asia/Kolkata', '00:00', '24:00', '{1,2,3,4,5,6,7}', now() - interval '2 days') returning id`,
    [userId, mailboxId, name],
  );
  const id = c.rows[0].id;
  // Step 0 is locked outside draft (0013): add it first, then go live.
  await pool.query("insert into campaign_steps (campaign_id, step_no, template_id) values ($1, 0, $2)", [id, templateId]);
  if (status === "running") {
    await pool.query("insert into campaign_steps (campaign_id, step_no, template_id, delay_days) values ($1, 1, $2, 3)", [
      id,
      templateId,
    ]);
  }
  for (const [i, contactId] of contactIds.entries()) {
    const cc = await pool.query<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [id, contactId],
    );
    const st = statuses[i];
    if (status !== "draft" && st)
      await pool.query(
        `insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at, error)
         values ($1, 0, $2, now() - make_interval(hours => $3), $4, case when $4 = 'sent' then now() - make_interval(hours => $3) end,
                 case when $4 = 'failed' then 'gmail_400:invalidArgument' end)`,
        [cc.rows[0].id, mailboxId, 30 - i * 4, st],
      );
  }
  if (status !== "draft") await pool.query("update campaigns set status = $2 where id = $1", [id, status]);
  return id;
}

async function seed() {
  const userId = await devUserId();
  const mb = await pool.query<{ id: string }>(
    "insert into mailboxes (email, owner_id, status, warmup_started_on, auth_mode) values ($1, $2, 'warming', current_date - 9, 'dwd') returning id",
    [MAILBOX, userId],
  );
  const mailboxId = mb.rows[0].id;
  // Another rep's Gmail, connected by its owner: the admin row shows Disconnect.
  const other = (await pool.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [OTHER])).rows[0];
  await pool.query("update profiles set full_name = 'Ravi Shah' where id = $1", [other.id]);
  await pool.query(
    "insert into mailboxes (email, owner_id, status, auth_mode, oauth_status, oauth_connected_at) values ($1, $2, 'active', 'oauth', 'connected', now())",
    [OTHER_BOX, other.id],
  );
  const contactIds: string[] = [];
  for (const [email, first, last, company] of PEOPLE) {
    const r = await pool.query<{ id: string }>(
      "insert into contacts (email, first_name, last_name, company, domain) values ($1, $2, $3, $4, split_part($1, '@', 2)) returning id",
      [email, first, last, company],
    );
    contactIds.push(r.rows[0].id);
  }
  const t = await pool.query<{ id: string }>(
    "insert into templates (owner_id, name, subject, body_text) values ($1, $2, $3, $4) returning id",
    [userId, TEMPLATES[0], "A launch idea for {{company|your studio}}", "Hi {{first_name|there}},\n\nA short note about launch sites.\n\nMaya"],
  );
  seeded.template = t.rows[0].id;
  // Not used by any campaign, so its editor shows Save (a locked one shows Make a copy).
  const editable = await pool.query<{ id: string }>("insert into templates (owner_id, name, subject, body_text) values ($1, $2, $3, $4) returning id", [
    userId,
    TEMPLATES[1],
    "Following up on launch sites for {{company|your studio}}",
    "Hi {{first_name|there}},\n\nJust checking this reached you.\n\nMaya",
  ]);
  seeded.editable = editable.rows[0].id;
  seeded.draft = await campaign(userId, mailboxId, CAMPAIGNS[0], seeded.template, contactIds.slice(0, 3), "draft");
  seeded.running = await campaign(userId, mailboxId, CAMPAIGNS[1], seeded.template, contactIds, "running", [
    "sent",
    "sent",
    "failed",
    "queued",
    "queued",
    "sent",
  ]);
  seeded.paused = await campaign(userId, mailboxId, CAMPAIGNS[2], seeded.template, contactIds.slice(0, 4), "paused", [
    "sent",
    "queued",
    "queued",
    "queued",
  ]);
  seeded.finished = await campaign(userId, mailboxId, CAMPAIGNS[3], seeded.template, contactIds.slice(0, 3), "completed", [
    "sent",
    "sent",
    "sent",
  ]);
  await pool.query("insert into suppressions (kind, value, reason) values ('domain', $1, 'client'), ('email', $2, 'unsubscribe')", SUPPRESSED);
}

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.context().addCookies([{ name: "theme", value: theme, url: "http://localhost:3000" }]);
}

type Check = {
  name: string;
  url: () => string;
  /** The page's one primary button (Ruling 3), or null where the page has none at this state. */
  primary: ((page: Page) => Locator) | null;
  /** Opens "Show details" etc. first, so the tables behind it are checked too. */
  open?: (page: Page) => Promise<void>;
  /** Saved as e2e/__screenshots__/{shot}-mobile-dark.png. */
  shot?: string;
};

const btn = (name: string | RegExp) => (page: Page) => page.getByRole("main").getByRole("button", { name, exact: typeof name === "string" }).first();
const link = (name: string | RegExp) => (page: Page) => page.getByRole("main").getByRole("link", { name, exact: typeof name === "string" }).first();
const showDetails = async (page: Page) => {
  for (const s of await page.locator("main summary").all()) {
    const open = await s.evaluate((el) => (el.parentElement as HTMLDetailsElement).open);
    if (!open) await s.click();
  }
};

const PAGES: Check[] = [
  {
    name: "home",
    url: () => "/",
    primary: (page) => page.locator("section[aria-labelledby=next-step-title]").getByRole("link").first(),
  },
  { name: "campaigns list", url: () => "/campaigns", primary: link("New campaign"), shot: "campaigns-list" },
  {
    name: "campaign running",
    url: () => `/campaigns/${seeded.running}`,
    primary: link("Add people"),
    open: showDetails,
    shot: "campaign-detail",
  },
  { name: "campaign paused", url: () => `/campaigns/${seeded.paused}`, primary: btn("Resume sending"), open: showDetails },
  { name: "campaign finished", url: () => `/campaigns/${seeded.finished}`, primary: link("Add people"), open: showDetails },
  { name: "wizard start", url: () => "/campaigns/new", primary: btn("Continue") },
  {
    name: "wizard email",
    url: () => `/campaigns/new?id=${seeded.draft}&step=email`,
    primary: btn("Continue"),
    shot: "wizard-email",
  },
  { name: "wizard people", url: () => `/campaigns/new?id=${seeded.draft}&step=people`, primary: btn(/^Continue with/) },
  { name: "wizard follow-ups", url: () => `/campaigns/new?id=${seeded.draft}&step=followups`, primary: btn("Continue") },
  {
    name: "wizard review",
    url: () => `/campaigns/new?id=${seeded.draft}&step=review`,
    primary: btn(/^(Start sending|Schedule|Save)/),
  },
  { name: "add people", url: () => `/campaigns/${seeded.running}/add`, primary: btn(/^Add \d+ (person|people)$/) },
  { name: "contacts", url: () => "/contacts", primary: link("Add contacts"), shot: "contacts" },
  { name: "import", url: () => "/contacts/import", primary: null },
  { name: "templates", url: () => "/templates", primary: link("Write a new email"), shot: "templates" },
  { name: "template editor", url: () => `/templates/${seeded.editable}`, primary: btn("Save") },
  { name: "template editor, locked", url: () => `/templates/${seeded.template}`, primary: btn("Make a copy") },
  // Task 7 rewords the admin pages; either name passes here until then.
  {
    name: "mailboxes",
    url: () => "/admin/mailboxes",
    // Its mobile screenshots come from admin.spec.ts (admin-mailboxes-mobile-*).
    primary: btn(/^(Add a Gmail account|Add mailbox)$/),
  },
  {
    name: "do-not-email list",
    url: () => "/admin/suppressions",
    // Its mobile screenshots come from admin.spec.ts (admin-suppressions-mobile-*).
    primary: btn(/^(Add to the list|Add suppression)$/),
  },
];

async function checkPage(page: Page, c: Check, theme: string) {
  await page.goto(c.url());
  await settle(page);
  if (c.primary) {
    const primary = c.primary(page);
    await expect(primary, `${c.name}: primary in the first viewport`).toBeInViewport();
    // Button renders data-variant (button.tsx); the page's one primary is the accent button.
    if (!PRIMARY_PENDING.has(c.name))
      await expect(primary, `${c.name}: primary is the accent button`).toHaveAttribute("data-variant", "primary");
  }
  if (c.open) await c.open(page);
  await noSideScroll(page);
  expect(await smallTouchTargets(page), `${c.name}: touch targets under 44 px`).toEqual([]);
  if (theme === "dark" && c.shot) {
    // Full-page shots pin the sticky bars in place so they do not cover content mid-page.
    await page.addStyleTag({ content: "[data-wizard-footer],[data-sticky-actions]{position:static !important}" });
    await page.screenshot({ path: path.join(OUT, `${c.shot}-mobile-dark.png`), fullPage: true, animations: "disabled" });
  }
}

// Not serial: one failing page must not hide the others. Order still holds (one worker).
test.describe.configure({ mode: "default" });
test.use({ viewport: MOBILE, timezoneId: "Asia/Kolkata" });
test.beforeAll(async () => {
  await cleanup();
});
test.afterAll(async () => {
  await cleanup();
  await pool.end();
});

// Public pages: no app shell, no data.
const PUBLIC: Check[] = [
  { name: "login", url: () => "/login", primary: btn("Sign in with Google") },
  // GET /u/<token> redirects to its confirm page.
  { name: "unsubscribe confirm", url: () => `/u/${UNSUB_TOKEN}`, primary: btn("Unsubscribe") },
  { name: "unsubscribe done", url: () => `/u/${UNSUB_TOKEN}/done`, primary: null },
];
for (const theme of THEMES)
  for (const c of PUBLIC)
    test(`${theme}: ${c.name}`, async ({ page }) => {
      await useTheme(page, theme);
      await checkPage(page, c, theme);
    });

// Empty states first, before anything is seeded for the dev user.
const EMPTY: Check[] = [
  { name: "empty home", url: () => "/", primary: null },
  { name: "empty campaigns", url: () => "/campaigns", primary: link("New campaign") },
  { name: "new campaign without a Gmail", url: () => "/campaigns/new", primary: null },
  { name: "empty contacts", url: () => "/contacts", primary: link("Add contacts") },
  { name: "empty templates", url: () => "/templates", primary: link("Write a new email") },
];
for (const theme of THEMES)
  for (const c of EMPTY)
    test(`${theme}: ${c.name}`, async ({ page }) => {
      await useTheme(page, theme);
      await checkPage(page, c, theme);
    });

test.describe("with data", () => {
  test.beforeAll(async () => {
    await cleanup();
    await seed();
  });
  for (const theme of THEMES)
    for (const c of PAGES)
      test(`${theme}: ${c.name}`, async ({ page }) => {
        await useTheme(page, theme);
        await checkPage(page, c, theme);
      });

  test("mailboxes: every row action is reachable on a phone", async ({ page }) => {
    await page.goto("/admin/mailboxes");
    const row = page.getByRole("row", { name: new RegExp(OTHER_BOX) });
    for (const name of [/Disconnect/, /sign-in type/i, /Test connection/]) {
      const b = row.getByRole("button", { name });
      await b.scrollIntoViewIfNeeded();
      await expect(b).toBeVisible();
      await expect(b).toBeInViewport();
    }
  });

  test("menu: every item is a touch target", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.waitForTimeout(400); // the sheet slides in
    expect(await smallTouchTargets(page)).toEqual([]);
  });

  test("campaigns list: progress and how it is going show on a phone", async ({ page }) => {
    await page.goto("/campaigns");
    // Each campaign is one link: name, status word, the status sentence (start time and mode fold
    // into it, simple UI Task 6) and the progress bar.
    const row = page.getByRole("link", { name: new RegExp(CAMPAIGNS[1]) });
    await expect(row.getByRole("meter")).toBeVisible();
    await expect(row).toContainText(/Sending now\. \d+ of \d+ emails sent/);
    await expect(row).toBeInViewport();
  });
});
