import { google } from "googleapis";

export interface Sender {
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

/** Wraps a Gmail API failure, preserving the HTTP status for classification (Task 10). */
export class GmailSendError extends Error {
  readonly status?: number;
  constructor(message: string, status: number | undefined, cause: unknown) {
    super(message, { cause });
    this.name = "GmailSendError";
    this.status = status;
  }
}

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

const wrap = (err: unknown) =>
  new GmailSendError(err instanceof Error ? err.message : "Gmail request failed", statusOf(err), err);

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

  let gmail: ReturnType<typeof google.gmail> | undefined;
  const client = () => {
    if (!gmail) {
      const b64 = env.GOOGLE_SA_KEY_B64;
      if (!b64) throw new Error("GOOGLE_SA_KEY_B64 is not set");
      const key = JSON.parse(Buffer.from(b64, "base64").toString("utf8")) as {
        client_email: string;
        private_key: string;
      };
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
    async send(raw, threadId) {
      try {
        // retry:false — at-most-once: gaxios must never resend a message that may have reached Gmail.
        const res = await client().users.messages.send(
          { userId: "me", requestBody: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          { retry: false },
        );
        return { id: res.data.id as string, threadId: res.data.threadId as string };
      } catch (err) {
        throw wrap(err);
      }
    },
    async createDraft(raw, threadId) {
      try {
        const res = await client().users.drafts.create(
          {
            userId: "me",
            requestBody: { message: { raw, ...(threadId !== undefined ? { threadId } : {}) } },
          },
          { retry: false },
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

/** Real Gmail only when SENDING_ENABLED === 'true'; otherwise dry-run. */
export function senderFromEnv(mailboxEmail: string, allowed: Set<string>, env: Env = process.env): Sender {
  return env.SENDING_ENABLED === "true"
    ? gmailSenderFor(mailboxEmail, allowed, env)
    : dryRunSender((e) => console.info(e));
}
