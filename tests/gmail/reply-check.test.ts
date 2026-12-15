import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { randomBytes } from "node:crypto";

const threadsGet = vi.fn();
const JWT = vi.fn();
const gmailFactory = vi.fn(() => ({ users: { threads: { get: threadsGet } } }));

vi.mock("googleapis", () => ({
  google: {
    auth: {
      JWT: function (this: unknown, ...a: unknown[]) { JWT(...a); },
      OAuth2: function (this: { setCredentials: unknown }) { this.setCredentials = vi.fn(); },
    },
    gmail: (...a: unknown[]) => gmailFactory(...(a as [])),
  },
}));

import {
  gmailSenderFor,
  oauthSenderFor,
  dryRunSender,
  classifyThread,
  sentMessageIds,
  type MailboxAuth,
  type ThreadReplyState,
} from "@/lib/gmail/client";
import { encryptToken } from "@/lib/gmail/token-crypto";

const KEY = { client_email: "sa@proj.iam.gserviceaccount.com", private_key: "-----BEGIN PRIVATE KEY-----\nXX\n-----END PRIVATE KEY-----\n" };
const allowed = new Set(["a@vigor.com"]);
const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";

const msg = (from: string, labels: string[]) => ({
  labelIds: labels,
  payload: { headers: [{ name: "From", value: from }] },
});
const sentByUs = msg("Rep <A@Vigor.com>", ["SENT"]);
const thread = (...messages: unknown[]) => ({ data: { messages } });

let info: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.clearAllMocks();
  process.env.GOOGLE_SA_KEY_B64 = Buffer.from(JSON.stringify(KEY)).toString("base64");
  process.env.SENDING_ENABLED = "true";
  info = vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  info.mockRestore();
  delete process.env.GOOGLE_SA_KEY_B64;
  delete process.env.SENDING_ENABLED;
});

describe("classifyThread", () => {
  it("only our SENT messages -> none", () => {
    expect(classifyThread([sentByUs, sentByUs], "a@vigor.com")).toBe("none");
  });
  it("a message from someone else -> reply", () => {
    expect(classifyThread([sentByUs, msg("Pat <pat@acme.com>", ["INBOX"])], "a@vigor.com")).toBe("reply");
  });
  it("a foreign From counts even with the SENT label", () => {
    expect(classifyThread([msg("pat@acme.com", ["SENT"])], "a@vigor.com")).toBe("reply");
  });
  it("our address without the SENT label -> reply", () => {
    expect(classifyThread([msg("a@vigor.com", ["INBOX"])], "a@vigor.com")).toBe("reply");
  });
  it("a sendAs alias with SENT -> none", () => {
    expect(classifyThread([msg("Rep <sales@vigor.com>", ["SENT"])], "a@vigor.com", ["Sales@Vigor.com"])).toBe("none");
    expect(classifyThread([msg("sales@vigor.com", ["SENT"])], "a@vigor.com")).toBe("reply");
  });
  it.each(["MAILER-DAEMON@googlemail.com", "Mail Delivery Subsystem <mailer-daemon@vigor.com>", "postmaster@acme.com"])(
    "%s -> bounce, even next to a human reply",
    (from) => {
      expect(classifyThread([sentByUs, msg(from, ["INBOX"])], "a@vigor.com")).toBe("bounce");
      expect(classifyThread([msg("pat@acme.com", ["INBOX"]), msg(from, ["INBOX"])], "a@vigor.com")).toBe("bounce");
    },
  );
  it("an empty or missing thread -> error (fail closed: only none may proceed)", () => {
    expect(classifyThread([], "a@vigor.com")).toBe("error");
    expect(classifyThread(undefined, "a@vigor.com")).toBe("error");
  });
  it("DRAFT messages are ignored", () => {
    expect(classifyThread([sentByUs, msg("pat@acme.com", ["DRAFT"])], "a@vigor.com")).toBe("none");
    expect(classifyThread([msg("pat@acme.com", ["DRAFT"])], "a@vigor.com")).toBe("error");
  });
  it("the address is the last <...>, so a display name cannot spoof it", () => {
    expect(classifyThread([msg('"Fake <mailer-daemon@x.com>" <pat@acme.com>', ["INBOX"])], "a@vigor.com")).toBe("reply");
    expect(classifyThread([msg('"Rep <pat@acme.com>" <a@vigor.com>', ["SENT"])], "a@vigor.com")).toBe("none");
    expect(classifyThread([msg('"x <a@vigor.com>" <mailer-daemon@x.com>', ["INBOX"])], "a@vigor.com")).toBe("bounce");
  });
});

