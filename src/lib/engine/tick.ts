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
import {
  GmailAuthError,
  GmailConfigError,
  GmailSendError,
  MailboxNotConnected,
  NotAllowedMailbox,
  REPLY_CHECK_TIMEOUT_MS,
  SEND_TIMEOUT_MS,
  SendingDisabled,
  replyOutcome,
  type MailboxAuth,
  type ReplyCheckOutcome,
  type Sender,
  type ThreadReplyState,
} from "@/lib/gmail/client";
import { buildMimeMessage, MimeError } from "@/lib/gmail/mime";
import { isVerifiedMessageId } from "@/lib/gmail/message-id";
import { AttachmentIntegrityError, createAttachmentCache } from "@/lib/attachments/cache";
import { blobPath, StoreNotFoundError, storeFromEnv } from "@/lib/attachments/store";
import { COMPOSE_SCOPE, READONLY_SCOPE } from "@/lib/gmail/oauth";
import { dropStoredScope } from "@/lib/gmail/oauth-store";
import { cleanSignature, mailboxDomain } from "@/lib/gmail/signature-policy";
import { suppressionCandidates } from "@/lib/suppression/match";
import { copiesForSend } from "@/lib/campaign/copy-recipients";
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
 *
 * Task 19 (follow-ups, advice Task C): a step_no > 0 row is sent in step 0's Gmail thread, only
 * after a reply check on that thread that runs outside T1 (no lock held, nothing claimed).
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
  /** A message from this mailbox is still `sending` (Gmail call in flight): review C1. */
  | "inflight"
  /** Task 14: this tick already sent its one message with attachments; this one waits. */
  | "attachments_busy"
  /** Task 14: a file could not be fetched or verified; the mailbox waits a few minutes. */
  | "attachments_unavailable"
  /** Task 19: this tick already made MAX_REPLY_CHECKS_PER_TICK reply checks; the follow-up waits. */
  | "reply_check_budget"
  /** Task 19: after one clear check, the retry claimed another follow-up that needs a check: next tick. */
  | "reply_check_busy";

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
  /** Task 19: reply checks made this tick, by outcome (counts only). */
  replyChecks: Record<ReplyCheckOutcome, number>;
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
  /** Stop starting new mailboxes after this many ms of wall time (default DEFAULT_DEADLINE_MS). */
  deadlineMs?: number;
  /** Task 14: wall time the whole tick may use (default TICK_BUDGET_MS = the route's maxDuration). */
  budgetMs?: number;
  /** Task 14: verified attachment bytes by sha256 (default: the per-instance /tmp cache over Storage). */
  attachments?: AttachmentFetcher;
}

export interface AttachmentFetcher {
  /** `size` is attachment_blobs.size_bytes: a download of another length is transient (review R3). */
  get(sha256: string, signal?: AbortSignal, size?: number): Promise<Buffer>;
}

const STALE_SENDING_MINUTES = 10;
/**
 * No new mailbox turn starts after this (review R3): a late turn may still need an OAuth refresh
 * (10 s) and a send (20 s timeout), which must finish inside the route's 60 s maxDuration.
 */
export const DEFAULT_DEADLINE_MS = 25_000;
/**
 * The tick route's maxDuration in seconds (review M8: the one place to change it). Next.js needs a
 * literal in src/app/api/engine/tick/route.ts, so that file repeats it; a test pins them together.
 * 90 s needs the Vercel Pro plan (Hobby caps functions at 60 s).
 */
export const TICK_MAX_DURATION_S = 90;
/**
 * Task 14 deadline math (review M9). A late plain turn is DEFAULT_DEADLINE_MS + TOKEN_REFRESH_MS +
 * SEND_TIMEOUT_MS + RECORD_MARGIN_MS = 25 + 10 + 20 + 10 = 65 s. A message with attachments is sent
 * only while ATTACHMENT_MIN_REMAINING_MS (35 s = the 30 s send timeout + 5 s for the rest of T1,
 * building the MIME and the commit) is left after the token refresh and the T2 margin, so the worst
 * case ends 5 s before maxDuration; otherwise it is released before any Gmail call. Its files are
 * downloaded (at most ATTACHMENT_WARM_TIMEOUT_MS) before the claim transaction, never while a lock
 * is held.
 */
export const TICK_BUDGET_MS = TICK_MAX_DURATION_S * 1000;
export const TOKEN_REFRESH_MS = 10_000;
export const RECORD_MARGIN_MS = 10_000;
export const ATTACHMENT_MIN_REMAINING_MS = 35_000;
export const ATTACHMENT_WARM_TIMEOUT_MS = 20_000;
/** A mailbox whose attachment cannot be fetched waits this long (no download loop every 5 s). */
const ATTACHMENT_PARK_MS = 5 * 60_000;
/** Longest a capped mailbox is parked before the next tick re-checks it (review N1). */
const CAP_PARK_MS = 10 * 60_000;
const RETRY_DELAY_MS = 5 * 60_000;
const MAX_ATTEMPTS = 3;
const RATE_LIMIT_REASONS = new Set(["rateLimitExceeded", "userRateLimitExceeded", "dailyLimitExceeded"]);
const DOMAIN_CAP_LOCK = "domain_cap";
const DAY_MS = 24 * 60 * 60_000;
/**
 * Task 19 reply-check bounds (advice ruling 5): at most 4 checks per tick, each bounded at
 * REPLY_CHECK_TIMEOUT_MS (3 s) by the Sender, so at most 12 s per tick. A check younger than 60 s is
 * reused; a failed or impossible check defers the follow-up 15 minutes (fail closed).
 */
export const MAX_REPLY_CHECKS_PER_TICK = 4;
export const REPLY_CHECK_FRESH_MS = 60_000;
export const REPLY_CHECK_DEFER_MS = 15 * 60_000;
/**
 * Final fix: an OAuth mailbox without gmail.readonly cannot check replies, so all of its queued
 * follow-ups wait this long (re-checked then; a reconnect with read access lets them go within
 * 6 h). First emails from the mailbox are unaffected.
 */
