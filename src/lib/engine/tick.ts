import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { withService } from "@/lib/db/server";
import {
  canSend,
  dailyCap,
  domainCapFromEnv,
  isWithinWindow,
  nextGapSeconds,
  nextWindowStart,
  gapBounds,
  type MailboxPacingInput,
  type WindowConfig,
} from "@/lib/engine/pacing";
import { COOLDOWN_DAYS } from "@/lib/import/preview";
import {
  GmailAuthError,
  GmailConfigError,
  GmailSendError,
  MailboxNotConnected,
  NotAllowedMailbox,
  SendingDisabled,
  liveSendingEnabled,
  type MailboxAuth,
  type Sender,
} from "@/lib/gmail/client";
import { buildMime, MimeError } from "@/lib/gmail/mime";
import { AttachmentStoreError, DOWNLOAD_TIMEOUT_MS, type AttachmentStore } from "@/lib/attachments/store";
import { isAttachmentMime } from "@/lib/attachments/limits";
import { contentMatches } from "@/lib/attachments/sniff";
import { COMPOSE_SCOPE, READ_SCOPE } from "@/lib/gmail/oauth";
import { suppressionCandidates } from "@/lib/suppression/match";
import { renderTemplate } from "@/lib/template/render";
import { templateVars } from "@/lib/template/vars";
import { htmlPolicyViolations } from "@/lib/template/html-policy";
import { validateTemplate } from "@/lib/template/validate";
import { makeUnsubToken, unsubscribeSecret } from "@/lib/unsubscribe/token";

/**
 * The minute tick (architecture §4, Task 10 design R21).
 *
 * At-most-once: a message is committed as `sending` (with the gap reserved) before Gmail is
 * called, the Gmail call runs with no open transaction, and nothing that may have reached Gmail
 * is ever retried. Logs and events carry ids only, never addresses, subjects or bodies.
 */

type Env = Record<string, string | undefined>;

export type SkipReason =
  | "paused"
  | "locked"
  | "not_allowed"
  | "cap"
  | "domain_cap"
  | "gap"
  | "empty"
  | "deadline"
  | "not_connected"
  | "read_scope_missing"
  | "sync_stale";

export type AbortReason = "config" | "auth" | "gmail_unavailable";

export interface TickResult {
  processed: number;
  sent: number;
  drafted: number;
  deferred: number;
  cancelled: number;
  failed: number;
  unknown: number;
  requeued: number;
  staleMarkedUnknown: number;
  /** Mailboxes whose turn threw unexpectedly (recorded as mailbox.engine_error; the tick went on). */
  errored: number;
  skipped: Record<SkipReason, number>;
  aborted?: AbortReason;
  /** OAuth error code (code only, never a token) behind `aborted: 'auth'`, so unknown codes can be reclassified. */
  authError?: string;
}

export interface TickDeps {
  senderFor: (mailboxEmail: string) => Sender;
  /**
   * The connection state the caller loaded for `senderFor` (the route's loadAuths). When given, a
   * mailbox whose auth_mode has since changed is skipped (the sender would be the wrong kind), and
   * its oauth_connected_at guards a late needs_reconnect write against a newer connect.
   */
  authFor?: (mailboxEmail: string) => MailboxAuth | undefined;
  now: () => Date;
  rng: () => number;
  env?: Env;
  /** Stop starting new mailboxes after this many ms of wall time (default 40 s). */
  deadlineMs?: number;
  /** Where attachment bytes live (private Storage in production). Absent: attachment sends cannot go. */
  attachments?: AttachmentStore;
  /** Do not start an attachment send after this many ms of tick time (default 20 s; plan A5). */
  attachmentStartMs?: number;
}

const STALE_SENDING_MINUTES = 10;
const DEFAULT_DEADLINE_MS = 40_000;
const RETRY_DELAY_MS = 5 * 60_000;
const MAX_ATTEMPTS = 3;
const ATTACHMENT_START_MS = 20_000;
const RATE_LIMIT_REASONS = new Set(["rateLimitExceeded", "userRateLimitExceeded", "dailyLimitExceeded"]);
const DOMAIN_CAP_LOCK = "domain_cap";
/** S2: in live mode a mailbox whose sync is older than this may not send (the breaker would be blind). */
const SYNC_FRESH_MS = 60 * 60_000;

interface Config {
  allowedDomain: string;
  appBaseUrl: string;
  postalAddress: string;
  unsubSecret: string;
  domainCap: number;
  /** SENDING_ENABLED !== 'true': the dry-run sender is in use (outside production it always is). */
  dryRun: boolean;
  production: boolean;
  /** Real Gmail: SENDING_ENABLED and production (liveSendingEnabled). */
  live: boolean;
}