describe("sentMessageIds (Task 22: the Message-IDs Gmail really used)", () => {
  const withId = (id: string, labels: string[], messageId: string | null, header = "Message-ID") => ({
    id,
    labelIds: labels,
    payload: {
      headers: [
        { name: "From", value: "a@vigor.com" },
        ...(messageId === null ? [] : [{ name: header, value: messageId }]),
      ],
    },
  });

  it("maps each SENT message's Gmail id to its Message-ID header", () => {
    const m = sentMessageIds([
      withId("gm1", ["SENT"], "<CAD-one@mail.gmail.com>"),
      withId("gm2", ["SENT", "INBOX"], "<CAD-two@mail.gmail.com>", "Message-Id"),
    ]);
    expect([...m]).toEqual([
      ["gm1", "<CAD-one@mail.gmail.com>"],
      ["gm2", "<CAD-two@mail.gmail.com>"],
    ]);
  });

  it("skips messages that are not SENT, drafts, have no id, or a missing or malformed header", () => {
    const m = sentMessageIds([
      withId("in", ["INBOX"], "<theirs@acme.example.com>"),
      withId("dr", ["SENT", "DRAFT"], "<draft@mail.gmail.com>"),
      { labelIds: ["SENT"], payload: { headers: [{ name: "Message-ID", value: "<noid@mail.gmail.com>" }] } },
      withId("none", ["SENT"], null),
      withId("bad", ["SENT"], "<a b@mail.gmail.com>"),
      withId("crlf", ["SENT"], "<x@mail.gmail.com>\r\nBcc: y@example.com"),
    ]);
    expect(m.size).toBe(0);
    expect(sentMessageIds(undefined).size).toBe(0);
  });
});