export const FOLLOWUP_NO_READONLY_DEFER_MS = 6 * 60 * 60_000;

/**
 * Defers every queued follow-up of a mailbox to at least `until` (never earlier). Used when the
 * mailbox cannot check replies, so follow-ups (claimed first) do not crowd out its first emails.
 */
async function deferMailboxFollowups(c: PoolClient, mailboxId: string, until: Date): Promise<number> {
  const res = await c.query(
    `update messages set due_at = greatest(due_at, $2)
      where mailbox_id = $1 and status = 'queued' and step_no > 0`,
    [mailboxId, until],
  );
  return res.rowCount ?? 0;
}
/**
 * Fix round 1: a failed or impossible check also backs the mailbox off this long (never earlier
 * than its own gap), so a broken mailbox cannot take one of the tick's 4 check slots every tick.
 */
export const REPLY_CHECK_BACKOFF_MS = 60_000;

interface Config {
  allowedDomain: string;
  domainCap: number;
  /** SENDING_ENABLED !== 'true': the dry-run sender is in use (outside production it always is). */
  dryRun: boolean;
  production: boolean;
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
  // No longer used to build links (no footer), but /u/ links in already-sent mail still need the secret.
  makeUnsubToken("check@example.com", unsubscribeSecret(env)); // throws UnsubscribeConfigError naming UNSUBSCRIBE_SECRET
  return {
    allowedDomain,
    domainCap: domainCapFromEnv(env),
    dryRun: env.SENDING_ENABLED !== "true",
    production: env.VERCEL_ENV === "production",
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
      inflight: 0,
      attachments_busy: 0,
      attachments_unavailable: 0,
      reply_check_budget: 0,
      reply_check_busy: 0,
    },
    replyChecks: { none: 0, reply: 0, bounce: 0, missing: 0, error: 0, insufficient_scope: 0, auth: 0 },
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
  signature_enabled: boolean;
  signature_text: string | null;
  signature_html: string | null;
}

interface ClaimedRow {
  id: string | null;
  created_at: Date;
  /** Task 19: when the engine last found this follow-up's thread free of replies. */
  reply_checked_at: Date | null;
  recent_contact_ack_at: Date | null;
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
  /** Null when the message's campaign_steps row no longer exists (Task 19: step_removed). */
  step_id: string | null;
  delay_days: number | null;
  subject_tpl: string | null;
  body_text_tpl: string | null;
  body_html_tpl: string | null;
  /** CC and BCC of this contact's round (migration 0014); null = none (unstamped or older row). */
  copy_cc: string[] | null;
  copy_bcc: string[] | null;
}

/** Task 19: an earlier message of a follow-up's chain (same campaign_contacts row, lower step). */
interface ChainRow {
  /** Task 22: the row's own id; an rfc822_message_id whose local part is this id is still ours. */
  id: string;
  step_no: number;
  status: string;
  sent_at: Date | null;
  mailbox_id: string;
  gmail_thread_id: string | null;
  rfc822_message_id: string | null;
  subject: string | null;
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
  /** Plain messages: base64url for messages.send `raw` (unchanged path). */
  raw?: string;
  /** Task 14: messages with attachments: RFC 822 bytes for the media upload path. */
  rfc822?: Buffer;
  sender: Sender;
  /** Task 19: follow-ups go into step 0's Gmail thread; undefined for a first touch. */
  threadId?: string;
  /** oauth_connected_at the sender's grant was loaded under; a newer connect must not be overwritten. */
  oauthConnectedAt: Date | null;
  /** The gap drawn in T1; T2 reserves it again from completion time (review C1). */
  gapS: number;
}

type Phase1 =
  | { kind: "done" }
  | { kind: "skip"; reason: SkipReason }
  | { kind: "abort"; reason: AbortReason }
  | { kind: "send"; job: SendJob };

/**
 * Review I1: pg_cron calls the tick every 5 s, so the route first asks this one cheap query and
 * returns before any token, lock or Gmail work when it is false. True when some live campaign has a
 * queued message due on an unpaused mailbox that is outside its gap, or when a stale `sending` row
 * needs the crash sweep. runTick re-checks everything (caps, gap, in-flight, suppression).
 */
export async function hasDueWork(allowedDomain: string): Promise<boolean> {
  const domain = allowedDomain.trim().toLowerCase();
  return withService(async (c) => {
    const { rows } = await c.query<{ due: boolean }>(
      `select exists (
                select 1 from messages m
                  join mailboxes mb on mb.id = m.mailbox_id
                  join campaign_contacts cc on cc.id = m.campaign_contact_id
                  join campaigns ca on ca.id = cc.campaign_id
                 where m.status = 'queued' and m.due_at <= now()
                   and mb.status <> 'paused' and (mb.next_send_at is null or mb.next_send_at <= now())
                   -- Review R2: only mailboxes the engine could actually send from (same gates as prepare
                   -- and the route's allowlist): on our domain, and DWD or a connected OAuth grant.
                   and $2 <> '' and right(mb.email, length($2) + 1) = '@' || $2
                   and (mb.auth_mode = 'dwd'
                        or (mb.oauth_status = 'connected'
                            and exists (select 1 from private.mailbox_oauth_tokens t where t.mailbox_id = mb.id)))
                   and ca.status in ('scheduled', 'running'))
              or exists (
                select 1 from messages where status = 'sending'
                   and claimed_at < now() - make_interval(mins => $1)) as due`,
      [STALE_SENDING_MINUTES, domain],
    );
    return rows[0].due;
  });
}