/** Validated once per tick; throws (naming the variable) before anything is claimed. */
function loadConfig(env: Env): Config {
  const need = (key: string): string => {
    const v = env[key]?.trim();
    if (!v) throw new Error(`${key} is not set`);
    return v;
  };
  const allowedDomain = need("ALLOWED_DOMAIN").toLowerCase();
  const appBaseUrl = need("APP_BASE_URL").replace(/\/+$/, "");
  let url: URL;
  try {
    url = new URL(appBaseUrl);
  } catch {
    throw new Error("APP_BASE_URL is not a valid URL");
  }
  if (url.protocol !== "https:") throw new Error("APP_BASE_URL must be https");
  const postalAddress = need("COMPANY_POSTAL_ADDRESS");
  const unsubSecret = unsubscribeSecret(env); // throws UnsubscribeConfigError naming UNSUBSCRIBE_SECRET
  makeUnsubToken("check@example.com", unsubSecret);
  return {
    allowedDomain,
    appBaseUrl,
    postalAddress,
    unsubSecret,
    domainCap: domainCapFromEnv(env),
    dryRun: env.SENDING_ENABLED !== "true",
    production: env.VERCEL_ENV === "production",
    live: liveSendingEnabled(env),
  };
}

function emptyResult(): TickResult {
  return {
    processed: 0,
    sent: 0,
    drafted: 0,
    deferred: 0,
    cancelled: 0,
    failed: 0,
    unknown: 0,
    requeued: 0,
    staleMarkedUnknown: 0,
    errored: 0,
    skipped: {
      paused: 0,
      locked: 0,
      not_allowed: 0,
      cap: 0,
      domain_cap: 0,
      gap: 0,
      empty: 0,
      deadline: 0,
      not_connected: 0,
      read_scope_missing: 0,
      sync_stale: 0,
    },
  };
}

interface MailboxRow extends MailboxPacingInput {
  id: string;
  email: string;
  owner_full_name: string | null;
  min_gap_s: number;
  max_gap_s: number;
  next_send_at: Date | null;
  auth_mode: "dwd" | "oauth";
  oauth_status: string | null;
  oauth_connected_at: Date | null;
  has_token: boolean;
  /** Scopes granted at the stored OAuth connect (null without a token row). */
  oauth_scopes: string[] | null;
  last_synced_at: Date | null;
}

interface ClaimedRow {
  id: string | null;
  campaign_contact_id: string;
  step_no: number;
  attempt: number;
}

interface MessageContext extends WindowConfig {
  campaign_id: string;
  campaign_owner_id: string;
  campaign_status: string;
  mode: "draft" | "send";
  cc_status: string;
  cc_vars: Record<string, unknown> | null;
  contact_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  domain: string | null;
  custom: Record<string, unknown> | null;
  contact_status: string;
  subject_tpl: string | null;
  body_text_tpl: string | null;
  body_html_tpl: string | null;
}

type MimeInput = Parameters<typeof buildMime>[0];

interface AttachmentRef {
  storage_path: string;
  filename: string;
  mime: string;
  size_bytes: number;
}

/** Everything the post-commit phase needs; ids only, plus the ready-to-send MIME. */
interface SendJob {
  messageId: string;
  mailboxId: string;
  campaignId: string;
  campaignContactId: string;
  contactId: string;
  campaignOwnerId: string;
  mode: "draft" | "send";
  attempt: number;
  /** MIME without attachments (validated in T1); rebuilt with the files after download. */
  raw: string;
  mimeInput: MimeInput;
  attachments: AttachmentRef[];
  sender: Sender;
  /** oauth_connected_at the sender's grant was loaded under; a newer connect must not be overwritten. */
  oauthConnectedAt: Date | null;
  authMode: "dwd" | "oauth";
}

type Phase1 =
  | { kind: "done" }
  | { kind: "skip"; reason: SkipReason }
  | { kind: "abort"; reason: AbortReason }
  | { kind: "send"; job: SendJob };