describe("gmailSenderFor (DWD) threadReplyState", () => {
  it("Task 22: on none, fills the caller's map with our SENT messages' real Message-IDs; logs no header values", async () => {
    threadsGet.mockResolvedValue(
      thread(
        { id: "gm1", labelIds: ["SENT"], payload: { headers: [{ name: "From", value: "a@vigor.com" }, { name: "Message-ID", value: "<CAD-SECRET-HDR@mail.gmail.com>" }] } },
      ),
    );
    const ids = new Map<string, string>();
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T", undefined, ids)).resolves.toBe("none");
    expect([...ids]).toEqual([["gm1", "<CAD-SECRET-HDR@mail.gmail.com>"]]);
    expect(JSON.stringify(info.mock.calls)).not.toContain("SECRET");
  });

  it("Task 22: a reply leaves the map empty", async () => {
    threadsGet.mockResolvedValue(
      thread(
        { id: "gm1", labelIds: ["SENT"], payload: { headers: [{ name: "From", value: "a@vigor.com" }, { name: "Message-ID", value: "<CAD-1@mail.gmail.com>" }] } },
        msg("pat@acme.com", ["INBOX"]),
      ),
    );
    const ids = new Map<string, string>();
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T", undefined, ids)).resolves.toBe("reply");
    expect(ids.size).toBe(0);
  });

  it("one threads.get: metadata, From header, 3 s timeout, no retry", async () => {
    threadsGet.mockResolvedValue(thread(sentByUs));
    const s = gmailSenderFor("A@Vigor.com", allowed);
    await expect(s.threadReplyState("T1")).resolves.toBe("none");
    expect(threadsGet).toHaveBeenCalledTimes(1);
    expect(threadsGet).toHaveBeenCalledWith(
      { userId: "me", id: "T1", format: "metadata", metadataHeaders: ["From", "Message-ID"] },
      { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 }, timeout: 3000, signal: expect.any(AbortSignal) },
    );
    expect(JWT).toHaveBeenCalledWith(expect.objectContaining({ scopes: expect.arrayContaining([READONLY]) }));
  });

  it("classifies a foreign reply and a bounce", async () => {
    const s = gmailSenderFor("a@vigor.com", allowed);
    threadsGet.mockResolvedValueOnce(thread(sentByUs, msg("pat@acme.com", ["INBOX"])));
    await expect(s.threadReplyState("T")).resolves.toBe("reply");
    threadsGet.mockResolvedValueOnce(thread(sentByUs, msg("MAILER-DAEMON@googlemail.com", ["INBOX"])));
    await expect(s.threadReplyState("T")).resolves.toBe("bounce");
  });

  it("an alias passed by the caller is ours", async () => {
    threadsGet.mockResolvedValue(thread(msg("sales@vigor.com", ["SENT"])));
    const s = gmailSenderFor("a@vigor.com", allowed);
    await expect(s.threadReplyState("T", ["sales@vigor.com"])).resolves.toBe("none");
  });

  it("404 -> missing", async () => {
    threadsGet.mockRejectedValue(Object.assign(new Error("Requested entity was not found."), { status: 404 }));
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T")).resolves.toBe("missing");
    threadsGet.mockRejectedValue(Object.assign(new Error("nf"), { response: { status: 404 } }));
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T")).resolves.toBe("missing");
  });

  it.each([
    ["timeout", Object.assign(new Error("timeout of 3000ms exceeded"), { code: "ECONNABORTED" })],
    ["500", Object.assign(new Error("boom"), { status: 500 })],
    ["403", Object.assign(new Error("denied"), { status: 403 })],
    ["429", Object.assign(new Error("slow"), { status: 429 })],
    ["plain", new Error("socket hang up")],
  ])("%s -> error, never thrown, one attempt", async (_n, err) => {
    threadsGet.mockRejectedValue(err);
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T")).resolves.toBe("error");
    expect(threadsGet).toHaveBeenCalledTimes(1);
  });

  it("a bad service-account key -> error, no Gmail call", async () => {
    process.env.GOOGLE_SA_KEY_B64 = "%%%";
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T")).resolves.toBe("error");
    expect(threadsGet).not.toHaveBeenCalled();
  });

  it("logs only the outcome: no thread id, address, subject or body", async () => {
    threadsGet.mockResolvedValue(
      thread(msg("Secret Person <secret@acme.com>", ["INBOX"])),
    );
    await gmailSenderFor("a@vigor.com", allowed).threadReplyState("THREAD-SECRET-ID");
    threadsGet.mockRejectedValue(new Error("failed for secret@acme.com THREAD-SECRET-ID"));
    await gmailSenderFor("a@vigor.com", allowed).threadReplyState("THREAD-SECRET-ID");
    const logged = JSON.stringify(info.mock.calls);
    expect(info.mock.calls).toEqual([
      [{ kind: "reply_check", outcome: "reply" }],
      [{ kind: "reply_check", outcome: "error" }],
    ]);
    expect(logged).not.toMatch(/secret|THREAD|vigor|acme/i);
  });
});

