import { Readable } from "node:stream";
import { google } from "googleapis";
import { COMPOSE_SCOPE, READONLY_SCOPE, refreshAccessToken } from "./oauth";
import { TokenDecryptError, decryptToken, tokenAad } from "./token-crypto";
import { isWellFormedMessageId } from "./message-id";

/**
 * Outcome of a follow-up reply check (users.threads.get). Never thrown: every failure is a value.
 *  none: only our own sent messages are in the thread.
 *  reply: a message without the SENT label, or from anyone but the mailbox or its aliases.
 *  bounce: a message from mailer-daemon or postmaster.
 *  missing: Gmail answered 404 (thread deleted).
 *  error: timeout, 5xx, auth or config failure, anything else. Task 19 must fail closed (defer).
 *  insufficient_scope: an OAuth mailbox without gmail.readonly, either in its stored scopes (no
 *    network call made) or in Google's refresh answer. Only a missing readonly maps here.
 *  auth (Task 19 fix 1): an OAuth mailbox whose own grant is broken (the refresh returned
 *    invalid_grant, admin_policy_enforced, ..., or the stored token failed to decrypt): any
 *    mailbox-scoped GmailAuthError. That includes oauthError "insufficient_scope" when the refresh
 *    lacks gmail.send (Task 19 fix 2), which cannot send at all. Carries the OAuth code only, so
 *    the engine can park the mailbox for reconnect. App-wide auth failures stay "error".
 */
export type ReplyCheckOutcome = "none" | "reply" | "bounce" | "missing" | "error" | "insufficient_scope" | "auth";
export type ThreadReplyState = Exclude<ReplyCheckOutcome, "auth"> | { outcome: "auth"; oauthError: string };

/** The outcome name of a ThreadReplyState (for counters and logs). */
export const replyOutcome = (s: ThreadReplyState): ReplyCheckOutcome => (typeof s === "string" ? s : s.outcome);

export interface Sender {
  /** True when nothing reaches Gmail (dry-run). The engine skips dedupe side effects then (R24). */
  readonly dryRun: boolean;
  send(raw: string, threadId?: string): Promise<{ id: string; threadId: string }>;
  createDraft(
    raw: string,
    threadId?: string,
  ): Promise<{ id: string; messageId: string; threadId: string }>;
  /**
   * Task 14: a message with attachments, as RFC 822 bytes, through Gmail's media upload endpoint
   * (uploadType=multipart: one request, no resumable session). Same at-most-once rules as send.
   */
  sendMime(rfc822: Buffer, threadId?: string): Promise<{ id: string; threadId: string }>;
  createDraftMime(
    rfc822: Buffer,
    threadId?: string,
  ): Promise<{ id: string; messageId: string; threadId: string }>;
  /**
   * Has anyone but us written in this thread? One users.threads.get (format=metadata, From and
   * Message-ID headers), 3 s timeout, no retry. `aliases` are the mailbox's other sendAs addresses;
   * the mailbox's own address is always included. Never throws; dry runs return "none" and fill
   * nothing. Logs only the outcome (never a header value).
   *
   * Task 22: when the outcome is "none" and `sentIds` is given, it is filled with each of our SENT
   * messages' Gmail id -> the Message-ID header Gmail really sent (users.messages.send replaces
   * ours). Only well-formed values are added (sentMessageIds).
   */
  threadReplyState(
    threadId: string,
    aliases?: readonly string[],
    sentIds?: Map<string, string>,
  ): Promise<ThreadReplyState>;
}

export class NotAllowedMailbox extends Error {
  constructor(mailbox: string) {
    super(`Mailbox not allowed: ${mailbox}`);
    this.name = "NotAllowedMailbox";
  }
}

/** Thrown when sending is attempted while SENDING_ENABLED !== "true". */
export class SendingDisabled extends Error {
  constructor() {
    super("Sending is disabled (SENDING_ENABLED is not 'true')");
    this.name = "SendingDisabled";
  }
}

/** Bad or missing credentials/config. Nothing was sent: NOT an ambiguous send outcome. */
export class GmailConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GmailConfigError";
  }
}

/**
 * A Gmail API call failed; the message MAY have been delivered (at-most-once: never auto-retry).
 * Carries only a sanitised cause: the raw gaxios error holds the full MIME (recipient, subject, body).
 */