export async function runTick(deps: TickDeps): Promise<TickResult> {
  const env = deps.env ?? process.env;
  const cfg = loadConfig(env);
  const result = emptyResult();
  // R24: a dry run in production would mark real prospects as "sent" while nothing goes out.
  if (cfg.dryRun && cfg.production) {
    console.error("engine.config_error", { reason: "dry_run_in_production" });
    result.aborted = "config";
    return result;
  }
  const started = Date.now();
  const deadlineMs = deps.deadlineMs ?? DEFAULT_DEADLINE_MS;

  // T0: crash recovery. Stale `sending` rows become `unknown` and are never retried.
  result.staleMarkedUnknown = await withService(async (c) => {
    const { rows } = await c.query<{ n: number }>("select mark_stale_sending_unknown($1) as n", [
      STALE_SENDING_MINUTES,
    ]);
    return rows[0].n;
  });

  const mailboxes = await withService(async (c) =>
    (
      await c.query<{ id: string; status: string }>(
        "select id, status from mailboxes order by next_send_at asc nulls first, id",
      )
    ).rows,
  );

  for (const mb of mailboxes) {
    if (mb.status === "paused") {
      result.skipped.paused++;
      continue;
    }
    if (Date.now() - started >= deadlineMs) {
      result.skipped.deadline++;
      continue;
    }
    // Minor 2: one mailbox's unexpected error must not stall the others. A throw in T1 rolls its
    // transaction back (the claim included, before any Gmail call); a throw after the Gmail call
    // leaves the row `sending`, which the sweeper turns into `unknown`. Neither is retried here.
    let stage: "prepare" | "deliver" = "prepare";
    try {
      const phase1 = await withService((c) => prepare(c, mb.id, deps, cfg, result, started));
      if (phase1.kind === "skip") {
        result.skipped[phase1.reason]++;
        continue;
      }
      if (phase1.kind === "abort") {
        result.aborted = phase1.reason;
        break;
      }
      if (phase1.kind === "done") continue;

      stage = "deliver";
      const aborted = await deliver(phase1.job, deps, cfg, result);
      if (aborted) {
        result.aborted = aborted;
        break;
      }
    } catch (err) {
      result.errored++;
      await recordMailboxError(mb.id, stage, err);
    }
  }
  return result;
}

/** Fresh transaction; error name only (messages can embed addresses or row values). */
async function recordMailboxError(mailboxId: string, stage: "prepare" | "deliver", err: unknown): Promise<void> {
  const error = err instanceof Error ? err.name : "error";
  console.error("engine.mailbox_error", { mailbox_id: mailboxId, stage, error });
  try {
    await withService((c) => auditWith(c, "mailbox.engine_error", "mailbox", mailboxId, { stage, error }));
  } catch (auditErr) {
    console.error("engine.mailbox_error_audit_failed", {
      mailbox_id: mailboxId,
      error: auditErr instanceof Error ? auditErr.name : "error",
    });
  }
}

/**
 * T1, one transaction per mailbox: lock, check caps, claim, check, render, build MIME and
 * reserve the gap. Commits `sending` before any Gmail call.
 */
