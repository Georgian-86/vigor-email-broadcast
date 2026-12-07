import { auditWith, audit } from "@/lib/audit";
import { assertAdmin, type AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import type { MailboxAuthMode, MailboxStatus } from "@/lib/db/types";
import {
  GmailAuthError,
  GmailConfigError,
  GmailSendError,
  MailboxNotConnected,
  NotAllowedMailbox,
  SendingDisabled,
  senderFromEnv,
  type MailboxAuth,
  type Sender,
} from "@/lib/gmail/client";
import { loadAuths } from "@/lib/gmail/oauth-store";
import { MimeError, buildMime } from "@/lib/gmail/mime";
import { MAILBOX_HARD_CAP } from "@/lib/engine/pacing";
import { UnsubscribeConfigError, makeUnsubToken, unsubscribeSecret } from "@/lib/unsubscribe/token";
import { AdminValidationError } from "./errors";

export { AdminValidationError } from "./errors";

type Env = Record<string, string | undefined>;

export interface AddMailboxInput {
  email: string;
  ownerId: string;
  status: MailboxStatus;
  /** ISO date (YYYY-MM-DD); warming mailboxes default to today. */
  warmupStartedOn?: string | null;
  maxDaily: number;
  /** 'dwd' (domain-wide delegation, default) or 'oauth' (the owner connects their own Gmail). */
  authMode?: MailboxAuthMode;
}

const STATUSES: MailboxStatus[] = ["warming", "active", "paused"];
const EMAIL = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(s: string): boolean {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Adds a mailbox the engine may send from. Admin only; audited without the address. */
export async function addMailbox(
  actor: AuthUser,
  input: AddMailboxInput,
  env: Env = process.env,
): Promise<{ id: string }> {
  assertAdmin(actor);
  const errors: Record<string, string> = {};
  const email = String(input.email ?? "").trim().toLowerCase();
  const domain = (env.ALLOWED_DOMAIN ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) errors.email = "Enter a full email address, like maya@yourdomain.com.";
  else if (!domain) errors.email = "ALLOWED_DOMAIN is not configured, so no mailbox can be added.";
  else if (!email.endsWith(`@${domain}`)) errors.email = `The mailbox must be on @${domain}.`;

  const ownerId = String(input.ownerId ?? "");
  if (!UUID.test(ownerId)) errors.ownerId = "Choose who owns this mailbox.";
  if (!STATUSES.includes(input.status)) errors.status = "Choose warming, active or paused.";

  const authMode: MailboxAuthMode = input.authMode ?? "dwd";
  if (authMode !== "dwd" && authMode !== "oauth") errors.authMode = "Choose domain-wide delegation or Connect Gmail.";

  const maxDaily = input.maxDaily;
  if (!Number.isInteger(maxDaily) || maxDaily < 1 || maxDaily > MAILBOX_HARD_CAP)
    errors.maxDaily = `Daily limit must be a whole number from 1 to ${MAILBOX_HARD_CAP}.`;

  let warmup: string | null = input.warmupStartedOn ? String(input.warmupStartedOn) : null;
  if (warmup && !(ISO_DATE.test(warmup) && validDate(warmup))) errors.warmupStartedOn = "Use a valid date.";
  if (!warmup && input.status === "warming") warmup = new Date().toISOString().slice(0, 10);

  if (Object.keys(errors).length) throw new AdminValidationError(errors);

  return withService(async (c) => {
    const owner = await c.query("select 1 from profiles where id = $1", [ownerId]);
    if (!owner.rowCount) throw new AdminValidationError({ ownerId: "That person has not signed in yet." });
    const { rows } = await c.query<{ id: string }>(
      `insert into mailboxes (email, owner_id, status, warmup_started_on, max_daily, auth_mode)
       values ($1, $2, $3, $4, $5, $6) on conflict (email) do nothing returning id`,
      [email, ownerId, input.status, warmup, maxDaily, authMode],
    );
    if (!rows[0]) throw new AdminValidationError({ email: "This mailbox is already added." });
    await auditWith(
      c,
      "mailbox.added",
      "mailbox",
      rows[0].id,
      { status: input.status, max_daily: maxDaily, auth_mode: authMode },
      actor.id,
    );
    return { id: rows[0].id };
  });
}

export interface TestMailboxDeps {
  env?: Env;
  /** Override for tests; defaults to the real Gmail sender (liveSendingEnabled) or dry-run (R7). */
  senderFor?: (email: string) => Sender;
}

export interface TestMailboxResult {
  ok: boolean;
  error?: string;
  /** True when nothing reached Gmail because sending is off in this environment. */
  dryRun?: boolean;
}

export function readable(err: unknown): string {
  if (err instanceof GmailConfigError) {
    // Name only the setting that is actually wrong; the message of a GmailConfigError is a fixed string.
    const names = ["GOOGLE_SA_KEY_B64", "GMAIL_TOKEN_ENC_KEY", "GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET"].filter(
      (n) => err.message.includes(n),
    );
    return `Gmail credentials are not configured correctly. Check ${names.length ? names.join(" / ") : "the Gmail settings"} in this environment.`;
  }
  if (err instanceof MailboxNotConnected)
    return "This mailbox is not connected. The owner must click Connect Gmail.";
  if (err instanceof GmailAuthError && err.mailboxScoped)
    return `Google no longer accepts this mailbox's connection (${err.oauthError}). The owner must reconnect Gmail.`;
  if (err instanceof GmailAuthError)
    return `Google refused to let the app act as this mailbox (${err.oauthError}). Check domain-wide delegation for the Gmail scopes and that the mailbox exists and is active.`;
  if (err instanceof NotAllowedMailbox) return "This mailbox is not on the allowed domain.";
  if (err instanceof SendingDisabled) return "Sending is turned off in this environment.";
  if (err instanceof UnsubscribeConfigError) return "UNSUBSCRIBE_SECRET is not configured in this environment.";
  if (err instanceof MimeError) return `The test message could not be built: ${err.message}.`;
  if (err instanceof GmailSendError)
    return `Gmail rejected the test message${err.status ? ` (HTTP ${err.status})` : ""}. Check the mailbox is a real, active user.`;
  return "The connection test failed. Check the server logs.";
}

/**
 * Sends "Vigor Outreach connection test" to the mailbox owner only. Real Gmail only when
 * liveSendingEnabled(env), i.e. SENDING_ENABLED === 'true' in production (R7, Minor 6);
 * otherwise the dry-run sender. Never throws provider errors: returns a readable message instead.
 */
export async function testMailbox(
  actor: AuthUser,
  id: string,
  deps: TestMailboxDeps = {},
): Promise<TestMailboxResult> {
  assertAdmin(actor);
  const env = deps.env ?? process.env;
  // oauth_connected_at the grant was loaded under: a newer reconnect must not be parked as broken.
  let connectedAt: Date | null = null;
  try {
    const loaded = UUID.test(String(id))
      ? await withService(async (c) => {
          const { rows } = await c.query<{ email: string; owner_email: string }>(
            `select m.email, p.email as owner_email from mailboxes m
               join profiles p on p.id = m.owner_id where m.id = $1`,
            [id],
          );
          return rows[0] ? { row: rows[0], auth: (await loadAuths(c, { mailboxId: id })).get(rows[0].email) } : undefined;
        })
      : undefined;
    if (!loaded) return { ok: false, error: "That mailbox no longer exists." };
    const { row } = loaded;
    const auth: MailboxAuth = loaded.auth ?? { mode: "dwd" };
    connectedAt = auth.mode === "oauth" ? (auth.connectedAt ?? null) : null;

    const need = (key: string) => {
      const v = env[key]?.trim();
      if (!v) throw new MimeError(`${key} is not set`);
      return v;
    };
    const postalAddress = need("COMPANY_POSTAL_ADDRESS");
    const base = need("APP_BASE_URL").replace(/\/+$/, "");
    const domain = (env.ALLOWED_DOMAIN ?? "").trim().toLowerCase();
    if (!domain) throw new MimeError("ALLOWED_DOMAIN is not set");

    // Same rule as the engine: only mailboxes on our own domain may be impersonated.
    const allowed = new Set(row.email.endsWith(`@${domain}`) ? [row.email] : []);
    // An unconnected OAuth mailbox is reported in every environment, not only where senderFromEnv throws.
    if (auth.mode === "oauth" && (!auth.refreshTokenEnc || auth.status !== "connected")) {
      throw new MailboxNotConnected();
    }
    const sender = deps.senderFor ? deps.senderFor(row.email) : senderFromEnv(row.email, allowed, env, auth);

    const raw = await buildMime({
      from: { name: "Vigor Outreach", email: row.email },
      to: row.owner_email,
      subject: "Vigor Outreach connection test",
      text: "This is a connection test from Vigor Outreach. If you can read this, the mailbox is connected. No action is needed.",
      unsubscribeUrl: `${base}/u/${makeUnsubToken(row.owner_email, unsubscribeSecret(env))}`,
      unsubscribeMailto: `mailto:${row.email}?subject=unsubscribe`,
      postalAddress,
      messageId: `<test-${Date.now().toString(36)}@${domain}>`,
    });
    await sender.send(raw);
    // The send already happened: a failed audit must not turn it into a reported failure.
    await audit("mailbox.tested", "mailbox", id, { ok: true, dry_run: sender.dryRun }, actor.id).catch(
      () => undefined,
    );
    return { ok: true, dryRun: sender.dryRun };
  } catch (err) {
    console.error("mailbox test failed", err instanceof Error ? err.name : "unknown");
    if (err instanceof GmailAuthError && err.mailboxScoped) {
      // The stored grant is unusable: surface it to the owner exactly like a failed engine send.
      await withService(async (c) => {
        const parked = await c.query(
          `update mailboxes set oauth_status = 'needs_reconnect', oauth_error = $2
            where id = $1 and auth_mode = 'oauth' and date_trunc('milliseconds', oauth_connected_at) is not distinct from $3`,
          [id, err.oauthError, connectedAt],
        );
        // A reconnect since the grant was loaded is newer than this failure: leave it connected.
        if (parked.rowCount) {
          await auditWith(c, "mailbox.needs_reconnect", "mailbox", id, { oauth_error: err.oauthError });
        }
      }).catch(() => undefined);
    }
    await audit("mailbox.tested", "mailbox", id, { ok: false, error: err instanceof Error ? err.name : "unknown" }, actor.id).catch(
      () => undefined,
    );
    return { ok: false, error: readable(err) };
  }
}

export interface SetStatusInput {
  status: MailboxStatus;
  /** Why (PRD R4/R14: overrides are logged with a reason). No addresses: it goes into the audit log. */
  reason: string;
}

/**
 * Pauses or resumes a mailbox. Admin only, reason required, audited with the actor. Resuming a
 * mailbox the circuit breaker paused also resets the breaker window (Phase 2 S10), so bounces
 * from before the fix cannot trip it again at once.
 */
export async function setMailboxStatus(actor: AuthUser, id: string, input: SetStatusInput): Promise<void> {
  assertAdmin(actor);
  const reason = String(input?.reason ?? "").trim();
  const errors: Record<string, string> = {};
  if (!UUID.test(String(id))) errors.id = "Mailbox not found.";
  if (!STATUSES.includes(input?.status)) errors.status = "Choose warming, active or paused.";
  if (reason.length < 5) errors.reason = "Say briefly why (at least 5 characters).";
  else if (reason.length > 300) errors.reason = "Keep the reason under 300 characters.";
  else if (reason.includes("@")) errors.reason = "Leave email addresses out of the reason; it goes into the audit log.";
  if (Object.keys(errors).length) throw new AdminValidationError(errors);

  await withService(async (c) => {
    const { rows } = await c.query<{ status: MailboxStatus; paused_reason: string | null }>(
      "select status, paused_reason from mailboxes where id = $1 for update",
      [id],
    );
    const cur = rows[0];
    if (!cur) throw new AdminValidationError({ id: "Mailbox not found." });
    if (cur.status === input.status) return;
    const resetBreaker = cur.status === "paused" && (cur.paused_reason ?? "").startsWith("breaker:");
    await c.query(
      `update mailboxes set status = $2,
              paused_reason = case when $2 = 'paused' then 'manual' else null end,
              breaker_reset_at = case when $3 then now() else breaker_reset_at end,
              warmup_started_on = case when $2 = 'warming' and warmup_started_on is null then current_date else warmup_started_on end
        where id = $1`,
      [id, input.status, resetBreaker],
    );
    await auditWith(
      c,
      "mailbox.status_changed",
      "mailbox",
      id,
      { from: cur.status, to: input.status, reason, ...(resetBreaker ? { breaker_reset: true } : {}) },
      actor.id,
    );
  });
}