describe("oauthSenderFor threadReplyState", () => {
  const encKey = randomBytes(32).toString("base64");
  const env = {
    SENDING_ENABLED: "true",
    GOOGLE_OAUTH_CLIENT_ID: "cid",
    GOOGLE_OAUTH_CLIENT_SECRET: "csecret",
    GMAIL_TOKEN_ENC_KEY: encKey,
  };
  const auth = (over: Partial<Extract<MailboxAuth, { mode: "oauth" }>> = {}) => ({
    mode: "oauth" as const,
    mailboxId: "mb-1",
    status: "connected" as const,
    refreshTokenEnc: encryptToken("RT", "mb-1:a@vigor.com", env),
    ...over,
  });
  const jsonRes = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const fetchWith = (scope: string) =>
    vi.fn(async () => jsonRes(200, { access_token: "AT", scope })) as unknown as typeof fetch & ReturnType<typeof vi.fn>;

  it("stored scopes without readonly -> insufficient_scope with no network call", async () => {
    const f = fetchWith(`${SEND_SCOPE} ${READONLY}`);
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [SEND_SCOPE] }), env, f);
    await expect(s.threadReplyState("T")).resolves.toBe("insufficient_scope");
    expect(f).not.toHaveBeenCalled();
    expect(threadsGet).not.toHaveBeenCalled();
    expect(gmailFactory).not.toHaveBeenCalled();
  });

  it("Google's answer wins: refreshed scope lacks readonly -> insufficient_scope, no threads.get", async () => {
    const f = fetchWith(SEND_SCOPE);
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [SEND_SCOPE, READONLY] }), env, f);
    await expect(s.threadReplyState("T")).resolves.toBe("insufficient_scope");
    expect(threadsGet).not.toHaveBeenCalled();
    expect(info.mock.calls).toEqual([[{ kind: "reply_check", outcome: "insufficient_scope" }]]);
  });

  it("a refresh lacking gmail.send -> auth insufficient_scope (park for reconnect), not insufficient_scope", async () => {
    const f = fetchWith(READONLY);
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [SEND_SCOPE, READONLY] }), env, f);
    await expect(s.threadReplyState("T")).resolves.toEqual({ outcome: "auth", oauthError: "insufficient_scope" });
    expect(threadsGet).not.toHaveBeenCalled();
  });

  it("with readonly: refreshes, then one threads.get with the 3 s no-retry options", async () => {
    threadsGet.mockResolvedValue(thread(sentByUs, msg("pat@acme.com", ["INBOX"])));
    const f = fetchWith(`${SEND_SCOPE} ${READONLY}`);
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [SEND_SCOPE, READONLY] }), env, f);
    await expect(s.threadReplyState("T9")).resolves.toBe("reply");
    expect(f).toHaveBeenCalledTimes(1);
    expect(threadsGet).toHaveBeenCalledTimes(1);
    expect(threadsGet).toHaveBeenCalledWith(
      { userId: "me", id: "T9", format: "metadata", metadataHeaders: ["From", "Message-ID"] },
      { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 }, timeout: 3000, signal: expect.any(AbortSignal) },
    );
  });

  it("unknown stored scopes (null) still work when Google grants readonly", async () => {
    threadsGet.mockResolvedValue(thread(sentByUs));
    const s = oauthSenderFor("a@vigor.com", allowed, auth(), env, fetchWith(`${SEND_SCOPE} ${READONLY}`));
    await expect(s.threadReplyState("T")).resolves.toBe("none");
  });

  it("404 -> missing; threads.get failure -> error", async () => {
    const mk = () => oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [READONLY, SEND_SCOPE] }), env, fetchWith(`${SEND_SCOPE} ${READONLY}`));
    threadsGet.mockRejectedValueOnce(Object.assign(new Error("nf"), { status: 404 }));
    await expect(mk().threadReplyState("T")).resolves.toBe("missing");
    threadsGet.mockRejectedValueOnce(new Error("timeout"));
    await expect(mk().threadReplyState("T")).resolves.toBe("error");
  });

  it.each(["invalid_grant", "admin_policy_enforced"])(
    "a mailbox-scoped refresh failure (%s) -> auth with the code (never thrown), no threads.get",
    async (code) => {
      const f = vi.fn(async () => jsonRes(400, { error: code })) as unknown as typeof fetch;
      const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [READONLY, SEND_SCOPE] }), env, f);
      await expect(s.threadReplyState("T")).resolves.toEqual({ outcome: "auth", oauthError: code });
      expect(threadsGet).not.toHaveBeenCalled();
      // The code is logged; no address, thread id or token.
      expect(info.mock.calls).toEqual([[{ kind: "reply_check", outcome: "auth", oauth_error: code }]]);
    },
  );

  it("an undecryptable stored token -> auth token_undecryptable, no fetch", async () => {
    const f = fetchWith(`${SEND_SCOPE} ${READONLY}`);
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ refreshTokenEnc: "v1.bad.bad.bad", scopes: [READONLY] }), env, f);
    await expect(s.threadReplyState("T")).resolves.toEqual({ outcome: "auth", oauthError: "token_undecryptable" });
    expect(f).not.toHaveBeenCalled();
  });

  it("an app-wide refresh failure (token endpoint 5xx, invalid_client) stays error", async () => {
    for (const res of [() => jsonRes(503, {}), () => jsonRes(401, { error: "invalid_client" })]) {
      const f = vi.fn(async () => res()) as unknown as typeof fetch;
      const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [READONLY, SEND_SCOPE] }), env, f);
      await expect(s.threadReplyState("T")).resolves.toBe("error");
    }
    expect(threadsGet).not.toHaveBeenCalled();
  });

  it("logs only the outcome", async () => {
    threadsGet.mockResolvedValue(thread(msg("secret@acme.com", ["INBOX"])));
    const s = oauthSenderFor("a@vigor.com", allowed, auth({ scopes: [READONLY, SEND_SCOPE] }), env, fetchWith(`${SEND_SCOPE} ${READONLY}`));
    await s.threadReplyState("THREAD-SECRET-ID");
    expect(info.mock.calls).toEqual([[{ kind: "reply_check", outcome: "reply" }]]);
  });
});