async function prepare(
  c: PoolClient,
  mailboxId: string,
  deps: TickDeps,
  cfg: Config,
  result: TickResult,
  tickStarted: number,
): Promise<Phase1> {
  // Row lock serialises overlapping ticks on this mailbox; a locked row means another tick has it.
  const { rows: mbRows } = await c.query<MailboxRow>(
    `select m.id, m.email, m.status, m.max_daily, m.warmup_started_on::text as warmup_started_on,
            m.min_gap_s, m.max_gap_s, m.next_send_at, p.full_name as owner_full_name,
            m.auth_mode, m.oauth_status, m.oauth_connected_at, m.last_synced_at,
            exists (select 1 from private.mailbox_oauth_tokens t where t.mailbox_id = m.id) as has_token,
            (select t.scopes from private.mailbox_oauth_tokens t where t.mailbox_id = m.id) as oauth_scopes
       from mailboxes m join profiles p on p.id = m.owner_id
      where m.id = $1
        for update of m skip locked`,
    [mailboxId],
  );
  const mb = mbRows[0];
  if (!mb) return { kind: "skip", reason: "locked" };
  if (mb.status === "paused") return { kind: "skip", reason: "paused" };

  // Checked in every environment (senderFromEnv only throws this in production), before the
  // domain-cap lock and any sender work. The message stays queued, nothing is claimed.
  if (mb.auth_mode === "oauth" && (!mb.has_token || mb.oauth_status !== "connected")) {
    return { kind: "skip", reason: "not_connected" };
  }
  // The caller loaded this mailbox's sender under another auth mode (changed since): wrong kind of
  // sender, so wait for the next tick rather than send through it.
  const loaded = deps.authFor?.(mb.email);
  if (deps.authFor && (loaded?.mode ?? "dwd") !== mb.auth_mode) return { kind: "skip", reason: "not_connected" };
  const oauthConnectedAt = loaded?.mode === "oauth" ? (loaded.connectedAt ?? null) : mb.oauth_connected_at;

  // Live only (sync runs only in production): no sending without reply/bounce detection (S1, S2).
  if (cfg.live) {
    if (mb.auth_mode === "oauth" && !mb.oauth_scopes?.includes(READ_SCOPE)) {
      await parkForReconnect(c, mb.id, "read_scope_missing", oauthConnectedAt);
      return { kind: "skip", reason: "read_scope_missing" };
    }
    if (!mb.last_synced_at || deps.now().getTime() - mb.last_synced_at.getTime() > SYNC_FRESH_MS) {
      return { kind: "skip", reason: "sync_stale" };
    }
  }

  // Transaction-scoped, so it is safe behind the pooler. Serialises the domain-cap check.
  await c.query("select pg_advisory_xact_lock(hashtext($1))", [DOMAIN_CAP_LOCK]);

  let sender: Sender;
  try {
    sender = deps.senderFor(mb.email);
  } catch (err) {
    if (err instanceof NotAllowedMailbox) {
      await auditWith(c, "mailbox.not_allowed", "mailbox", mb.id);
      return { kind: "skip", reason: "not_allowed" };
    }
    if (err instanceof MailboxNotConnected) return { kind: "skip", reason: "not_connected" };
    if (err instanceof SendingDisabled) return { kind: "abort", reason: "config" };
    throw err;
  }

  const now = deps.now();
  const counts = await c.query<{ mine: number; domain: number }>(
    "select sent_today($1, 'UTC') as mine, domain_sent_today('UTC') as domain",
    [mb.id],
  );
  const gate = canSend({
    sentToday: counts.rows[0].mine,
    cap: dailyCap(mb, now),
    domainSentToday: counts.rows[0].domain,
    domainCap: cfg.domainCap,
    now,
    nextSendAt: mb.next_send_at,
  });
  if (!gate.ok) return { kind: "skip", reason: gate.reason };

  const claimed = (await c.query<ClaimedRow>("select * from claim_next_message($1)", [mb.id])).rows[0];
  if (!claimed?.id) return { kind: "skip", reason: "empty" };
  const messageId = claimed.id;
  result.processed++;

  const ctx = (
    await c.query<MessageContext>(
      `select ca.id as campaign_id, ca.owner_id as campaign_owner_id, ca.status as campaign_status,
              ca.mode, ca.timezone, ca.window_start::text as window_start,
              ca.window_end::text as window_end, ca.send_days,
              cc.status as cc_status, cc.vars as cc_vars,
              co.id as contact_id, co.email, co.first_name, co.last_name, co.company, co.domain,
              co.custom, co.status as contact_status,
              t.subject as subject_tpl, t.body_text as body_text_tpl, t.body_html as body_html_tpl
         from campaign_contacts cc
         join campaigns ca on ca.id = cc.campaign_id
         join contacts co on co.id = cc.contact_id
         left join campaign_steps st on st.campaign_id = ca.id and st.step_no = $2
         left join templates t on t.id = st.template_id
        where cc.id = $1`,
      [claimed.campaign_contact_id, claimed.step_no],
    )
  ).rows[0];

  const fail = async (error: string) => {
    await c.query("update messages set status = 'failed', error = $2 where id = $1", [messageId, error]);
    await auditWith(c, "message.failed", "message", messageId, { error });
    result.failed++;
    return { kind: "done" } as const;
  };
  const cancel = async (error: string) => {
    await c.query("update messages set status = 'cancelled', error = $2 where id = $1", [messageId, error]);
    await auditWith(c, "message.cancelled", "message", messageId, { error });
    result.cancelled++;
    return { kind: "done" } as const;
  };
  const release = async (dueAt: Date | null) => {
    await c.query(
      "update messages set status = 'queued', claimed_at = null, due_at = coalesce($2, due_at) where id = $1",
      [messageId, dueAt],
    );
  };
  const defer = async (reason: string, dueAt: Date | null) => {
    await release(dueAt);
    await auditWith(c, "message.deferred", "message", messageId, { reason, ...(dueAt ? { due_at: dueAt } : {}) });
    result.deferred++;
    return { kind: "done" } as const;
  };

  if (!ctx) return fail("context_missing");
  // Phase 1 sends first touches only (design C2): follow-ups need Phase 2 reply detection.
  if (claimed.step_no > 0) return fail("step_unsupported_phase1");

  if (ctx.campaign_status === "cancelled" || ctx.campaign_status === "completed") {
    return cancel(`campaign_status:${ctx.campaign_status}`);
  }
  if (ctx.campaign_status !== "scheduled" && ctx.campaign_status !== "running") {
    return defer("campaign_paused", null);
  }
  // Drafts need gmail.compose. A connection made before it was requested cannot draft: park the
  // mailbox for reconnect and release the message (nothing reached Gmail); send mode is unaffected.
  if (mb.auth_mode === "oauth" && ctx.mode === "draft" && !mb.oauth_scopes?.includes(COMPOSE_SCOPE)) {
    await release(null);
    result.requeued++;
    await parkForReconnect(c, mb.id, "insufficient_scope", oauthConnectedAt);
    return { kind: "done" } as const;
  }

  // Send-time suppression re-check (R14: the address and every parent domain).
  const cand = suppressionCandidates(ctx.email);
  const sup = await c.query<{ kind: string }>(
    `select kind from suppressions
      where (kind = 'email' and value = $1) or (kind = 'domain' and value = any($2::text[]))
      order by kind desc limit 1`,
    [cand.email, cand.domains],
  );
  if (sup.rows[0]) return cancel(`suppressed:${sup.rows[0].kind}`);
  if (ctx.contact_status === "unsubscribed" || ctx.contact_status === "bounced" || ctx.contact_status === "replied") {
    return cancel(`contact_status:${ctx.contact_status}`);
  }
  if (ctx.cc_status !== "active") return cancel(`campaign_contact_status:${ctx.cc_status}`);

  // R22: team-wide cooldown backstop. The import preview holds these back too, but a contact can
  // be emailed by another campaign between import and send. Serialised by the domain-cap lock.
  const cutoff = new Date(now.getTime() - COOLDOWN_DAYS * 86_400_000);
  const cool = await c.query<{ hit: boolean }>(
    `select exists (select 1 from contacts where id = $1 and last_contacted_at > $3)
         or exists (
              select 1 from messages m
                join campaign_contacts cc on cc.id = m.campaign_contact_id
               where cc.contact_id = $1 and cc.id <> $2
                 and m.status in ('sending', 'sent', 'drafted', 'unknown')
                 and (m.sent_at > $3 or m.claimed_at > $3)
            ) as hit`,
    [ctx.contact_id, claimed.campaign_contact_id, cutoff],
  );
  if (cool.rows[0].hit) return cancel("cooldown");

  let inWindow: boolean;
  let windowStart: Date;
  try {
    inWindow = isWithinWindow(now, ctx);
    windowStart = inWindow ? now : nextWindowStart(now, ctx);
  } catch {
    return fail("campaign_window_invalid");
  }
  if (!inWindow) return defer("window", windowStart);

  const fromName = mb.owner_full_name?.trim();
  if (!fromName) {
    await release(null);
    await auditWith(c, "mailbox.config_error", "mailbox", mb.id, { reason: "owner_full_name_missing" });
    result.deferred++;
    return { kind: "done" };
  }

  if (ctx.subject_tpl === null || ctx.body_text_tpl === null) return fail("step_template_missing");
  // R27/R28 defence in depth: the stored template is re-checked here, before any Gmail call, in
  // case it was changed outside the app after the campaign was scheduled.
  const stored = validateTemplate({
    name: "template",
    subject: ctx.subject_tpl,
    body_text: ctx.body_text_tpl,
    body_html: ctx.body_html_tpl,
  });
  if (!stored.ok) return fail("template_policy");
  const vars = templateVars(ctx);
  const opts = { seed: messageId };
  const subject = renderTemplate(ctx.subject_tpl, vars, opts);
  const text = renderTemplate(ctx.body_text_tpl, vars, opts);
  // I1: contact values must never inject markup (e.g. a remote <img> = tracking pixel) into html.
  const html =
    ctx.body_html_tpl === null ? null : renderTemplate(ctx.body_html_tpl, vars, { ...opts, escape: "html" });
  const parts = [subject, text, ...(html ? [html] : [])];
  const missing = [...new Set(parts.flatMap((p) => p.missing))].sort();
  if (missing.length) return fail(`render_missing:${missing.join(",")}`);
  if (parts.some((p) => p.invalid.length)) return fail("render_invalid");
  // Spintax can assemble markup the stored source does not show ("<{img|img}"): check the output.
  if (html && htmlPolicyViolations(html.output).length) return fail("template_policy");

  // Plan A5: files are fetched after T1, before Gmail. Late in the tick there may be no time left
  // for that, so the message waits for the next tick instead (nothing claimed for good).
  const attachments = (
    await c.query<AttachmentRef>(
      "select storage_path, filename, mime, size_bytes::float8 as size_bytes from attachments where campaign_id = $1 order by created_at, id",
      [ctx.campaign_id],
    )
  ).rows;
  if (attachments.length && Date.now() - tickStarted >= (deps.attachmentStartMs ?? ATTACHMENT_START_MS)) {
    return defer("attachment_deadline", null);
  }

  const rfc822 = `<${messageId}@${cfg.allowedDomain}>`;
  const renderedSubject = subject.output.trim();
  const mimeInput: MimeInput = {
    from: { name: fromName, email: mb.email },
    to: ctx.email,
    subject: renderedSubject,
    text: text.output,
    ...(html ? { html: html.output } : {}),
    unsubscribeUrl: `${cfg.appBaseUrl}/u/${makeUnsubToken(ctx.email, cfg.unsubSecret)}`,
    unsubscribeMailto: `mailto:${mb.email}?subject=unsubscribe`,
    postalAddress: cfg.postalAddress,
    messageId: rfc822,
  };
  let raw: string;
  try {
    raw = await buildMime(mimeInput);
  } catch (err) {
    if (err instanceof MimeError) return fail(`mime_invalid:${err.message}`);
    throw err;
  }

  // Reserve the gap and commit `sending` before Gmail is called.
  const { lo, hi } = gapBounds(mb.min_gap_s, mb.max_gap_s);
  const gapS = nextGapSeconds(lo, hi, deps.rng);
  await c.query("update mailboxes set next_send_at = $2 where id = $1", [
    mb.id,
    new Date(now.getTime() + gapS * 1000),
  ]);
  await c.query("update messages set rfc822_message_id = $2, subject = $3, claimed_at = $4 where id = $1", [
    messageId,
    rfc822,
    renderedSubject,
    now,
  ]);

  return {
    kind: "send",
    job: {
      messageId,
      mailboxId: mb.id,
      campaignId: ctx.campaign_id,
      campaignContactId: claimed.campaign_contact_id,
      contactId: ctx.contact_id,
      campaignOwnerId: ctx.campaign_owner_id,
      mode: ctx.mode,
      attempt: claimed.attempt,
      raw,
      mimeInput,
      attachments,
      sender,
      oauthConnectedAt,
      authMode: mb.auth_mode,
    },
  };
}