/**
 * Review R1: the env checks runTick starts with (loadConfig and the R24 dry-run-in-production
 * refusal), without any DB or network work, so the route can run them before the idle early exit.
 * `reason` is a fixed message naming the setting, never its value.
 */
export function assertTickConfig(env: Env): { ok: true } | { ok: false; reason: string } {
  let cfg: Config;
  try {
    cfg = loadConfig(env);
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : "invalid_config" };
  }
  if (cfg.dryRun && cfg.production) return { ok: false, reason: "dry_run_in_production" };
  return { ok: true };
}

/** The next UTC midnight after `now`: daily caps (sent_today 'UTC') reset there. */
function nextUtcMidnight(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
}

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
  const budgetMs = deps.budgetMs ?? TICK_BUDGET_MS;
  const fetcher = deps.attachments ?? defaultFetcher();
  const turn: Turn = {
    warmed: new Map(),
    attachmentSent: false,
    reservation: null,
    replyChecks: 0,
    remainingMs: () => budgetMs - TOKEN_REFRESH_MS - RECORD_MARGIN_MS - (Date.now() - started),
  };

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
    turn.warmed = new Map();
    try {
      const phase1 = await prepareWithAttachments(mb.id, deps, cfg, result, turn, fetcher);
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
      // At most one message with attachments per tick, counted when its Gmail call starts.
      if (phase1.job.rfc822) turn.attachmentSent = true;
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

/** Per-tick attachment state (Task 14). */
interface Turn {
  /** Verified bytes fetched for this mailbox turn, by sha256 (outside any transaction). */
  warmed: Map<string, Buffer>;
  attachmentSent: boolean;
  /** next_send_at this turn wrote to reserve the mailbox while downloading (M1); not a gap for it. */
  reservation: Date | null;
  /** Task 19: reply checks made so far in this tick (all mailboxes). */
  replyChecks: number;
  /** Time left for a Gmail call after the token refresh and the T2 margin. */
  remainingMs: () => number;
}

/** Task 19: what the reply check outside T1 needs (ids and the mailbox's sender; no addresses). */
interface ReplyCheck {
  kind: "reply_check";
  mailboxId: string;
  authMode: "dwd" | "oauth";
  /** oauth_connected_at the sender's grant was loaded under (guards parkForReconnect and the scope fix). */
  oauthConnectedAt: Date | null;
  messageId: string;
  /** Task 22: the follow-up's step; the rows before it are the ones whose Message-IDs are read back. */
  stepNo: number;
  threadId: string;
  sender: Sender;
  contactId: string;
  campaignContactId: string;
}

/**
 * Thrown inside T1 to roll the whole transaction back (the claim included: nothing was committed,
 * no attempt used, no gap reserved). `warm`: fetch these files outside any lock, then try again.
 * `reply_check` (Task 19): check the follow-up's thread outside any lock, then try again.
 */
class Rollback extends Error {
  constructor(
    readonly next:
      | { kind: "warm"; files: { sha256: string; size: number }[]; messageId: string }
      | ReplyCheck
      | { kind: "skip"; reason: SkipReason },
  ) {
    super("rollback");
    this.name = "Rollback";
  }
}

let cache: AttachmentFetcher | undefined;
/** The per-instance /tmp cache over Storage (service role), created on first use. */
function defaultFetcher(): AttachmentFetcher {
  cache ??= createAttachmentCache({ source: (sha, signal) => storeFromEnv().download(blobPath(sha), signal) });
  return cache;
}

function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ctl.abort();
      const e = new Error("attachment download timed out");
      e.name = "AttachmentTimeout";
      reject(e);
    }, ms);
  });
  return Promise.race([run(ctl.signal), timeout]).finally(() => clearTimeout(timer));
}

/**
 * Failures that will not fix themselves (review I2): the blob's bytes do not match its sha256, or
 * Storage says the object does not exist. Anything else (a timeout, a 5xx, a reset) is transient.
 */
const permanentFetchFailure = (err: unknown) =>
  err instanceof AttachmentIntegrityError ||
  err instanceof StoreNotFoundError ||
  (err instanceof Error && (err.name === "AttachmentIntegrityError" || err.name === "StoreNotFoundError"));

/**
 * T1, plus the attachment warm-up (Task 14). When the claimed message has attachments that are not
 * fetched yet, T1 rolls back, the mailbox is reserved for the length of the download in its own short
 * transaction (review M1: an overlapping tick sees a gap and does not download the same files), the
 * files are downloaded with no transaction or lock open, and T1 runs once more.
 * A permanent fetch failure fails that message ('attachment_unavailable'; no Gmail call was made, so
 * this is safe); a transient one parks the mailbox for a few minutes and touches no message (I2).
 */
