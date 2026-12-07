import { google, type gmail_v1 } from "googleapis";
import type { Headers } from "@/lib/sync/classify";
import {
  DWD_SCOPES,
  GmailAuthError,
  GmailConfigError,
  MailboxNotConnected,
  NotAllowedMailbox,
  decodeKey,
  oauthErrorOf,
  statusOf,
  type MailboxAuth,
} from "./client";
import { READ_SCOPE, refreshAccessToken } from "./oauth";
import { TokenDecryptError, decryptToken, tokenAad } from "./token-crypto";

/**
 * Read side of Gmail for the reply/bounce sync (Phase 2). Reads are safe to retry, unlike sends,
 * so googleapis' default retry applies. Errors carry codes only: Gmail error messages can echo
 * addresses and the raw error holds request details.
 */

type Env = Record<string, string | undefined>;

export interface InboundRef {
  id: string;
  threadId: string;
}

export interface InboundMessage extends InboundRef {
  /** Lower-cased header names, first value of each. */
  headers: Headers;
  /** The text/plain body (or tag-stripped html), at most TEXT_CAP characters; '' for metadata reads. */
  text: string;
}

export interface MailboxReader {
  /** Up to `max` refs, newest first; `truncated` when the window held more. */
  list(q: string, max: number): Promise<{ refs: InboundRef[]; truncated: boolean }>;
  metadata(id: string): Promise<InboundMessage>;
  full(id: string): Promise<InboundMessage>;
  /** RFC 822 source, at most RAW_CAP characters (bounce parsing needs only the report parts). */
  raw(id: string): Promise<string>;
}

/**
 * The mailbox's read access is broken (401/403, revoked or narrowed grant, token refresh failed).
 * `mailboxScoped`: only this mailbox (park it); otherwise app-wide (stop the sync run).
 */
export class ReaderAuthError extends Error {
  constructor(
    readonly code: string,
    readonly mailboxScoped: boolean,
  ) {
    super(`Gmail read access failed: ${code}`);
    this.name = "ReaderAuthError";
  }
}

/** Any other read failure. `code` is an HTTP status or a short code, never a message. */
export class ReaderError extends Error {
  constructor(readonly code: string) {
    super(`Gmail read failed: ${code}`);
    this.name = "ReaderError";
  }
}

const TEXT_CAP = 64 * 1024;
const RAW_CAP = 512 * 1024;
const META_HEADERS = [
  "From",
  "To",
  "Subject",
  "Auto-Submitted",
  "X-Autoreply",
  "X-Autorespond",
  "Precedence",
  "X-Failed-Recipients",
];

export function headersOf(payload: gmail_v1.Schema$MessagePart | undefined): Headers {
  const h: Headers = {};
  for (const { name, value } of payload?.headers ?? []) {
    if (!name) continue;
    const key = name.toLowerCase();
    if (!(key in h)) h[key] = value ?? "";
  }
  return h;
}

const decode = (data: string) => Buffer.from(data, "base64url").toString("utf8");