/**
 * Marks an OAuth mailbox needs_reconnect (OAuth error code only). Guarded on the connect time the
 * grant was loaded under: a reconnect since then is newer than this failure, so it stays connected.
 */
async function parkForReconnect(
  c: PoolClient,
  mailboxId: string,
  oauthError: string,
  connectedAt: Date | null,
): Promise<void> {
  const parked = await c.query(
    `update mailboxes set oauth_status = 'needs_reconnect', oauth_error = $2
      where id = $1 and auth_mode = 'oauth' and date_trunc('milliseconds', oauth_connected_at) is not distinct from $3`,
    [mailboxId, oauthError, connectedAt],
  );
  if (parked.rowCount) {
    await auditWith(c, "mailbox.needs_reconnect", "mailbox", mailboxId, { oauth_error: oauthError });
  }
}

type Outcome =
  | { kind: "ok"; id: string; threadId: string; draftId?: string }
  | { kind: "rate_limited" }
  | { kind: "ambiguous"; code: string }
  | { kind: "rejected"; status: number; reason: string; abort: boolean }
  | { kind: "config" }
  | { kind: "auth"; oauthError: string; mailboxScoped: boolean };

/** R16 classification. Anything we cannot prove was rejected before acceptance is ambiguous. */
export function classifySendError(err: unknown): Exclude<Outcome, { kind: "ok" }> {
  if (err instanceof GmailConfigError) return { kind: "config" };
  // Token exchange failed (broken delegation, suspended user): the send request was never made.
  if (err instanceof GmailAuthError) return { kind: "auth", oauthError: err.oauthError, mailboxScoped: err.mailboxScoped };
  if (!(err instanceof GmailSendError)) return { kind: "ambiguous", code: "unexpected_error" };
  const { status, reason } = err;
  if (status === 429 || (status === 403 && reason !== undefined && RATE_LIMIT_REASONS.has(reason))) {
    return { kind: "rate_limited" };
  }
  if (status === undefined || status >= 500 || status < 400) {
    return { kind: "ambiguous", code: status === undefined ? "no_status" : String(status) };
  }
  return { kind: "rejected", status, reason: reason ?? "unknown", abort: status === 401 || status === 403 };
}