async function prepareWithAttachments(
  mailboxId: string,
  deps: TickDeps,
  cfg: Config,
  result: TickResult,
  turn: Turn,
  fetcher: AttachmentFetcher,
): Promise<Phase1> {
  turn.reservation = null;
  let warmTried = false;
  let replyTried = false;
  try {
    for (;;) {
      const processed = result.processed;
      try {
        return await withService((c) => prepare(c, mailboxId, deps, cfg, result, turn));
      } catch (err) {
        if (!(err instanceof Rollback)) throw err;
        result.processed = processed; // the claim was rolled back
        if (err.next.kind === "skip") return { kind: "skip", reason: err.next.reason };
        if (err.next.kind === "reply_check") {
          // One check per mailbox turn: a retry that needs another check waits for the next tick.
          if (replyTried) return { kind: "skip", reason: "reply_check_busy" };
          replyTried = true;
          const after = await checkReplies(err.next, deps, result, turn);
          if (after) return after;
          continue; // clear thread: T1 again, which re-runs every check (suppression included)
        }
        // A second miss means another message (other files) was claimed after the warm-up: next tick.
        if (warmTried) return { kind: "skip", reason: "attachments_busy" };
        warmTried = true;
        const budget = Math.min(ATTACHMENT_WARM_TIMEOUT_MS, turn.remainingMs() - ATTACHMENT_MIN_REMAINING_MS);
        if (budget <= 0) return { kind: "skip", reason: "deadline" };
        const { files, messageId } = err.next;

        // M1: reserve the mailbox, unless another tick already did (it is downloading: skip as a gap).
        const now = deps.now();
        const until = new Date(now.getTime() + budget);
        const reserved = await withService((c) =>
          c.query(
            `update mailboxes set next_send_at = $2
              where id = $1 and (next_send_at is null or next_send_at <= $3)`,
            [mailboxId, until, now],
          ),
        );
        if (!reserved.rowCount) return { kind: "skip", reason: "gap" };
        turn.reservation = until;

        try {
          await withTimeout(budget, async (signal) => {
            for (const f of files) {
              if (!turn.warmed.has(f.sha256)) turn.warmed.set(f.sha256, await fetcher.get(f.sha256, signal, f.size));
            }
          });
        } catch (fetchErr) {
          const error = fetchErr instanceof Error ? fetchErr.name : "error";
          console.error("engine.attachments_unavailable", { mailbox_id: mailboxId, error });
          if (permanentFetchFailure(fetchErr)) {
            // Still queued (the claim was rolled back); another tick may have claimed it since.
            await withService(async (c) => {
              const failed = await c.query(
                `update messages set status = 'failed', error = 'attachment_unavailable'
                  where id = $1 and status = 'queued'`,
                [messageId],
              );
              if (failed.rowCount) {
                await auditWith(c, "message.failed", "message", messageId, { error: "attachment_unavailable", cause: error });
                result.failed++;
              }
            });
            return { kind: "done" };
          }
          await withService(async (c) => {
            const park = new Date(deps.now().getTime() + ATTACHMENT_PARK_MS);
            await c.query("update mailboxes set next_send_at = greatest(coalesce(next_send_at, $2), $2) where id = $1", [
              mailboxId,
              park,
            ]);
            await auditWith(c, "mailbox.attachments_unavailable", "mailbox", mailboxId, { error });
          });
          turn.reservation = null; // replaced by the park
          return { kind: "skip", reason: "attachments_unavailable" };
        }
      }
    }
  } finally {
    // Give the reservation back unless T1 replaced it (a send reserves its gap) or a park did.
    if (turn.reservation) {
      const until = turn.reservation;
      turn.reservation = null;
      await withService((c) =>
        c.query("update mailboxes set next_send_at = null where id = $1 and next_send_at = $2", [mailboxId, until]),
      );
    }
  }
}

/**
 * Task 19 reply check (advice ruling 5), outside T1: no transaction or lock is open and the follow-up
 * is still `queued` (its claim was rolled back). Returns the turn's result, or null when the thread is
 * clear and T1 should run again. Every outcome but "none" stops this send (fail closed):
 * - reply / bounce: the message is cancelled and the contact and its campaign row are marked, in one
 *   short transaction, so the chain ends (the materialiser needs an active campaign_contacts row);
 * - missing (404): cancelled `thread_missing`;
 * - auth (an OAuth mailbox whose own grant is broken): the mailbox is parked for reconnect
 *   (needs_reconnect + the OAuth code, guarded on the connect time) and the message stays queued,
 *   so it runs again after the rep reconnects;
 * - error / insufficient_scope: deferred 15 minutes, and the mailbox backs off 60 s (never moving
 *   its gap earlier) so it cannot take a check slot every tick. An OAuth insufficient_scope also
 *   drops gmail.readonly from the stored scopes when Google no longer grants it, so the
 *   materialiser stops queueing follow-ups for that mailbox.
 * Updates are guarded on `status = 'queued'`: another tick may have claimed the row meanwhile.
 *
 * Task 22: Gmail replaces the Message-ID we set, so on "none" the Message-IDs Gmail really sent are
 * written into the earlier steps' rows (matched on gmail_message_id, same transaction as
 * reply_checked_at, before T1 reads the chain again). If an earlier step's id is still missing or
 * ours afterwards (e.g. the rep deleted it from Sent), the follow-up is cancelled
 * `followup_message_id_unverified`: a recipient would see it unthreaded, and it will not fix itself.
 * Dry runs reach nobody and read nothing back, so they skip this.
 */