/** First text/plain part (depth-first); else the first text/html part with tags stripped. */
export function textOf(payload: gmail_v1.Schema$MessagePart | undefined): string {
  let html: string | undefined;
  const walk = (p: gmail_v1.Schema$MessagePart | undefined): string | undefined => {
    if (!p) return undefined;
    const type = p.mimeType?.toLowerCase();
    if (type === "text/plain" && p.body?.data) return decode(p.body.data);
    if (type === "text/html" && p.body?.data && html === undefined) html = decode(p.body.data);
    for (const child of p.parts ?? []) {
      const t = walk(child);
      if (t !== undefined) return t;
    }
    return undefined;
  };
  const text =
    walk(payload) ??
    (html === undefined
      ? ""
      : html
          .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
          .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n")
          .replace(/<[^>]+>/g, " ")
          .replace(/&#x([\da-f]{1,6});/gi, (_, h: string) => codePoint(parseInt(h, 16)))
          .replace(/&#(\d{1,7});/g, (_, d: string) => codePoint(Number(d)))
          .replace(/&(?:rsquo|lsquo|apos);/g, "'")
          .replace(/&(?:rdquo|ldquo|quot);/g, '"')
          .replace(/&nbsp;/g, " ")
          .replace(/&gt;/g, ">")
          .replace(/&lt;/g, "<")
          .replace(/&amp;/g, "&"));
  return text.slice(0, TEXT_CAP);
}

/** Per Gmail request: one hung call must not eat the whole sync run (gaxios has no default). */
export const READ_TIMEOUT_MS = 10_000;
/** No gaxios retries either: a timed-out read retried twice would cost ~30 s of a 45 s run. */
const READ_OPTS = { timeout: READ_TIMEOUT_MS, retry: false, retryConfig: { retry: 0, noResponseRetries: 0 } } as const;

function codePoint(n: number): string {
  return Number.isInteger(n) && n > 0 && n <= 0x10ffff && (n < 0xd800 || n > 0xdfff) ? String.fromCodePoint(n) : " ";
}

/** Builds a reader over a lazily obtained Gmail client. `mapAuth` decides what a 401/403 means. */
export function makeReader(api: () => Promise<gmail_v1.Gmail>, mailboxScoped: boolean): MailboxReader {
  const fail = (err: unknown): never => {
    if (err instanceof ReaderAuthError || err instanceof ReaderError || err instanceof GmailConfigError) throw err;
    if (err instanceof GmailAuthError) throw new ReaderAuthError(err.oauthError, err.mailboxScoped);
    const oauth = oauthErrorOf(err);
    if (oauth) throw new ReaderAuthError(oauth, mailboxScoped);
    const e = err as { code?: unknown; name?: unknown };
    const timeoutish = new Set(["AbortError", "TimeoutError", "ETIMEDOUT", "ECONNABORTED"]);
    if (timeoutish.has(String(e?.name)) || timeoutish.has(String(e?.code))) {
      throw new ReaderError("timeout");
    }
    const status = statusOf(err);
    // Token exchanged fine, so a Gmail 401/403 concerns this one mailbox (suspended user, Gmail
    // off, scope revoked), under delegation too. Token-endpoint codes keep the caller's scope.
    if (status === 401 || status === 403) throw new ReaderAuthError(`gmail_${status}`, true);
    throw new ReaderError(status === undefined ? "no_status" : String(status));
  };

  const get = async (id: string, format: "metadata" | "full" | "raw") => {
    try {
      const gmail = await api();
      const res = await gmail.users.messages.get(
        {
          userId: "me",
          id,
          format,
          ...(format === "metadata" ? { metadataHeaders: META_HEADERS } : {}),
        },
        READ_OPTS,
      );
      return res.data;
    } catch (err) {
      return fail(err);
    }
  };

  return {
    async list(q, max) {
      const refs: InboundRef[] = [];
      let pageToken: string | undefined;
      try {
        const gmail = await api();
        do {
          const res = await gmail.users.messages.list(
            {
              userId: "me",
              q,
              maxResults: Math.min(500, max - refs.length),
              ...(pageToken ? { pageToken } : {}),
            },
            READ_OPTS,
          );
          for (const m of res.data.messages ?? []) {
            if (m.id && m.threadId) refs.push({ id: m.id, threadId: m.threadId });
          }
          pageToken = res.data.nextPageToken ?? undefined;
        } while (pageToken && refs.length < max);
      } catch (err) {
        fail(err);
      }
      // Gmail lists newest first: a cut-off list is missing the oldest messages in the window.
      return { refs, truncated: Boolean(pageToken) };
    },
    async metadata(id) {
      const d = await get(id, "metadata");
      return { id, threadId: d.threadId ?? "", headers: headersOf(d.payload), text: "" };
    },
    async full(id) {
      const d = await get(id, "full");
      return { id, threadId: d.threadId ?? "", headers: headersOf(d.payload), text: textOf(d.payload) };
    },
    async raw(id) {
      const d = await get(id, "raw");
      return d.raw ? decode(d.raw).slice(0, RAW_CAP) : "";
    },
  };
}

/** Reader for a mailbox. Same allowlist rule as sending: only admin-registered mailboxes on our domain. */
export function readerFor(
  mailboxEmail: string,
  allowed: Set<string>,
  auth: MailboxAuth,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): MailboxReader {
  const mailbox = mailboxEmail.trim().toLowerCase();
  if (!allowed.has(mailbox)) throw new NotAllowedMailbox(mailbox);

  if (auth.mode === "dwd") {
    let gmail: gmail_v1.Gmail | undefined;
    return makeReader(async () => {
      if (!gmail) {
        const key = decodeKey(env.GOOGLE_SA_KEY_B64);
        const jwt = new google.auth.JWT({
          email: key.client_email,
          key: key.private_key,
          scopes: DWD_SCOPES,
          subject: mailbox,
        });
        gmail = google.gmail({ version: "v1", auth: jwt });
      }
      return gmail;
    }, false);
  }

  if (!auth.refreshTokenEnc || auth.status !== "connected") throw new MailboxNotConnected();
  const enc = auth.refreshTokenEnc;
  let gmail: gmail_v1.Gmail | undefined;
  return makeReader(async () => {
    if (gmail) return gmail;
    let refreshToken: string;
    try {
      refreshToken = decryptToken(enc, tokenAad(auth.mailboxId, mailbox), env);
    } catch (err) {
      if (err instanceof TokenDecryptError) throw new ReaderAuthError("token_undecryptable", true);
      throw err;
    }
    const { accessToken, scopes } = await refreshAccessToken(refreshToken, env, fetchImpl);
    if (!scopes.includes(READ_SCOPE)) throw new ReaderAuthError("read_scope_missing", true);
    const oauth = new google.auth.OAuth2();
    oauth.setCredentials({ access_token: accessToken });
    gmail = google.gmail({ version: "v1", auth: oauth });
    return gmail;
  }, true);
}