/** Gmail call (no open transaction), then T2 records the outcome. Returns an abort reason, if any. */
async function deliver(
  job: SendJob,
  deps: TickDeps,
  cfg: Config,
  result: TickResult,
): Promise<AbortReason | undefined> {
  let raw = job.raw;
  if (job.attachments.length) {
    try {
      raw = await withAttachments(job, deps.attachments);
    } catch (err) {
      // Nothing reached Gmail: release for a later attempt (codes only, never names or paths).
      const code = err instanceof AttachmentStoreError ? err.code : err instanceof MimeError ? "mime_invalid" : "error";
      await withService((c) => releaseAttachmentFailure(c, job, deps.now(), code, result));
      return undefined;
    }
  }
  const sendOpts = job.attachments.length ? { media: true } : undefined;

  let outcome: Outcome;
  try {
    if (job.mode === "draft") {
      const d = await job.sender.createDraft(raw, undefined, sendOpts);
      outcome = { kind: "ok", id: d.messageId, threadId: d.threadId, draftId: d.id };
    } else {
      const s = await job.sender.send(raw, undefined, sendOpts);
      outcome = { kind: "ok", id: s.id, threadId: s.threadId };
    }
  } catch (err) {
    outcome = classifySendError(err);
  }

  const now = deps.now();
  try {
    return await withService((c) => record(c, job, outcome, now, cfg, result));
  } catch (err) {
    // The row stays `sending` -> `unknown` after 10 min and still counts toward caps. Ids only.
    console.error("engine.record_failed", {
      message_id: job.messageId,
      outcome: outcome.kind,
      ...(outcome.kind === "ok" ? { gmail_message_id: outcome.id, gmail_thread_id: outcome.threadId } : {}),
      error: err instanceof Error ? err.name : "error",
    });
    throw err;
  }
}