export class GmailSendError extends Error {
  readonly status?: number;
  readonly reason?: string;
  constructor(message: string, status: number | undefined, reason: string | undefined, code: string | undefined) {
    super(message, { cause: { code, status, reason } });
    this.name = "GmailSendError";
    this.status = status;
    this.reason = reason;
  }
}

/**
 * The OAuth token exchange failed (e.g. invalid_grant, unauthorized_client: broken domain-wide
 * delegation or a suspended user). The Gmail request was never made, so nothing was sent.
 * Carries only the OAuth error code: the raw error holds the signed assertion.
 */
export class GmailAuthError extends Error {
  readonly oauthError: string;
  /** True when only this mailbox's grant is broken (per-user OAuth); false = app-wide (abort the tick). */
  readonly mailboxScoped: boolean;
  constructor(oauthError: string, mailboxScoped = false) {
    super(`Gmail OAuth token request failed: ${oauthError}`);
    this.name = "GmailAuthError";
    this.oauthError = oauthError;
    this.mailboxScoped = mailboxScoped;
  }
}

/** An OAuth mailbox has no usable stored grant. Nothing was claimed or sent: the message waits. */
export class MailboxNotConnected extends Error {
  constructor() {
    super("Mailbox is not connected to Gmail");
    this.name = "MailboxNotConnected";
  }
}

export type MailboxAuth =
  | { mode: "dwd" }
  | {
      mode: "oauth";
      mailboxId: string;
      status: "connected" | "needs_reconnect" | null;
      refreshTokenEnc: string | null;
      /** oauth_connected_at when loaded: guards a late needs_reconnect write against a newer connect. */
      connectedAt?: Date | null;
      /** Scopes granted at connect (private.mailbox_oauth_tokens.scopes). Drafts need gmail.compose. */
      scopes?: string[] | null;
    };

const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/gmail.readonly",
];

type Env = Record<string, string | undefined>;

function statusOf(err: unknown): number | undefined {
  const e = err as { status?: unknown; code?: unknown; response?: { status?: unknown } };
  for (const v of [e?.status, e?.response?.status, e?.code]) {
    if (typeof v === "number") return v;
  }
  return undefined;
}

/** OAuth error code when the failure came from the token endpoint, else undefined. */
function oauthErrorOf(err: unknown): string | undefined {
  const e = err as {
    response?: { data?: { error?: unknown } };
    config?: { url?: unknown };
  };
  const code = e?.response?.data?.error;
  // Gmail API errors carry an object here; only the OAuth token endpoint returns a string code.
  if (typeof code === "string" && /^[a-z_]{1,64}$/.test(code)) return code;
  const url = e?.config?.url;
  const href = typeof url === "string" ? url : url instanceof URL ? url.href : undefined;
  if (href && href.split("?")[0] === TOKEN_ENDPOINT) return "token_endpoint";
  return undefined;
}

/** Sanitised GmailSendError (ambiguous per classifySendError unless a definite 4xx). Never an auth error. */
function sendErrorOf(err: unknown): GmailSendError {
  const e = err as {
    message?: unknown;
    code?: unknown;
    response?: { data?: { error?: { errors?: { reason?: unknown }[] } } };
  };
  const reason = e?.response?.data?.error?.errors?.[0]?.reason;
  return new GmailSendError(
    typeof e?.message === "string" ? e.message : "Gmail request failed",
    statusOf(err),
    typeof reason === "string" ? reason : undefined,
    typeof e?.code === "string" ? e.code : undefined,
  );
}

function wrap(err: unknown): GmailSendError | GmailAuthError {
  const oauth = oauthErrorOf(err);
  if (oauth) return new GmailAuthError(oauth);
  return sendErrorOf(err);
}

// At-most-once: no gaxios retry, even if a global google.options({ retryConfig }) is set.
export const NO_RETRY = { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 } } as const;
/**
 * messages.send / drafts.create: no retry, and bounded at 20 s so a hung call ends well inside the
 * 25 s minimum gap and the 60 s route limit (review C1). A timeout has no HTTP status, so the engine
 * classifies it as ambiguous and the message becomes `unknown`: never retried (at-most-once).
 */
export const SEND_TIMEOUT_MS = 20_000;
export const SEND_OPTS = { ...NO_RETRY, timeout: SEND_TIMEOUT_MS } as const;
/**
 * Task 14: a message with attachments (up to 25,000,000 bytes) gets 30 s, still with no retry. The tick only
 * starts one when at least this much time is left (ATTACHMENT_MIN_REMAINING_MS) and the route's
 * maxDuration covers it. A timeout or kill leaves the message `unknown`, never retried.
 */