async function checkReplies(
  check: ReplyCheck,
  deps: TickDeps,
  result: TickResult,
  turn: Turn,
): Promise<Phase1 | null> {
  if (turn.replyChecks >= MAX_REPLY_CHECKS_PER_TICK) return { kind: "skip", reason: "reply_check_budget" };
  // The check (3 s) and then the send must both fit in what is left of the tick.
  if (turn.remainingMs() < REPLY_CHECK_TIMEOUT_MS + SEND_TIMEOUT_MS) return { kind: "skip", reason: "deadline" };
  turn.replyChecks++;
  let state: ThreadReplyState;
  const sentIds = new Map<string, string>();
  try {
    // No aliases: step 0 went out from the mailbox's own address; an alias reply counts as a reply.
    state = await check.sender.threadReplyState(check.threadId, undefined, sentIds);
  } catch {
    state = "error"; // the contract says it never throws; fail closed if it does
  }
  const outcome = replyOutcome(state);
  result.replyChecks[outcome]++;
  const now = deps.now();
  const id = check.messageId;

  return withService(async (c) => {
    if (typeof state !== "string") {
      // Nothing was sent and the message is untouched (still queued): it goes after a reconnect.
      await parkForReconnect(c, check.mailboxId, state.oauthError, check.oauthConnectedAt);
      return { kind: "done" };
    }
    if (outcome === "none") {
      if (!check.sender.dryRun && !(await storeSentMessageIds(c, check, sentIds))) {
        const cancelled = await c.query(
          "update messages set status = 'cancelled', error = $2 where id = $1 and status = 'queued'",
          [id, FOLLOWUP_ID_UNVERIFIED],
        );
        if (cancelled.rowCount) {
          await auditWith(c, "message.cancelled", "message", id, { error: FOLLOWUP_ID_UNVERIFIED });
          result.cancelled++;
        }
        return { kind: "done" };
      }
      await c.query("update messages set reply_checked_at = $2 where id = $1 and status = 'queued'", [id, now]);
      return null;
    }
    if (outcome === "reply" || outcome === "bounce") {
      const contactStatus = outcome === "reply" ? "replied" : "bounced";
      // A reply never overwrites a bounce or an unsubscribe; a bounce never overwrites an unsubscribe.
      const from = outcome === "reply" ? ["new", "contacted"] : ["new", "contacted", "replied"];
      const cancelled = await c.query(
        "update messages set status = 'cancelled', error = $2 where id = $1 and status = 'queued'",
        [id, contactStatus],
      );
      if (cancelled.rowCount) {
        await auditWith(c, "message.cancelled", "message", id, { error: contactStatus });
        result.cancelled++;
      }
      const marked = await c.query("update contacts set status = $2 where id = $1 and status = any($3::text[])", [
        check.contactId,
        contactStatus,
        from,
      ]);
      await c.query("update campaign_contacts set status = $2 where id = $1 and status = 'active'", [
        check.campaignContactId,
        contactStatus,
      ]);
      await auditWith(c, `contact.${contactStatus}`, "contact", check.contactId, {
        campaign_contact_id: check.campaignContactId,
        message_id: id,
        source: "reply_check",
        contact_updated: Boolean(marked.rowCount),
      });
      return { kind: "done" };
    }
    if (outcome === "missing") {
      const cancelled = await c.query(
        "update messages set status = 'cancelled', error = 'thread_missing' where id = $1 and status = 'queued'",
        [id],
      );
      if (cancelled.rowCount) {
        await auditWith(c, "message.cancelled", "message", id, { error: "thread_missing" });
        result.cancelled++;
      }
      return { kind: "done" };
    }
    // error / insufficient_scope: never send without a clear check; try again later. Every queued
    // follow-up of the mailbox waits (15 min on error, 6 h without read access), so the next claims
    // reach its first emails instead of re-failing the same check; the mailbox backs off once.
    await c.query("update mailboxes set next_send_at = greatest(coalesce(next_send_at, $2), $2) where id = $1", [
      check.mailboxId,
      new Date(now.getTime() + REPLY_CHECK_BACKOFF_MS),
    ]);
    if (outcome === "insufficient_scope" && check.authMode === "oauth") {
      await dropStoredScope(c, check.mailboxId, READONLY_SCOPE, check.oauthConnectedAt);
    }
    const dueAt = new Date(
      now.getTime() + (outcome === "insufficient_scope" ? FOLLOWUP_NO_READONLY_DEFER_MS : REPLY_CHECK_DEFER_MS),
    );
    const n = await deferMailboxFollowups(c, check.mailboxId, dueAt);
    if (n) {
      await auditWith(c, "message.deferred", "message", id, {
        reason: `reply_check_${outcome}`,
        due_at: dueAt,
        mailbox_followups_deferred: n,
      });
      result.deferred += n;
    }
    return { kind: "done" };
  });
}

/** Task 22: cancel / defer reason when an earlier step's real Message-ID is not known. */
const FOLLOWUP_ID_UNVERIFIED = "followup_message_id_unverified";

/**
 * Task 22 (architect ruling): writes the Message-IDs Gmail really sent into this chain's earlier
 * sent rows, taking an id only from the thread message whose Gmail id is that row's
 * gmail_message_id, and only when it is verified (well formed and not the id we generated for the
 * row). Returns true when every earlier sent step now has a verified id. Never logs header values.
 */
