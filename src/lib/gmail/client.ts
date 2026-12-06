import { google } from "googleapis";

export interface Sender {
  /** True when nothing reaches Gmail (dry-run). The engine skips dedupe side effects then (R24). */
  readonly dryRun: boolean;
  send(raw: string, threadId?: string): Promise<{ id: string; threadId: string }>;
  createDraft(
    raw: string,
    threadId?: string,
  ): Promise<{ id: string; messageId: string; threadId: string }>;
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
  constructor(oauthError: string) {
    super(`Gmail OAuth token request failed: ${oauthError}`);
    this.name = "GmailAuthError";
    this.oauthError = oauthError;
  }
}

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

function wrap(err: unknown): GmailSendError | GmailAuthError {
  const oauth = oauthErrorOf(err);
  if (oauth) return new GmailAuthError(oauth);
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

// At-most-once: no gaxios retry, even if a global google.options({ retryConfig }) is set.
const NO_RETRY = { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 } } as const;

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
          NO_RETRY,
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
          NO_RETRY,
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
export function senderFromEnv(mailboxEmail: string, allowed: Set<string>, env: Env = process.env): Sender {
  return liveSendingEnabled(env)
    ? gmailSenderFor(mailboxEmail, allowed, env)
    : dryRunSender((e) => console.info(e));
}