export const SEND_ATTACHMENT_TIMEOUT_MS = 30_000;
export const SEND_MEDIA_OPTS = { ...NO_RETRY, timeout: SEND_ATTACHMENT_TIMEOUT_MS } as const;

/** users.threads.get is bounded at 3 s, one attempt (the check runs outside the DB locks). */
export const REPLY_CHECK_TIMEOUT_MS = 3_000;
export const REPLY_CHECK_OPTS = { ...NO_RETRY, timeout: REPLY_CHECK_TIMEOUT_MS } as const;

/**
 * googleapis turns `media` plus a (non-empty-object) requestBody into ONE multipart/related request
 * to /upload/gmail/v1/... with uploadType=multipart (googleapis-common createAPIRequest). The body
 * is a stream because googleapis pipes non-string bodies; a fresh stream per call also means a
 * stray retry could never resend it.
 */
export function mediaSendParams(rfc822: Buffer, threadId?: string) {
  return {
    userId: "me",
    requestBody: threadId !== undefined ? { threadId } : {},
    media: { mimeType: "message/rfc822", body: Readable.from([rfc822]) },
  };
}

export function mediaDraftParams(rfc822: Buffer, threadId?: string) {
  return {
    userId: "me",
    requestBody: { message: threadId !== undefined ? { threadId } : {} },
    media: { mimeType: "message/rfc822", body: Readable.from([rfc822]) },
  };
}

type DraftData = { id?: string | null; message?: { id?: string | null; threadId?: string | null } | null };
const draftIds = (d: DraftData) => ({
  id: d.id as string,
  messageId: d.message?.id as string,
  threadId: d.message?.threadId as string,
});

type ThreadMessage = {
  id?: string | null;
  labelIds?: string[] | null;
  payload?: { headers?: { name?: string | null; value?: string | null }[] | null } | null;
};

/** The value of a header (name compared case-insensitively); undefined when absent. */
const headerValue = (msg: ThreadMessage, name: string) =>
  msg.payload?.headers?.find((x) => x.name?.toLowerCase() === name)?.value ?? undefined;

/** Bare lowercase address from a From header ("Name <a@b.c>" or "a@b.c"); "" when none. */
function fromAddress(msg: ThreadMessage): string {
  const h = headerValue(msg, "from") ?? "";
  const all = [...h.matchAll(/<([^<>]*)>/g)];
  const last = all.length ? all[all.length - 1][1] : h; // the address is the LAST <...>; a display name may contain one
  return last.trim().toLowerCase();
}

/** Internal GmailAuthError code: Google's refresh answer lacks gmail.readonly (reply check only). */
const READONLY_MISSING = "readonly_missing";

const BOUNCE_LOCALPARTS = new Set(["mailer-daemon", "postmaster"]);

/** Pure classification of a threads.get response (exported for tests). Bounce outranks reply; DRAFT messages are ignored; no messages -> "error". */
export function classifyThread(
  messages: readonly ThreadMessage[] | null | undefined,
  mailbox: string,
  aliases: readonly string[] = [],
): "none" | "reply" | "bounce" | "error" {
  const own = new Set([mailbox.toLowerCase(), ...aliases.map((a) => a.trim().toLowerCase())]);
  let reply = false;
  let seen = 0;
  for (const msg of messages ?? []) {
    if (msg.labelIds?.includes("DRAFT")) continue; // drafts are never delivered
    seen++;
    const from = fromAddress(msg);
    if (BOUNCE_LOCALPARTS.has(from.split("@")[0])) return "bounce";
    if (!msg.labelIds?.includes("SENT") || !own.has(from)) reply = true;
  }
  // A 200 with no (non-draft) messages is anomalous: only "none" lets a follow-up proceed, so fail closed.
  if (seen === 0) return "error";
  return reply ? "reply" : "none";
}

/**
 * Task 22 (pure, exported for tests): Gmail id -> Message-ID header for each SENT, non-draft
 * message of a threads.get response. Values that are not a single well-formed `<x@y>` id are
 * left out (they could never be used in In-Reply-To or References).
 */
export function sentMessageIds(messages: readonly ThreadMessage[] | null | undefined): Map<string, string> {
  const out = new Map<string, string>();
  for (const msg of messages ?? []) {
    if (!msg.id || !msg.labelIds?.includes("SENT") || msg.labelIds.includes("DRAFT")) continue;
    const v = headerValue(msg, "message-id");
    if (isWellFormedMessageId(v)) out.set(msg.id, v);
  }
  return out;
}