async function storeSentMessageIds(c: PoolClient, check: ReplyCheck, sentIds: ReadonlyMap<string, string>) {
  const rows = (
    await c.query<{ id: string; gmail_message_id: string | null; rfc822_message_id: string | null }>(
      `select id, gmail_message_id, rfc822_message_id from messages
        where campaign_contact_id = $1 and step_no < $2 and status = 'sent' order by step_no`,
      [check.campaignContactId, check.stepNo],
    )
  ).rows;
  // Only sent rows: a predecessor that is no longer 'sent' (or a missing step 0) is left to T1,
  // which runs next and ends the chain with its own predecessor_* reason.
  let allVerified = true;
  for (const row of rows) {
    const real = row.gmail_message_id ? sentIds.get(row.gmail_message_id) : undefined;
    if (isVerifiedMessageId(real, row.id)) {
      if (real !== row.rfc822_message_id) {
        await c.query(
          `update messages set rfc822_message_id = $4
            where id = $1 and status = 'sent' and campaign_contact_id = $2 and gmail_message_id = $3`,
          [row.id, check.campaignContactId, row.gmail_message_id, real],
        );
      }
      continue;
    }
    // Not in the thread (or malformed): an id read back on an earlier check still counts.
    if (!isVerifiedMessageId(row.rfc822_message_id, row.id)) allVerified = false;
  }
  return allVerified;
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
  turn: Turn,
): Promise<Phase1> {
  // Row lock serialises overlapping ticks on this mailbox; a locked row means another tick has it.
  const { rows: mbRows } = await c.query<MailboxRow>(
    `select m.id, m.email, m.status, m.max_daily, m.warmup_started_on::text as warmup_started_on,
            m.min_gap_s, m.max_gap_s, m.next_send_at, p.full_name as owner_full_name,
            m.auth_mode, m.oauth_status, m.oauth_connected_at,
            m.signature_enabled, m.signature_text, m.signature_html,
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
  // Review C1: an earlier tick's Gmail call may still be running (its row lock is gone, and the gap
  // reserved at claim time may have passed). Never start a second send from this mailbox meanwhile.
  // A crashed `sending` row turns `unknown` after STALE_SENDING_MINUTES and stops blocking.
  const inflight = await c.query("select 1 from messages where mailbox_id = $1 and status = 'sending' limit 1", [mb.id]);
  if (inflight.rowCount) return { kind: "skip", reason: "inflight" };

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
    // M1: this turn's own warm-up reservation is not a gap.
    nextSendAt:
      turn.reservation && mb.next_send_at?.getTime() === turn.reservation.getTime() ? null : mb.next_send_at,
  });
  if (!gate.ok) {
    // Review R2/N1: park the mailbox so the idle check ignores it instead of running a full tick
    // every 5 s: until the next UTC midnight (caps reset there) but at most 10 minutes, so a raised
    // cap or a domain count that drops takes effect soon. Never moves next_send_at earlier.
    if (gate.reason === "cap" || gate.reason === "domain_cap") {
      const until = new Date(Math.min(nextUtcMidnight(now).getTime(), now.getTime() + CAP_PARK_MS));
      await c.query("update mailboxes set next_send_at = greatest(coalesce(next_send_at, $2), $2) where id = $1", [
        mb.id,
        until,
      ]);
    }
    return { kind: "skip", reason: gate.reason };
  }

  let claimed = (await c.query<ClaimedRow>("select * from claim_next_message($1)", [mb.id])).rows[0];
  // Final fix: an OAuth mailbox whose stored grant lacks gmail.readonly cannot check replies. Its
  // follow-ups (claimed first) would each fail locally and crowd out its first emails, so before any
  // check, back-off or send: release this one, defer every queued follow-up of the mailbox 6 h
  // (never earlier), and claim again in this transaction. That claim can only be a first email.
  if (
    claimed?.id &&
    claimed.step_no > 0 &&
    mb.auth_mode === "oauth" &&
    mb.oauth_scopes &&
    !mb.oauth_scopes.includes(READONLY_SCOPE)
  ) {
    await c.query("update messages set status = 'queued', claimed_at = null where id = $1 and status = 'sending'", [
      claimed.id,
    ]);
    const until = new Date(now.getTime() + FOLLOWUP_NO_READONLY_DEFER_MS);
    const n = await deferMailboxFollowups(c, mb.id, until);
    await auditWith(c, "mailbox.followups_paused", "mailbox", mb.id, {
      reason: "insufficient_scope",
      deferred: n,
      due_at: until,
    });
    result.deferred += n;
    claimed = (await c.query<ClaimedRow>("select * from claim_next_message($1)", [mb.id])).rows[0];
  }
  if (!claimed?.id) return { kind: "skip", reason: "empty" };
  const messageId = claimed.id;
  result.processed++;

  const ctx = (
    await c.query<MessageContext>(
      `select ca.id as campaign_id, ca.owner_id as campaign_owner_id, ca.status as campaign_status,
              ca.mode, ca.timezone, ca.window_start::text as window_start,
              ca.window_end::text as window_end, ca.send_days,
              cc.status as cc_status, cc.vars as cc_vars, cc.cc as copy_cc, cc.bcc as copy_bcc,
              co.id as contact_id, co.email, co.first_name, co.last_name, co.company, co.domain,
              co.custom, co.status as contact_status,
              st.id as step_id, st.delay_days,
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

  if (ctx.campaign_status === "cancelled" || ctx.campaign_status === "completed") {
    return cancel(`campaign_status:${ctx.campaign_status}`);
  }
  if (ctx.campaign_status !== "scheduled" && ctx.campaign_status !== "running") {
    return defer("campaign_paused", null);
  }

  // Task 19: a follow-up goes into step 0's thread, only in send mode (ruling 8), only while its
  // step exists (ruling 7), only when step 0 and every earlier step were sent (ruling 4: an unknown,
  // failed, cancelled or drafted predecessor ends the chain), and never before it is due.
  let thread:
    | { threadId: string; subject: string; inReplyTo: string; references: string; idsVerified: boolean }
    | undefined;
  let firstTouchAt: Date | undefined;
  if (claimed.step_no > 0) {
    if (ctx.mode !== "send") return cancel("followup_draft_mode");
    if (ctx.step_id === null || ctx.delay_days === null) return cancel("step_removed");
    const chain = (
      await c.query<ChainRow>(
        `select id, step_no, status, sent_at, mailbox_id, gmail_thread_id, rfc822_message_id, subject
           from messages where campaign_contact_id = $1 and step_no < $2
          order by step_no`,
        [claimed.campaign_contact_id, claimed.step_no],
      )
    ).rows;
    const first = chain[0];
    if (!first || first.step_no !== 0) return cancel("predecessor_missing");
    const broken = chain.find((m) => m.status !== "sent");
    if (broken) return cancel(`predecessor_status:${broken.status}`);
    // Ruling 3: thread id from step 0's message (dry runs never set the campaign_contacts copy).
    if (!first.gmail_thread_id) return cancel("thread_missing");
    // A thread id only means something in the mailbox that sent step 0.
    if (first.mailbox_id !== mb.id) return cancel("thread_mailbox_changed");
    const prev = chain[chain.length - 1];
    const firstSubject = first.subject?.trim();
    if (!firstSubject || !first.sent_at || !prev.sent_at || chain.some((m) => !m.rfc822_message_id)) {
      return fail("followup_thread_headers_missing");
    }
    // The materialiser's formula (ruling 2), with the step's current delay: a step lengthened since
    // the row was queued must not go early, and never within 24 h of the previous step.
    const due = new Date(
      Math.max(first.sent_at.getTime() + ctx.delay_days * DAY_MS, prev.sent_at.getTime() + DAY_MS),
    );
    if (now < due) return defer("followup_not_due", due);
    thread = {
      threadId: first.gmail_thread_id,
      // "Re:", "RE :", "Re[2]:" all count as already a reply subject.
      subject: /^re\s*(\[\d+\])?:/i.test(firstSubject) ? firstSubject : `Re: ${firstSubject}`,
      inReplyTo: prev.rfc822_message_id!,
      references: chain.map((m) => m.rfc822_message_id).join(" "),
      // Task 22: every earlier id is one Gmail really sent (read back by the reply check).
      idsVerified: chain.every((m) => isVerifiedMessageId(m.rfc822_message_id, m.id)),
    };
    firstTouchAt = first.sent_at;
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

  // CC and BCC of this contact's round (owner request 2026-12-15), on the first email and every
  // follow-up. Suppression is re-checked for them too: a suppressed address (or parent domain) is
  // left out of this email, which still goes to the contact. The contact is never copied on their own.
  const savedCopies = { cc: ctx.copy_cc ?? [], bcc: ctx.copy_bcc ?? [] };
  let copies = { cc: [] as string[], bcc: [] as string[] };
  if (savedCopies.cc.length || savedCopies.bcc.length) {
    const all = [...savedCopies.cc, ...savedCopies.bcc];
    const cands = all.map(suppressionCandidates);
    const hits = await c.query<{ kind: string; value: string }>(
      `select kind, value from suppressions
        where (kind = 'email' and value = any($1::text[])) or (kind = 'domain' and value = any($2::text[]))`,
      [all, [...new Set(cands.flatMap((x) => x.domains))]],
    );
    const emails = new Set(hits.rows.filter((h) => h.kind === "email").map((h) => h.value));
    const domains = new Set(hits.rows.filter((h) => h.kind === "domain").map((h) => h.value));
    const picked = copiesForSend(savedCopies, ctx.email, (a) => {
      const cand = suppressionCandidates(a);
      return emails.has(cand.email) || cand.domains.some((d) => domains.has(d));
    });
    copies = { cc: picked.cc, bcc: picked.bcc };
    if (picked.dropped) {
      // Count only: no addresses in the audit log.
      await auditWith(c, "message.copies_suppressed", "message", messageId, { dropped: picked.dropped });
    }
  }

  // Task 13 race guard (replaces the 90-day cooldown: a recent contact is a warning, not a block).
  // Cancel if another message to this contact, from another campaign_contacts row, was claimed or
  // sent after this message was created: two reps added the same person at about the same time.
  // A deliberate resend was created after the earlier message went out, so it is not caught.
  // Task 19 (ruling 9): a follow-up compares against step 0's sent_at instead, so any touch from
  // another row since our first touch (another campaign or a newer round) ends this chain.
  // Serialised with every other prepare by the domain-cap lock.
  const race = await c.query<{ hit: boolean }>(
    `select exists (
              select 1 from messages m
                join campaign_contacts cc on cc.id = m.campaign_contact_id
               where cc.contact_id = $1 and cc.id <> $2 and m.id <> $3
                 and m.status in ('sending', 'sent', 'drafted', 'unknown')
                 and (m.claimed_at > $4 or m.sent_at > $4)
            ) as hit`,
    [ctx.contact_id, claimed.campaign_contact_id, messageId, firstTouchAt ?? claimed.created_at],
  );
  if (race.rows[0].hit) return cancel(thread ? "race_newer_touch" : "race_duplicate");
  // Review C1 backstop (at-most-once): the contact's latest attempted message from another row is
  // 'unknown' (may have been delivered), claimed before this message was created, and not covered
  // by this message's acknowledgement (review F1: an ack given before that claim does not count).
  // Same lock as above. First touches only: step 0 already passed this check (its ack is on step 0's
  // row, not the follow-up's), and anything from another row since step 0 hit the race guard above.
  if (!thread) {
    const unk = await c.query<{ hit: boolean }>(
      `select coalesce((
                select m.status = 'unknown' and m.claimed_at < $3
                       and ($4::timestamptz is null or m.claimed_at > $4)
                  from messages m join campaign_contacts cc on cc.id = m.campaign_contact_id
                 where cc.contact_id = $1 and cc.id <> $2
                   and m.status in ('sending', 'sent', 'drafted', 'unknown')
                 order by coalesce(m.claimed_at, m.created_at) desc, m.id desc limit 1), false) as hit`,
      [ctx.contact_id, claimed.campaign_contact_id, claimed.created_at, claimed.recent_contact_ack_at],
    );
    if (unk.rows[0].hit) return cancel("unknown_unacked");
  }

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
  // Task 19: a follow-up's subject is "Re: " + step 0's; its template subject is not used (or rendered).
  const subject = thread ? null : renderTemplate(ctx.subject_tpl, vars, opts);
  const text = renderTemplate(ctx.body_text_tpl, vars, opts);
  // I1: contact values must never inject markup (e.g. a remote <img> = tracking pixel) into html.
  const html =
    ctx.body_html_tpl === null ? null : renderTemplate(ctx.body_html_tpl, vars, { ...opts, escape: "html" });
  const parts = [...(subject ? [subject] : []), text, ...(html ? [html] : [])];
  const missing = [...new Set(parts.flatMap((p) => p.missing))].sort();
  if (missing.length) return fail(`render_missing:${missing.join(",")}`);
  if (parts.some((p) => p.invalid.length)) return fail("render_invalid");
  // Spintax can assemble markup the stored source does not show ("<{img|img}"): check the output.
  if (html && htmlPolicyViolations(html.output).length) return fail("template_policy");

  // The rep's Gmail signature, verbatim (never template-rendered). The stored html is cleaned again
  // here (idempotent) in case the row was changed outside the app; buildMime places it.
  let signature: { text: string; html: string } | undefined;
  if (mb.signature_enabled && mb.signature_text?.trim()) {
    // The mailbox is on ALLOWED_DOMAIN, so its domain is the company domain (same as the preview).
    const clean = cleanSignature(mb.signature_html ?? "", { companyDomain: mailboxDomain(mb.email) });
    signature = { text: mb.signature_text, html: clean.ok ? clean.html : "" };
  }

  // Task 14: the step template's files, in order. Checked last, after every check that can cancel
  // or fail the message, so nothing is downloaded for a message that would not be sent.
  const files = (
    await c.query<{ filename: string; sha256: string; mime: string; size_bytes: number }>(
      `select ta.filename, b.sha256, b.mime, b.size_bytes
         from campaign_steps st
         join template_attachments ta on ta.template_id = st.template_id
         join attachment_blobs b on b.sha256 = ta.blob_sha256
        where st.campaign_id = $1 and st.step_no = $2
        order by ta.position, ta.created_at`,
      [ctx.campaign_id, claimed.step_no],
    )
  ).rows;
  // Ruling 1: follow-ups never carry attachments (refused at save time; fail closed here).
  if (thread && files.length) return fail("followup_attachments");
  if (files.length) {
    if (turn.attachmentSent) throw new Rollback({ kind: "skip", reason: "attachments_busy" });
    if (turn.remainingMs() < ATTACHMENT_MIN_REMAINING_MS) throw new Rollback({ kind: "skip", reason: "deadline" });
    if (files.some((f) => !turn.warmed.has(f.sha256))) {
      throw new Rollback({
        kind: "warm",
        files: files.map((f) => ({ sha256: f.sha256, size: f.size_bytes })),
        messageId,
      });
    }
  }

  // Task 19 (ruling 5): last, after every check that can cancel, defer or fail it, a follow-up whose
  // thread was not checked in the last 60 s rolls T1 back (nothing claimed) and is checked outside
  // the locks; a clear thread runs T1 again, so every check above is repeated right before the send.
  if (
    thread &&
    (!claimed.reply_checked_at || now.getTime() - claimed.reply_checked_at.getTime() > REPLY_CHECK_FRESH_MS)
  ) {
    throw new Rollback({
      kind: "reply_check",
      mailboxId: mb.id,
      authMode: mb.auth_mode,
      oauthConnectedAt,
      messageId,
      stepNo: claimed.step_no,
      threadId: thread.threadId,
      sender,
      contactId: ctx.contact_id,
      campaignContactId: claimed.campaign_contact_id,
    });
  }

  // Task 22: a fresh check (above) was reused, but an earlier step's id is still the one we
  // generated, which no recipient ever saw: never send unthreaded and never fall back to it. Wait
  // for the next check (which reads the real ids back, or cancels). Dry runs reach nobody.
  if (thread && !thread.idsVerified && !sender.dryRun) {
    return defer(FOLLOWUP_ID_UNVERIFIED, new Date(now.getTime() + REPLY_CHECK_FRESH_MS));
  }

  const rfc822 = `<${messageId}@${cfg.allowedDomain}>`;
  const renderedSubject = thread ? thread.subject : subject!.output.trim();
  let mime: Buffer;
  let bodyText: string;
  try {
    ({ rfc822: mime, text: bodyText } = await buildMimeMessage({
      from: { name: fromName, email: mb.email },
      to: ctx.email,
      ...(copies.cc.length ? { cc: copies.cc } : {}),
      ...(copies.bcc.length ? { bcc: copies.bcc } : {}),
      subject: renderedSubject,
      text: text.output,
      ...(html ? { html: html.output } : {}),
      ...(signature ? { signature } : {}),
      messageId: rfc822,
      ...(thread ? { inReplyTo: thread.inReplyTo, references: thread.references } : {}),
      ...(files.length
        ? {
            attachments: files.map((f) => ({
              filename: f.filename,
              contentType: f.mime,
              content: turn.warmed.get(f.sha256)!,
            })),
          }
        : {}),
    }));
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
  // body_text (the text part exactly as sent) commits with `sending`, in this transaction, on every
  // path (delegation, OAuth, drafts). Purged after 30 days (purge_message_bodies, 0011).
  await c.query(
    "update messages set rfc822_message_id = $2, subject = $3, claimed_at = $4, body_text = $5 where id = $1",
    [messageId, rfc822, renderedSubject, now, bodyText],
  );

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
      // Plain messages keep the raw path unchanged; messages with files use the media upload.
      ...(files.length ? { rfc822: mime } : { raw: mime.toString("base64url") }),
      sender,
      ...(thread ? { threadId: thread.threadId } : {}),
      oauthConnectedAt,
      gapS,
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
  let outcome: Outcome;
  try {
    if (job.mode === "draft") {
      const d = job.rfc822
        ? await job.sender.createDraftMime(job.rfc822, job.threadId)
        : await job.sender.createDraft(job.raw!, job.threadId);
      outcome = { kind: "ok", id: d.messageId, threadId: d.threadId, draftId: d.id };
    } else {
      const s = job.rfc822
        ? await job.sender.sendMime(job.rfc822, job.threadId)
        : await job.sender.send(job.raw!, job.threadId);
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
  // Review C1: the gap counts from when the message may have reached Gmail, not only from the
  // claim, so a slow call can never shorten it. Never moves next_send_at earlier.
  const reserveGapFromNow = () =>
    c.query("update mailboxes set next_send_at = greatest(coalesce(next_send_at, $2), $2) where id = $1", [
      job.mailboxId,
      new Date(now.getTime() + job.gapS * 1000),
    ]);

  switch (outcome.kind) {
    case "ok": {
      const status = job.mode === "draft" ? "drafted" : "sent";
      const dryRun = job.sender.dryRun;
      await reserveGapFromNow();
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
      await reserveGapFromNow();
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
      return outcome.abort ? "auth" : undefined;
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