/** Downloads every file within one shared timeout and rebuilds the MIME with them. */
async function withAttachments(job: SendJob, store: AttachmentStore | undefined): Promise<string> {
  if (!store) throw new AttachmentStoreError("not_configured");
  const until = Date.now() + DOWNLOAD_TIMEOUT_MS;
  const files: NonNullable<MimeInput["attachments"]> = [];
  for (const a of job.attachments) {
    const left = until - Date.now();
    if (left <= 0) throw new AttachmentStoreError("timeout");
    const content = await store.download(a.storage_path, left);
    // Only the bytes confirmAttachment checked may go out (plan A4): same size, same type.
    if (content.length !== a.size_bytes) throw new AttachmentStoreError("size_mismatch");
    if (!isAttachmentMime(a.mime) || !(await contentMatches(content, a.mime))) {
      throw new AttachmentStoreError("content_mismatch");
    }
    files.push({ filename: a.filename, contentType: a.mime, content });
  }
  return buildMime({ ...job.mimeInput, attachments: files });
}

/**
 * Plan A5: an attachment could not be fetched before the Gmail call, so nothing was sent. Retried
 * in 5 minutes with attempt+1; the third failure is final (`attachment_unavailable`).
 */
async function releaseAttachmentFailure(
  c: PoolClient,
  job: SendJob,
  now: Date,
  code: string,
  result: TickResult,
): Promise<void> {
  const id = job.messageId;
  const attempt = job.attempt + 1;
  if (attempt >= MAX_ATTEMPTS) {
    await c.query(
      "update messages set status = 'failed', attempt = $2, error = 'attachment_unavailable' where id = $1 and status = 'sending'",
      [id, attempt],
    );
    await auditWith(c, "message.failed", "message", id, { error: "attachment_unavailable", code, attempt });
    result.failed++;
    return;
  }
  const retryAt = new Date(now.getTime() + RETRY_DELAY_MS);
  await c.query(
    `update messages set status = 'queued', claimed_at = null, attempt = $2, due_at = $3
      where id = $1 and status = 'sending'`,
    [id, attempt, retryAt],
  );
  await auditWith(c, "message.retry", "message", id, { reason: "attachment_unavailable", code, attempt, due_at: retryAt });
  result.requeued++;
}