/** One threads.get, mapped to a ThreadReplyState. Logs the outcome only (no ids, addresses or headers). */
async function checkThread(
  api: ReturnType<typeof google.gmail>,
  threadId: string,
  mailbox: string,
  aliases: readonly string[] | undefined,
  signal: AbortSignal,
  sentIds: Map<string, string> | undefined,
): Promise<ThreadReplyState> {
  try {
    const res = await api.users.threads.get(
      { userId: "me", id: threadId, format: "metadata", metadataHeaders: ["From", "Message-ID"] },
      { ...REPLY_CHECK_OPTS, signal },
    );
    const state = classifyThread(res.data.messages, mailbox, aliases);
    // Only a clear thread lets a follow-up go; the ids are of no use otherwise. An answer that
    // arrives after the deadline is never used: the deadline aborts the signal (so this guard adds
    // nothing to the map) and has already resolved the check as "error", whose map is ignored.
    if (state === "none" && sentIds && !signal.aborted) {
      for (const [k, v] of sentMessageIds(res.data.messages)) sentIds.set(k, v);
    }
    return state;
  } catch (err) {
    return statusOf(err) === 404 ? "missing" : "error";
  }
}

/**
 * One overall deadline (REPLY_CHECK_TIMEOUT_MS) around the whole check: token fetch, refresh and
 * threads.get. The signal aborts what can be aborted; the race covers what cannot (the DWD JWT
 * token fetch). Never throws; logs only the outcome.
 */
async function boundedReplyCheck(run: (signal: AbortSignal) => Promise<ThreadReplyState>): Promise<ThreadReplyState> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<ThreadReplyState>((resolve) => {
    timer = setTimeout(() => {
      ctl.abort();
      resolve("error");
    }, REPLY_CHECK_TIMEOUT_MS);
  });
  const work = run(ctl.signal).catch((): ThreadReplyState => "error");
  const state = await Promise.race([work, deadline]);
  clearTimeout(timer);
  // The OAuth error code is a fixed Google code, never a token or an address.
  console.info({
    kind: "reply_check",
    outcome: replyOutcome(state),
    ...(typeof state === "string" ? {} : { oauth_error: state.oauthError }),
  });
  return state;
}

function decodeKey(b64: string | undefined): { client_email: string; private_key: string } {
  if (!b64) throw new GmailConfigError("GOOGLE_SA_KEY_B64 is not set");
  let key: unknown;
  try {
    key = JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
  } catch {
    // Fixed message: V8's SyntaxError echoes bytes of the key.
    throw new GmailConfigError("GOOGLE_SA_KEY_B64 is not valid base64 JSON");
  }
  const k = key as { client_email?: unknown; private_key?: unknown } | null;
  if (
    !k || typeof k.client_email !== "string" || !k.client_email ||
    typeof k.private_key !== "string" || !k.private_key
  ) {
    throw new GmailConfigError("GOOGLE_SA_KEY_B64 must contain client_email and private_key");
  }
  return { client_email: k.client_email, private_key: k.private_key };
}

/**
 * Gmail sender impersonating `mailboxEmail` via domain-wide delegation.
 * The allowlist is checked first, before any credential is decoded.
 * The service-account key is decoded lazily on first use and never logged.
 */