describe("overall 3 s deadline", () => {
  afterEach(() => vi.useRealTimers());

  it("OAuth: a hanging token refresh resolves to error at 3 s, aborts the request, calls no threads.get", async () => {
    vi.useFakeTimers();
    const encKey = randomBytes(32).toString("base64");
    const env = { SENDING_ENABLED: "true", GOOGLE_OAUTH_CLIENT_ID: "c", GOOGLE_OAUTH_CLIENT_SECRET: "s", GMAIL_TOKEN_ENC_KEY: encKey };
    let sig: AbortSignal | undefined;
    const hang = vi.fn((_u: unknown, init?: RequestInit) => {
      sig = init?.signal as AbortSignal;
      return new Promise<Response>(() => {});
    }) as unknown as typeof fetch;
    const s = oauthSenderFor(
      "a@vigor.com",
      allowed,
      { mode: "oauth", mailboxId: "mb-1", status: "connected", refreshTokenEnc: encryptToken("RT", "mb-1:a@vigor.com", env), scopes: [READONLY, SEND_SCOPE] },
      env,
      hang,
    );
    let out: ThreadReplyState | undefined;
    void s.threadReplyState("T").then((v) => (out = v));
    await vi.advanceTimersByTimeAsync(2_999);
    expect(out).toBeUndefined();
    await vi.advanceTimersByTimeAsync(2);
    expect(out).toBe("error");
    expect(sig?.aborted).toBe(true);
    expect(threadsGet).not.toHaveBeenCalled();
    expect(info.mock.calls).toEqual([[{ kind: "reply_check", outcome: "error" }]]);
  });

  it("DWD: a hanging threads.get (or token fetch) resolves to error at 3 s and logs only the outcome", async () => {
    vi.useFakeTimers();
    threadsGet.mockImplementation(() => new Promise(() => {}));
    const s = gmailSenderFor("a@vigor.com", allowed);
    let out: ThreadReplyState | undefined;
    void s.threadReplyState("THREAD-SECRET-ID").then((v) => (out = v));
    await vi.advanceTimersByTimeAsync(3_001);
    expect(out).toBe("error");
    expect(info.mock.calls).toEqual([[{ kind: "reply_check", outcome: "error" }]]);
  });

  it("a fast answer clears the timer (no late log or state change)", async () => {
    vi.useFakeTimers();
    threadsGet.mockResolvedValue(thread(sentByUs));
    await expect(gmailSenderFor("a@vigor.com", allowed).threadReplyState("T")).resolves.toBe("none");
    await vi.advanceTimersByTimeAsync(5_000);
    expect(info).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("dryRunSender threadReplyState", () => {
  it("returns none and touches nothing", async () => {
    const log = vi.fn();
    await expect(dryRunSender(log).threadReplyState("T")).resolves.toBe("none");
    expect(log).not.toHaveBeenCalled();
    expect(threadsGet).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
  });
});