/** T2. Status updates are guarded by `status in ('sending','unknown')` so a late result still wins over the sweeper. */
async function record(
  c: PoolClient,
  job: SendJob,
  outcome: Outcome,
  now: Date,
  cfg: Config,
  result: TickResult,
): Promise<AbortReason | undefined> {
  const id = job.messageId;
  const guard = "status in ('sending', 'unknown')";

  switch (outcome.kind) {
    case "ok": {
      const status = job.mode === "draft" ? "drafted" : "sent";
      const dryRun = job.sender.dryRun;
      await c.query(
        `update messages set status = $2, sent_at = $3, gmail_message_id = $4, gmail_thread_id = $5, error = null
          where id = $1 and ${guard}`,
        [id, status, now, outcome.id, outcome.threadId],
      );
      // R24: a dry run reached nobody, so it must not mark the contact as contacted (team dedupe).
      if (!dryRun) {
        await c.query("update campaign_contacts set gmail_thread_id = $2 where id = $1", [
          job.campaignContactId,
          outcome.threadId,
        ]);
        await c.query(
          `update contacts set status = case when status = 'new' then 'contacted' else status end,
                  last_contacted_at = $2, last_contacted_by = $3
            where id = $1`,
          [job.contactId, now, job.campaignOwnerId],
        );
      }
      await c.query("update campaigns set status = 'running' where id = $1 and status = 'scheduled'", [
        job.campaignId,
      ]);
      await auditWith(c, `message.${status}`, "message", id, {
        mailbox_id: job.mailboxId,
        gmail_message_id: outcome.id,
        gmail_thread_id: outcome.threadId,
        ...(outcome.draftId ? { draft_id: outcome.draftId } : {}),
        ...(dryRun ? { dry_run: true } : {}),
      });
      if (job.mode === "draft") result.drafted++;
      else result.sent++;
      return undefined;
    }

    case "rate_limited": {
      const attempt = job.attempt + 1;
      const retryAt = new Date(now.getTime() + RETRY_DELAY_MS);
      await c.query(
        "update mailboxes set next_send_at = greatest(coalesce(next_send_at, $2), $2) where id = $1",
        [job.mailboxId, retryAt],
      );
      if (attempt >= MAX_ATTEMPTS) {
        await c.query(
          `update messages set status = 'failed', attempt = $2, error = 'gmail_rate_limited' where id = $1 and ${guard}`,
          [id, attempt],
        );
        await auditWith(c, "message.failed", "message", id, { error: "gmail_rate_limited", attempt });
        result.failed++;
      } else {
        await c.query(
          `update messages set status = 'queued', claimed_at = null, attempt = $2, due_at = $3
            where id = $1 and ${guard}`,
          [id, attempt, retryAt],
        );
        await auditWith(c, "message.retry", "message", id, { reason: "rate_limited", attempt, due_at: retryAt });
        result.requeued++;
      }
      return undefined;
    }

    case "ambiguous": {
      // May have been delivered: never retried, counts toward caps, surfaced for manual review.
      const error = `gmail_ambiguous:${outcome.code}`;
      await c.query(`update messages set status = 'unknown', error = $2 where id = $1 and ${guard}`, [id, error]);
      await auditWith(c, "message.unknown", "message", id, { error });
      result.unknown++;
      return "gmail_unavailable";
    }

    case "rejected": {
      const error = `gmail_${outcome.status}:${outcome.reason}`;
      await c.query(`update messages set status = 'failed', error = $2 where id = $1 and ${guard}`, [id, error]);
      await auditWith(c, "message.failed", "message", id, { error });
      result.failed++;
      if (!outcome.abort) return undefined;
      // An OAuth mailbox's 401/403 is that one user's grant or account: park it, keep the tick going.
      // Under domain-wide delegation it is app-wide (the delegation itself), so the tick aborts.
      if (job.authMode === "oauth") {
        await parkForReconnect(c, job.mailboxId, `gmail_${outcome.status}`, job.oauthConnectedAt);
        return undefined;
      }
      return "auth";
    }

    case "config": {
      // Thrown before any network call (R17): nothing was sent, so release with attempt unchanged.
      await c.query(`update messages set status = 'queued', claimed_at = null where id = $1 and ${guard}`, [id]);
      await auditWith(c, "engine.config_error", "message", id, { mailbox_id: job.mailboxId });
      result.requeued++;
      return "config";
    }

    case "auth": {
      // Same as config: nothing was sent, so release with attempt unchanged.
      await c.query(`update messages set status = 'queued', claimed_at = null where id = $1 and ${guard}`, [id]);
      result.requeued++;
      if (outcome.mailboxScoped) {
        // Only this mailbox's grant is broken: park it for reconnect and let the tick carry on.
        await parkForReconnect(c, job.mailboxId, outcome.oauthError, job.oauthConnectedAt);
        return undefined;
      }
      await auditWith(c, "engine.auth_error", "message", id, {
        mailbox_id: job.mailboxId,
        oauth_error: outcome.oauthError,
      });
      result.authError = outcome.oauthError;
      return "auth";
    }
  }
}