export function gmailSenderFor(
  mailboxEmail: string,
  allowed: Set<string>,
  env: Env = process.env,
): Sender {
  const mailbox = mailboxEmail.trim().toLowerCase();
  if (!allowed.has(mailbox)) throw new NotAllowedMailbox(mailbox);
  if (env.SENDING_ENABLED !== "true") throw new SendingDisabled();

  let gmail: ReturnType<typeof google.gmail> | undefined;
  const client = () => {
    if (!gmail) {
      const key = decodeKey(env.GOOGLE_SA_KEY_B64);
      const auth = new google.auth.JWT({
        email: key.client_email,
        key: key.private_key,
        scopes: SCOPES,
        subject: mailbox,
      });
      gmail = google.gmail({ version: "v1", auth });
    }
    return gmail;
  };

  return {
    dryRun: false,
    async send(raw, threadId) {
      const api = client(); // config errors surface unwrapped (GmailConfigError)
      try {
        const res = await api.users.messages.send(
          { userId: "me", requestBody: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          SEND_OPTS,
        );
        return { id: res.data.id as string, threadId: res.data.threadId as string };
      } catch (err) {
        throw wrap(err);
      }
    },
    async createDraft(raw, threadId) {
      const api = client();
      try {
        const res = await api.users.drafts.create(
          {
            userId: "me",
            requestBody: { message: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          },
          SEND_OPTS,
        );
        return {
          id: res.data.id as string,
          messageId: res.data.message?.id as string,
          threadId: res.data.message?.threadId as string,
        };
      } catch (err) {
        throw wrap(err);
      }
    },
    async sendMime(rfc822, threadId) {
      const api = client();
      try {
        const res = await api.users.messages.send(mediaSendParams(rfc822, threadId), SEND_MEDIA_OPTS);
        return { id: res.data.id as string, threadId: res.data.threadId as string };
      } catch (err) {
        throw wrap(err);
      }
    },
    async createDraftMime(rfc822, threadId) {
      const api = client();
      try {
        const res = await api.users.drafts.create(mediaDraftParams(rfc822, threadId), SEND_MEDIA_OPTS);
        return draftIds(res.data);
      } catch (err) {
        throw wrap(err);
      }
    },
    threadReplyState(threadId, aliases, sentIds) {
      return boundedReplyCheck(async (signal) => checkThread(client(), threadId, mailbox, aliases, signal, sentIds));
    },
  };
}

/**
 * Gmail sender for a mailbox that connected its own account (per-user OAuth: gmail.send and
 * gmail.compose). Allowlist and kill switch first, then connection state, all before any decrypt
 * or network call. Each send or draft refreshes explicitly; the access token lives only in that
 * call. The Gmail client holds an access token and NO refresh token, so googleapis cannot
 * refresh-and-retry a send or a drafts.create (both are at-most-once).
 */
export function oauthSenderFor(
  mailboxEmail: string,
  allowed: Set<string>,
  auth: Extract<MailboxAuth, { mode: "oauth" }>,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Sender {
  const mailbox = mailboxEmail.trim().toLowerCase();
  if (!allowed.has(mailbox)) throw new NotAllowedMailbox(mailbox);
  if (env.SENDING_ENABLED !== "true") throw new SendingDisabled();
  // A token row wins over status: an admin-set 'connected' with no token is still not connected.
  if (!auth.refreshTokenEnc || auth.status !== "connected") throw new MailboxNotConnected();
  const enc = auth.refreshTokenEnc;

  /** Refresh phase: every failure here is GmailAuthError/GmailConfigError, pre-Gmail (never ambiguous). */
  /**
   * `missingCode` names the GmailAuthError when Google's answer lacks `needScope`. The reply check
   * passes its own code so that a missing readonly scope is not confused with the refresh's own
   * `insufficient_scope` (gmail.send not granted, which must park the mailbox).
   */
  async function gmailFor(needScope?: string, signal?: AbortSignal, missingCode = "insufficient_scope") {
    let refreshToken: string;
    try {
      refreshToken = decryptToken(enc, tokenAad(auth.mailboxId, mailbox), env);
    } catch (err) {
      if (err instanceof TokenDecryptError) throw new GmailAuthError("token_undecryptable", true);
      throw err;
    }
    const { accessToken, scopes } = await refreshAccessToken(refreshToken, env, fetchImpl, signal);
    // Google's answer is authoritative even when the stored scopes said otherwise.
    if (needScope && !scopes.includes(needScope)) throw new GmailAuthError(missingCode, true);

    const oauth = new google.auth.OAuth2();
    oauth.setCredentials({ access_token: accessToken });
    return google.gmail({ version: "v1", auth: oauth });
  }

  return {
    dryRun: false,
    async send(raw, threadId) {
      const api = await gmailFor();
      try {
        const res = await api.users.messages.send(
          { userId: "me", requestBody: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          SEND_OPTS,
        );
        return { id: res.data.id as string, threadId: res.data.threadId as string };
      } catch (err) {
        // Past the refresh, an error can never be reclassified as a (non-ambiguous) auth error.
        throw sendErrorOf(err);
      }
    },
    async createDraft(raw, threadId) {
      // Connected before gmail.compose was requested: park for reconnect before any decrypt or fetch.
      if (auth.scopes && !auth.scopes.includes(COMPOSE_SCOPE)) throw new GmailAuthError("insufficient_scope", true);
      const api = await gmailFor(COMPOSE_SCOPE);
      try {
        const res = await api.users.drafts.create(
          {
            userId: "me",
            requestBody: { message: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          },
          SEND_OPTS,
        );
        return {
          id: res.data.id as string,
          messageId: res.data.message?.id as string,
          threadId: res.data.message?.threadId as string,
        };
      } catch (err) {
        // Same at-most-once rule as send: a failed drafts.create is never an auth error, never retried.
        throw sendErrorOf(err);
      }
    },
    async sendMime(rfc822, threadId) {
      const api = await gmailFor();
      try {
        const res = await api.users.messages.send(mediaSendParams(rfc822, threadId), SEND_MEDIA_OPTS);
        return { id: res.data.id as string, threadId: res.data.threadId as string };
      } catch (err) {
        throw sendErrorOf(err);
      }
    },
    async createDraftMime(rfc822, threadId) {
      if (auth.scopes && !auth.scopes.includes(COMPOSE_SCOPE)) throw new GmailAuthError("insufficient_scope", true);
      const api = await gmailFor(COMPOSE_SCOPE);
      try {
        const res = await api.users.drafts.create(mediaDraftParams(rfc822, threadId), SEND_MEDIA_OPTS);
        return draftIds(res.data);
      } catch (err) {
        throw sendErrorOf(err);
      }
    },
    async threadReplyState(threadId, aliases, sentIds) {
      // Connected before gmail.readonly was requested: no decrypt, no network.
      if (auth.scopes && !auth.scopes.includes(READONLY_SCOPE)) {
        console.info({ kind: "reply_check", outcome: "insufficient_scope" });
        return "insufficient_scope";
      }
      return boundedReplyCheck(async (signal) => {
        let api: ReturnType<typeof google.gmail>;
        try {
          api = await gmailFor(READONLY_SCOPE, signal, READONLY_MISSING);
        } catch (err) {
          if (!(err instanceof GmailAuthError)) return "error";
          // Only the check's own readonly miss; a refresh lacking gmail.send ("insufficient_scope")
          // is a broken grant like invalid_grant and falls through to "auth" (park for reconnect).
          if (err.oauthError === READONLY_MISSING) return "insufficient_scope";
          // This mailbox's grant is broken: let the engine park it for reconnect (fix round 1).
          return err.mailboxScoped ? { outcome: "auth", oauthError: err.oauthError } : "error";
        }
        return checkThread(api, threadId, mailbox, aliases, signal, sentIds);
      });
    },
  };
}

/** Logs only kind/bytes/threadId; never the raw body or recipients. */
export function dryRunSender(log: (e: object) => void): Sender {
  let n = 0;
  const next = () => `dry_${Date.now().toString(36)}_${++n}`;
  const bytes = (raw: string) => Buffer.from(raw, "base64url").length;
  return {
    dryRun: true,
    async send(raw, threadId) {
      log({ kind: "send", bytes: bytes(raw), threadId });
      return { id: next(), threadId: threadId ?? next() };
    },
    async createDraft(raw, threadId) {
      log({ kind: "draft", bytes: bytes(raw), threadId });
      return { id: next(), messageId: next(), threadId: threadId ?? next() };
    },
    async sendMime(rfc822, threadId) {
      log({ kind: "send", bytes: rfc822.length, threadId, attachments: true });
      return { id: next(), threadId: threadId ?? next() };
    },
    async createDraftMime(rfc822, threadId) {
      log({ kind: "draft", bytes: rfc822.length, threadId, attachments: true });
      return { id: next(), messageId: next(), threadId: threadId ?? next() };
    },
    async threadReplyState() {
      return "none";
    },
  };
}

/**
 * Real Gmail only in production with the kill switch on: SENDING_ENABLED === 'true' AND
 * VERCEL_ENV === 'production'. Previews and local runs always get the dry-run sender, even if
 * SENDING_ENABLED is copied into them (final review Minor 6).
 */
export function liveSendingEnabled(env: Env = process.env): boolean {
  return env.SENDING_ENABLED === "true" && env.VERCEL_ENV === "production";
}

/** Real Gmail only when liveSendingEnabled(env); otherwise dry-run. */
export function senderFromEnv(
  mailboxEmail: string,
  allowed: Set<string>,
  env: Env = process.env,
  auth: MailboxAuth = { mode: "dwd" },
): Sender {
  if (!liveSendingEnabled(env)) return dryRunSender((e) => console.info(e));
  return auth.mode === "oauth"
    ? oauthSenderFor(mailboxEmail, allowed, auth, env)
    : gmailSenderFor(mailboxEmail, allowed, env);
}
