import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type { CampaignStatus, UserRole } from "@/lib/db/types";

const DEFAULT_TEST_URL = "postgresql://postgres:postgres@localhost:5432/vigor_test";
const root = path.resolve(__dirname, "../..");

let pool: Pool | undefined;

export const DEFAULT_TEST_DOMAIN = "vigor.test";

/** Sets the one-row app_settings.allowed_domain that handle_new_user checks sign-ups against. */
export async function setAllowedDomain(domain: string): Promise<void> {
  await testPool().query(
    `insert into app_settings (allowed_domain) values ($1)
     on conflict (id) do update set allowed_domain = excluded.allowed_domain`,
    [domain],
  );
}

function testPool(): Pool {
  if (!pool) throw new Error("call resetDb() before using db helpers");
  return pool;
}

/** Throws unless the URL's database name ends in `_test` (resetDb is destructive). */
export function assertTestDatabaseUrl(url: string): void {
  let dbName: string;
  try {
    dbName = decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
  } catch {
    throw new Error("TEST_DATABASE_URL is not a valid URL");
  }
  if (!dbName.endsWith("_test")) {
    throw new Error(`refusing to reset database "${dbName}": name must end in _test`);
  }
}

/** Drops and recreates schemas public + auth + private, then applies the shim and all migrations. */
export async function resetDb(): Promise<Pool> {
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_URL;
  assertTestDatabaseUrl(url);
  // Point the app's pool (src/lib/db/server.ts) at the test database too.
  process.env.DATABASE_URL = url;
  await pool?.end();
  pool = new Pool({ connectionString: url });
  await pool.query("drop schema if exists public cascade");
  await pool.query("drop schema if exists auth cascade");
  await pool.query("drop schema if exists private cascade");
  await pool.query("create schema public");
  await pool.query(readFileSync(path.join(root, "supabase/tests/shim.sql"), "utf8"));
  const dir = path.join(root, "supabase/migrations");
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".sql")).sort()) {
    await pool.query(readFileSync(path.join(dir, f), "utf8"));
  }
  // 0007: handle_new_user refuses sign-ups unless app_settings names the allowed domain.
  await setAllowedDomain(DEFAULT_TEST_DOMAIN);
  return pool;
}

export async function closeDb(): Promise<void> {
  await pool?.end();
  pool = undefined;
}

let seq = 0;
const uniq = () => `${Date.now().toString(36)}${(seq++).toString(36)}`;

/**
 * Inserts into auth.users (trigger creates the rep profile); promotes to admin if asked.
 * Fixtures use several domains, so the allowed domain is pointed at this email's domain first.
 */
export async function createUser(email: string, role: UserRole = "rep"): Promise<string> {
  await setAllowedDomain(email.trim().toLowerCase().split("@")[1]);
  const { rows } = await testPool().query<{ id: string }>(
    "insert into auth.users (email) values ($1) returning id",
    [email],
  );
  const id = rows[0].id;
  if (role !== "rep") await testPool().query("update profiles set role = $2 where id = $1", [id, role]);
  return id;
}

export async function createMailbox(
  ownerId: string,
  opts: { email?: string; status?: "warming" | "active" | "paused"; maxDaily?: number; authMode?: "dwd" | "oauth" } = {},
): Promise<string> {
  // Explicit auth_mode: the DB default is 'oauth' since 0010, but most engine tests use delegation.
  const { rows } = await testPool().query<{ id: string }>(
    "insert into mailboxes (email, owner_id, status, max_daily, auth_mode) values ($1, $2, $3, $4, $5) returning id",
    [opts.email ?? `mb-${uniq()}@example.com`, ownerId, opts.status ?? "active", opts.maxDaily ?? 100, opts.authMode ?? "dwd"],
  );
  return rows[0].id;
}

export interface CampaignWithMessage {
  campaignId: string;
  contactId: string;
  campaignContactId: string;
  messageId: string;
}

/** One campaign with a single contact and one queued step-0 message. */
export async function createCampaignWithMessage(opts: {
  ownerId: string;
  mailboxId: string;
  campaignStatus?: CampaignStatus;
  /** SQL interval relative to now(), e.g. '-1 minute' (default, i.e. already due). */
  dueIn?: string;
}): Promise<CampaignWithMessage> {
  const q = testPool();
  const campaign = await q.query<{ id: string }>(
    "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', $4) returning id",
    [opts.ownerId, opts.mailboxId, `camp-${uniq()}`, opts.campaignStatus ?? "running"],
  );
  const contact = await q.query<{ id: string }>(
    "insert into contacts (email) values ($1) returning id",
    [`c-${uniq()}@example.org`],
  );
  const cc = await q.query<{ id: string }>(
    "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
    [campaign.rows[0].id, contact.rows[0].id],
  );
  const msg = await q.query<{ id: string }>(
    "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at) values ($1, 0, $2, now() + $3::interval) returning id",
    [cc.rows[0].id, opts.mailboxId, opts.dueIn ?? "-1 minute"],
  );
  return {
    campaignId: campaign.rows[0].id,
    contactId: contact.rows[0].id,
    campaignContactId: cc.rows[0].id,
    messageId: msg.rows[0].id,
  };
}
