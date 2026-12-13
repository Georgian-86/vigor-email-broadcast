import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const send = vi.fn();
const draftsCreate = vi.fn();
const JWT = vi.fn();
const OAuth2 = vi.fn();
const setCredentials = vi.fn();
const gmailFactory = vi.fn(() => ({
  users: { messages: { send }, drafts: { create: draftsCreate } },
}));

vi.mock("googleapis", () => ({
  google: {
    auth: {
      JWT: function (this: unknown, ...a: unknown[]) { JWT(...a); },
      OAuth2: function (this: { setCredentials: unknown }, ...a: unknown[]) {
        OAuth2(...a);
        this.setCredentials = setCredentials;
      },
    },
    gmail: (...a: unknown[]) => gmailFactory(...(a as [])),
  },
}));

import {
  gmailSenderFor,
  dryRunSender,
  senderFromEnv,
  liveSendingEnabled,
  NotAllowedMailbox,
  GmailSendError,
  GmailConfigError,
  GmailAuthError,
  SendingDisabled,
  MailboxNotConnected,
  oauthSenderFor,
  type MailboxAuth,
} from "@/lib/gmail/client";
import { encryptToken } from "@/lib/gmail/token-crypto";
import { randomBytes } from "node:crypto";

const KEY = { client_email: "sa@proj.iam.gserviceaccount.com", private_key: "-----BEGIN PRIVATE KEY-----\nXX\n-----END PRIVATE KEY-----\n" };
const KEY_B64 = Buffer.from(JSON.stringify(KEY)).toString("base64");
const NO_RETRY = { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 } };
// Review C1: send and draft calls are bounded well below the 25 s gap; still no retry.
const SEND_OPTS = { ...NO_RETRY, timeout: 20_000 };
const allowed = new Set(["a@vigor.com"]);

beforeEach(() => {
  vi.clearAllMocks();
  process.env.GOOGLE_SA_KEY_B64 = KEY_B64;
  process.env.SENDING_ENABLED = "true";
});
afterEach(() => {
  delete process.env.GOOGLE_SA_KEY_B64;
  delete process.env.SENDING_ENABLED;
  delete process.env.VERCEL_ENV;
});

describe("gmailSenderFor", () => {
  it("throws NotAllowedMailbox before decoding credentials or touching the network", () => {
    process.env.GOOGLE_SA_KEY_B64 = "%%%not-base64-json%%%";
    expect(() => gmailSenderFor("x@evil.com", allowed)).toThrow(NotAllowedMailbox);
    expect(JWT).not.toHaveBeenCalled();
    expect(gmailFactory).not.toHaveBeenCalled();
  });

  it("lowercases the email before checking allowed, and impersonates it", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    const s = gmailSenderFor("A@Vigor.COM", allowed);
    await s.send("RAW");
    expect(JWT).toHaveBeenCalledWith({
      email: KEY.client_email,
      key: KEY.private_key,
      scopes: [
        "https://www.googleapis.com/auth/gmail.compose",
        "https://www.googleapis.com/auth/gmail.readonly",
      ],
      subject: "a@vigor.com",
    });
  });

  it("does not decode the key at construction time", () => {
    process.env.GOOGLE_SA_KEY_B64 = "";
    expect(() => gmailSenderFor("a@vigor.com", allowed)).not.toThrow();
  });

  it("send calls users.messages.send with raw + threadId and retry disabled", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    const out = await gmailSenderFor("a@vigor.com", allowed).send("RAW", "thr");
    expect(send).toHaveBeenCalledTimes(1);
    const [params, opts] = send.mock.calls[0];
    expect(params).toEqual({ userId: "me", requestBody: { raw: "RAW", threadId: "thr" } });
    expect(opts).toEqual(SEND_OPTS);
    expect(out).toEqual({ id: "m1", threadId: "t1" });
  });

  it("omits threadId when undefined", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    await gmailSenderFor("a@vigor.com", allowed).send("RAW");
    const [params] = send.mock.calls[0];
    expect(params.requestBody).toEqual({ raw: "RAW" });
    expect("threadId" in params.requestBody).toBe(false);
  });

  it("createDraft returns ids and omits undefined threadId", async () => {
    draftsCreate.mockResolvedValue({ data: { id: "d1", message: { id: "m9", threadId: "t9" } } });
    const out = await gmailSenderFor("a@vigor.com", allowed).createDraft("RAW");
    expect(draftsCreate.mock.calls[0][1]).toEqual(SEND_OPTS);
    expect(draftsCreate.mock.calls[0][0]).toEqual({
      userId: "me",
      requestBody: { message: { raw: "RAW" } },
    });
    expect(out).toEqual({ id: "d1", messageId: "m9", threadId: "t9" });
    await gmailSenderFor("a@vigor.com", allowed).createDraft("RAW", "thr");
    expect(draftsCreate.mock.calls[1][0].requestBody).toEqual({ message: { raw: "RAW", threadId: "thr" } });
  });

  it("wraps send failures in GmailSendError preserving status, without retrying", async () => {
    const err = Object.assign(new Error("Rate Limit Exceeded"), { code: 429, status: 429 });
    send.mockRejectedValue(err);
    const p = gmailSenderFor("a@vigor.com", allowed).send("RAW");
    await expect(p).rejects.toBeInstanceOf(GmailSendError);
    await expect(
      gmailSenderFor("a@vigor.com", allowed).send("RAW"),
    ).rejects.toMatchObject({ status: 429, message: "Rate Limit Exceeded" });
    expect(send).toHaveBeenCalledTimes(2); // one call per send, no internal retry
  });

  it("a request timeout is a GmailSendError with no status (ambiguous: the engine marks it unknown, never retries)", async () => {
    const { classifySendError } = await import("@/lib/engine/tick");
    send.mockRejectedValue(Object.assign(new Error("timeout of 20000ms exceeded"), { code: "ECONNABORTED" }));
    const err = await gmailSenderFor("a@vigor.com", allowed).send("RAW").catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
    expect(err.status).toBeUndefined();
    expect(classifySendError(err)).toEqual({ kind: "ambiguous", code: "no_status" });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("reads the status from numeric err.code when err.status is absent", async () => {
    send.mockRejectedValue(Object.assign(new Error("nope"), { code: 403 }));
    await expect(gmailSenderFor("a@vigor.com", allowed).send("R")).rejects.toMatchObject({ status: 403 });
  });

  it("leaves status undefined for network errors (code is a string)", async () => {
    send.mockRejectedValue(Object.assign(new Error("reset"), { code: "ECONNRESET" }));
    await expect(gmailSenderFor("a@vigor.com", allowed).send("R")).rejects.toMatchObject({ status: undefined });
  });
});

describe("OAuth token-endpoint failures (nothing was sent)", () => {
  const tokenErr = (error: string, status = 400) =>
    Object.assign(new Error(`${error}: some description`), {
      status,
      response: { status, data: { error, error_description: "Client is unauthorized" } },
      config: { url: "https://oauth2.googleapis.com/token", data: "assertion=SECRET" },
    });

  it.each(["invalid_grant", "unauthorized_client", "access_denied", "invalid_client"])(
    "%s from the token endpoint becomes GmailAuthError, not GmailSendError",
    async (code) => {
      send.mockRejectedValue(tokenErr(code));
      const err = await gmailSenderFor("a@vigor.com", allowed).send("R").catch((e) => e);
      expect(err).toBeInstanceOf(GmailAuthError);
      expect(err).not.toBeInstanceOf(GmailSendError);
      expect(err.oauthError).toBe(code);
      expect(JSON.stringify(err)).not.toContain("SECRET");
      expect(err.cause).toBeUndefined();
    },
  );

  it("a string response.data.error alone is enough (createDraft too)", async () => {
    draftsCreate.mockRejectedValue(
      Object.assign(new Error("x"), { status: 401, response: { status: 401, data: { error: "unauthorized_client" } } }),
    );
    await expect(gmailSenderFor("a@vigor.com", allowed).createDraft("R")).rejects.toBeInstanceOf(GmailAuthError);
  });

  it("a network error on the token endpoint is GmailAuthError (the send was never made)", async () => {
    send.mockRejectedValue(
      Object.assign(new Error("reset"), { code: "ECONNRESET", config: { url: new URL("https://oauth2.googleapis.com/token") } }),
    );
    const err = await gmailSenderFor("a@vigor.com", allowed).send("R").catch((e) => e);
    expect(err).toBeInstanceOf(GmailAuthError);
    expect(err.oauthError).toBe("token_endpoint");
  });

  it("a Gmail API 400 (object error body, gmail URL) stays GmailSendError", async () => {
    send.mockRejectedValue(
      Object.assign(new Error("bad"), {
        status: 400,
        response: { status: 400, data: { error: { code: 400, errors: [{ reason: "invalidArgument" }] } } },
        config: { url: "https://gmail.googleapis.com/gmail/v1/users/me/messages/send" },
      }),
    );
    await expect(gmailSenderFor("a@vigor.com", allowed).send("R")).rejects.toMatchObject({
      name: "GmailSendError",
      status: 400,
      reason: "invalidArgument",
    });
  });
});

describe("dryRun flag (R24)", () => {
  it("is false on the Gmail sender and true on the dry-run sender", () => {
    expect(gmailSenderFor("a@vigor.com", allowed).dryRun).toBe(false);
    expect(dryRunSender(() => undefined).dryRun).toBe(true);
    delete process.env.SENDING_ENABLED;
    expect(senderFromEnv("a@vigor.com", allowed).dryRun).toBe(true);
  });
});

describe("kill switch", () => {
  it.each([undefined, "false", "TRUE", "1", ""])("gmailSenderFor throws SendingDisabled when SENDING_ENABLED=%j", (v) => {
    if (v === undefined) delete process.env.SENDING_ENABLED;
    else process.env.SENDING_ENABLED = v;
    process.env.GOOGLE_SA_KEY_B64 = "%%%bad%%%"; // must throw before any decode
    expect(() => gmailSenderFor("a@vigor.com", allowed)).toThrow(SendingDisabled);
    expect(JWT).not.toHaveBeenCalled();
  });
  it("proceeds when SENDING_ENABLED === 'true'", () => {
    expect(() => gmailSenderFor("a@vigor.com", allowed)).not.toThrow();
  });
});

describe("error hygiene", () => {
  it("does not leak raw MIME, recipient or subject through the wrapped error", async () => {
    const raw = Buffer.from("To: victim@example.com\r\nSubject: Secret subj\r\n\r\nbody").toString("base64url");
    const gaxiosLike = Object.assign(new Error("Backend Error"), {
      code: 500,
      status: 500,
      config: { data: { raw }, body: raw },
      response: { status: 500, config: { data: { raw } }, data: { error: { errors: [{ reason: "backendError" }] } } },
    });
    send.mockRejectedValue(gaxiosLike);
    const err = await gmailSenderFor("a@vigor.com", allowed).send(raw).catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
    expect(err.status).toBe(500);
    expect(err.reason).toBe("backendError");
    const dump = [JSON.stringify(err), String(err), err.stack, JSON.stringify(err.cause), String(err.cause)].join("|");
    for (const secret of [raw, "victim@example.com", "Secret subj"]) expect(dump).not.toContain(secret);
    expect(err.cause).not.toBe(gaxiosLike);
  });
});

describe("config errors", () => {
  it("throws GmailConfigError (not GmailSendError) when the key is missing, without calling Gmail", async () => {
    process.env.GOOGLE_SA_KEY_B64 = "";
    const err = await gmailSenderFor("a@vigor.com", allowed).send("R").catch((e) => e);
    expect(err).toBeInstanceOf(GmailConfigError);
    expect(err).not.toBeInstanceOf(GmailSendError);
    expect(send).not.toHaveBeenCalled();
  });
  it("uses a fixed message for invalid JSON and never echoes key bytes", async () => {
    process.env.GOOGLE_SA_KEY_B64 = Buffer.from("SUPERSECRET{not json").toString("base64");
    const err = await gmailSenderFor("a@vigor.com", allowed).send("R").catch((e) => e);
    expect(err).toBeInstanceOf(GmailConfigError);
    expect(err.message).toBe("GOOGLE_SA_KEY_B64 is not valid base64 JSON");
    expect(JSON.stringify(err) + String(err) + err.stack + String(err.cause)).not.toContain("SUPERSECRET");
  });
  it.each([
    [{ client_email: "", private_key: "k" }],
    [{ client_email: "e@x", private_key: "" }],
    [{ client_email: "e@x" }],
    [{ client_email: 5, private_key: "k" }],
    [[]],
  ])("rejects a key missing client_email/private_key: %j", async (k) => {
    process.env.GOOGLE_SA_KEY_B64 = Buffer.from(JSON.stringify(k)).toString("base64");
    await expect(gmailSenderFor("a@vigor.com", allowed).send("R")).rejects.toBeInstanceOf(GmailConfigError);
    expect(send).not.toHaveBeenCalled();
  });
  it("applies to createDraft too", async () => {
    process.env.GOOGLE_SA_KEY_B64 = "";
    await expect(gmailSenderFor("a@vigor.com", allowed).createDraft("R")).rejects.toBeInstanceOf(GmailConfigError);
  });
});

describe("dryRunSender", () => {
  it("logs kind/bytes/threadId only, never body or recipients, and returns dry_ ids", async () => {
    const log = vi.fn();
    const s = dryRunSender(log);
    const raw = Buffer.from("To: secret@example.com\r\n\r\nhello").toString("base64url");
    const a = await s.send(raw, "thr");
    const b = await s.createDraft(raw);
    expect(a.id).toMatch(/^dry_/);
    expect(a.threadId).toBe("thr");
    expect(b.id).toMatch(/^dry_/);
    expect(b.messageId).toMatch(/^dry_/);
    expect(b.threadId).toMatch(/^dry_/);
    expect(log).toHaveBeenNthCalledWith(1, { kind: "send", bytes: Buffer.from(raw, "base64url").length, threadId: "thr" });
    expect(log).toHaveBeenNthCalledWith(2, { kind: "draft", bytes: Buffer.from(raw, "base64url").length, threadId: undefined });
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).not.toContain("secret@example.com");
    expect(logged).not.toContain(raw);
  });
});

describe("senderFromEnv", () => {
  it("is a dry-run sender unless SENDING_ENABLED === 'true'", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    for (const v of [undefined, "false", "TRUE", "1", ""]) {
      if (v === undefined) delete process.env.SENDING_ENABLED;
      else process.env.SENDING_ENABLED = v;
      const out = await senderFromEnv("a@vigor.com", allowed).send("UkFX");
      expect(out.id).toMatch(/^dry_/);
    }
    expect(send).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalled();
    info.mockRestore();
  });

  it("is the Gmail sender when SENDING_ENABLED === 'true' and VERCEL_ENV === 'production'", async () => {
    process.env.SENDING_ENABLED = "true";
    process.env.VERCEL_ENV = "production";
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    const out = await senderFromEnv("a@vigor.com", allowed).send("RAW");
    expect(out).toEqual({ id: "m1", threadId: "t1" });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it.each([undefined, "preview", "development", "Production"])(
    "is a dry-run sender outside production even with SENDING_ENABLED=true (VERCEL_ENV=%j)",
    async (vercelEnv) => {
      const info = vi.spyOn(console, "info").mockImplementation(() => {});
      process.env.SENDING_ENABLED = "true";
      if (vercelEnv === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = vercelEnv;
      const s = senderFromEnv("a@vigor.com", allowed);
      expect(s.dryRun).toBe(true);
      expect((await s.send("UkFX")).id).toMatch(/^dry_/);
      expect(send).not.toHaveBeenCalled();
      expect(JWT).not.toHaveBeenCalled();
      info.mockRestore();
    },
  );

  it("still enforces the allowlist when sending is enabled", () => {
    process.env.SENDING_ENABLED = "true";
    process.env.VERCEL_ENV = "production";
    expect(() => senderFromEnv("x@evil.com", allowed)).toThrow(NotAllowedMailbox);
  });

  it("liveSendingEnabled needs both switches, exactly", () => {
    expect(liveSendingEnabled({ SENDING_ENABLED: "true", VERCEL_ENV: "production" })).toBe(true);
    expect(liveSendingEnabled({ SENDING_ENABLED: "true" })).toBe(false);
    expect(liveSendingEnabled({ SENDING_ENABLED: "true", VERCEL_ENV: "preview" })).toBe(false);
    expect(liveSendingEnabled({ SENDING_ENABLED: "TRUE", VERCEL_ENV: "production" })).toBe(false);
    expect(liveSendingEnabled({ VERCEL_ENV: "production" })).toBe(false);
  });
});

describe("oauthSenderFor", () => {
  const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
  const encKey = randomBytes(32).toString("base64");
  const env = {
    SENDING_ENABLED: "true",
    GOOGLE_OAUTH_CLIENT_ID: "cid",
    GOOGLE_OAUTH_CLIENT_SECRET: "csecret",
    GMAIL_TOKEN_ENC_KEY: encKey,
  };
  const oauthAuth = (over: Partial<Extract<MailboxAuth, { mode: "oauth" }>> = {}) => ({
    mode: "oauth" as const,
    mailboxId: "mb-1",
    status: "connected" as const,
    refreshTokenEnc: encryptToken("RT-SECRET", "mb-1:a@vigor.com", env),
    ...over,
  });
  const jsonRes = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const okFetch = () => vi.fn(async () => jsonRes(200, { access_token: "AT-SECRET", scope: `openid email ${SEND_SCOPE}` }));
  const asFetch = (f: unknown) => f as typeof fetch;

  it("refreshes, then sends with an access-token-only client and NO_RETRY", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    const f = okFetch();
    const s = oauthSenderFor("A@Vigor.com", allowed, oauthAuth(), env, asFetch(f));
    expect(s.dryRun).toBe(false);
    await expect(s.send("RAW", "T")).resolves.toEqual({ id: "m1", threadId: "t1" });
    expect(new URLSearchParams((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).get("refresh_token")).toBe("RT-SECRET");
    expect(OAuth2).toHaveBeenCalledWith();
    expect(setCredentials).toHaveBeenCalledTimes(1);
    expect(setCredentials).toHaveBeenCalledWith({ access_token: "AT-SECRET" });
    expect(send).toHaveBeenCalledWith(
      { userId: "me", requestBody: { raw: "RAW", threadId: "T" } },
      SEND_OPTS,
    );
    expect(JWT).not.toHaveBeenCalled();
  });

  it.each([
    ["invalid_grant", 400, true],
    ["admin_policy_enforced", 400, true],
    ["invalid_client", 401, false],
  ])("refresh %s -> GmailAuthError mailboxScoped=%s and messages.send never called", async (code, status, scoped) => {
    const f = vi.fn(async () => jsonRes(status, { error: code }));
    const s = oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(f));
    const err = await s.send("RAW").catch((e) => e);
    expect(err).toBeInstanceOf(GmailAuthError);
    expect(err.oauthError).toBe(code);
    expect(err.mailboxScoped).toBe(scoped);
    expect(send).not.toHaveBeenCalled();
  });

  it("granted scopes without gmail.send -> insufficient_scope, mailbox-scoped, no send", async () => {
    const f = vi.fn(async () => jsonRes(200, { access_token: "AT", scope: "openid email" }));
    const s = oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(f));
    const err = await s.send("RAW").catch((e) => e);
    expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "insufficient_scope", mailboxScoped: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("503 / network error from the token endpoint -> token_endpoint, app-scoped, no send", async () => {
    for (const f of [vi.fn(async () => jsonRes(503, {})), vi.fn(async () => { throw new TypeError("fetch failed"); })]) {
      const s = oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(f));
      const err = await s.send("RAW").catch((e) => e);
      expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "token_endpoint", mailboxScoped: false });
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("undecryptable token (wrong key or tampered) -> token_undecryptable, mailbox-scoped, no fetch", async () => {
    const f = okFetch();
    const bad = oauthAuth({ refreshTokenEnc: encryptToken("RT", "other-mb:a@vigor.com", env) });
    const err = await oauthSenderFor("a@vigor.com", allowed, bad, env, asFetch(f)).send("RAW").catch((e) => e);
    expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "token_undecryptable", mailboxScoped: true });
    expect(f).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("malformed GMAIL_TOKEN_ENC_KEY or missing client secret -> GmailConfigError", async () => {
    const e1 = await oauthSenderFor("a@vigor.com", allowed, oauthAuth(), { ...env, GMAIL_TOKEN_ENC_KEY: "short" }, asFetch(okFetch())).send("RAW").catch((e) => e);
    expect(e1).toBeInstanceOf(GmailConfigError);
    const e2 = await oauthSenderFor("a@vigor.com", allowed, oauthAuth(), { ...env, GOOGLE_OAUTH_CLIENT_SECRET: undefined }, asFetch(okFetch())).send("RAW").catch((e) => e);
    expect(e2).toBeInstanceOf(GmailConfigError);
    expect(send).not.toHaveBeenCalled();
  });

  it("Gmail 500 after a successful refresh -> GmailSendError (ambiguous path), one send attempt", async () => {
    send.mockRejectedValue(Object.assign(new Error("backend"), { code: 500, response: { status: 500 } }));
    const s = oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(okFetch()));
    const err = await s.send("RAW").catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
    expect(err.status).toBe(500);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("access token and refresh token never appear in thrown errors", async () => {
    send.mockRejectedValue(Object.assign(new Error("backend"), { code: 500, config: { headers: { Authorization: "Bearer AT-SECRET" } } }));
    const err = await oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(okFetch())).send("RAW").catch((e) => e);
    const dump = JSON.stringify([err.message, err.cause, err.stack]);
    expect(dump).not.toContain("AT-SECRET");
    expect(dump).not.toContain("RT-SECRET");
  });

  it("not in allowed -> NotAllowedMailbox before any decrypt", () => {
    expect(() => oauthSenderFor("x@evil.com", allowed, oauthAuth(), { ...env, GMAIL_TOKEN_ENC_KEY: "broken" })).toThrow(NotAllowedMailbox);
  });

  it("disallowed mailbox with sending off -> NotAllowedMailbox, and no fetch is ever made", async () => {
    const f = okFetch();
    const globalFetch = vi.spyOn(globalThis, "fetch");
    try {
      const off = { ...env, SENDING_ENABLED: undefined };
      expect(() => oauthSenderFor("x@evil.com", allowed, oauthAuth(), off, asFetch(f))).toThrow(NotAllowedMailbox);
      expect(f).not.toHaveBeenCalled();
      expect(globalFetch).not.toHaveBeenCalled();
    } finally {
      globalFetch.mockRestore();
    }
  });

  it("an OAuth-shaped error thrown by messages.send is a GmailSendError, never an auth error (at-most-once)", async () => {
    send.mockRejectedValue(Object.assign(new Error("boom"), { response: { data: { error: "invalid_grant" } } }));
    const s = oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(okFetch()));
    const err = await s.send("RAW").catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
    expect(err).not.toBeInstanceOf(GmailAuthError);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("a token-endpoint-URL error thrown by messages.send is also a GmailSendError", async () => {
    send.mockRejectedValue(Object.assign(new Error("boom"), { config: { url: "https://oauth2.googleapis.com/token" } }));
    const err = await oauthSenderFor("a@vigor.com", allowed, oauthAuth(), env, asFetch(okFetch())).send("RAW").catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
  });

  it("SENDING_ENABLED off -> SendingDisabled", () => {
    expect(() => oauthSenderFor("a@vigor.com", allowed, oauthAuth(), { ...env, SENDING_ENABLED: "false" })).toThrow(SendingDisabled);
  });

  it("no token row -> MailboxNotConnected even when status says connected", () => {
    expect(() => oauthSenderFor("a@vigor.com", allowed, oauthAuth({ refreshTokenEnc: null }), env)).toThrow(MailboxNotConnected);
  });

  it.each(["needs_reconnect", null] as const)("status %s -> MailboxNotConnected", (status) => {
    expect(() => oauthSenderFor("a@vigor.com", allowed, oauthAuth({ status }), env)).toThrow(MailboxNotConnected);
  });

  describe("createDraft (gmail.compose)", () => {
    const COMPOSE_SCOPE = "https://www.googleapis.com/auth/gmail.compose";
    const composeAuth = (over: Partial<Extract<MailboxAuth, { mode: "oauth" }>> = {}) =>
      oauthAuth({ scopes: ["openid", "email", SEND_SCOPE, COMPOSE_SCOPE], ...over });
    const composeFetch = () =>
      vi.fn(async () => jsonRes(200, { access_token: "AT-SECRET", scope: `openid email ${SEND_SCOPE} ${COMPOSE_SCOPE}` }));

    it("refreshes, then calls drafts.create once with an access-token-only client and NO_RETRY", async () => {
      draftsCreate.mockResolvedValue({ data: { id: "d1", message: { id: "m9", threadId: "t9" } } });
      const f = composeFetch();
      const s = oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(f));
      await expect(s.createDraft("RAW", "T")).resolves.toEqual({ id: "d1", messageId: "m9", threadId: "t9" });
      expect(f).toHaveBeenCalledTimes(1);
      expect(setCredentials).toHaveBeenCalledWith({ access_token: "AT-SECRET" });
      expect(draftsCreate).toHaveBeenCalledTimes(1);
      expect(draftsCreate).toHaveBeenCalledWith(
        { userId: "me", requestBody: { message: { raw: "RAW", threadId: "T" } } },
        SEND_OPTS,
      );
      expect(send).not.toHaveBeenCalled();
      expect(JWT).not.toHaveBeenCalled();
    });

    it("stored scopes without gmail.compose -> insufficient_scope, mailbox-scoped, before any decrypt or fetch", async () => {
      const f = composeFetch();
      const auth = oauthAuth({ scopes: ["openid", "email", SEND_SCOPE] });
      const err = await oauthSenderFor("a@vigor.com", allowed, auth, env, asFetch(f)).createDraft("RAW").catch((e) => e);
      expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "insufficient_scope", mailboxScoped: true });
      expect(f).not.toHaveBeenCalled();
      expect(draftsCreate).not.toHaveBeenCalled();
    });

    it("refreshed grant without gmail.compose -> insufficient_scope, mailbox-scoped, drafts.create never called", async () => {
      const err = await oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(okFetch())).createDraft("RAW").catch((e) => e);
      expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "insufficient_scope", mailboxScoped: true });
      expect(draftsCreate).not.toHaveBeenCalled();
    });

    it("send-mode messages keep working on a mailbox connected without gmail.compose", async () => {
      send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
      const auth = oauthAuth({ scopes: ["openid", "email", SEND_SCOPE] });
      await expect(oauthSenderFor("a@vigor.com", allowed, auth, env, asFetch(okFetch())).send("RAW")).resolves.toEqual({ id: "m1", threadId: "t1" });
    });

    it.each([
      ["invalid_grant", 400, true],
      ["invalid_client", 401, false],
    ])("refresh %s -> GmailAuthError mailboxScoped=%s and drafts.create never called", async (code, status, scoped) => {
      const f = vi.fn(async () => jsonRes(status, { error: code }));
      const err = await oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(f)).createDraft("RAW").catch((e) => e);
      expect(err).toMatchObject({ name: "GmailAuthError", oauthError: code, mailboxScoped: scoped });
      expect(draftsCreate).not.toHaveBeenCalled();
    });

    it("undecryptable token -> token_undecryptable, mailbox-scoped, no fetch", async () => {
      const f = composeFetch();
      const bad = composeAuth({ refreshTokenEnc: encryptToken("RT", "other-mb:a@vigor.com", env) });
      const err = await oauthSenderFor("a@vigor.com", allowed, bad, env, asFetch(f)).createDraft("RAW").catch((e) => e);
      expect(err).toMatchObject({ name: "GmailAuthError", oauthError: "token_undecryptable", mailboxScoped: true });
      expect(f).not.toHaveBeenCalled();
    });

    it("drafts.create 500 -> GmailSendError (ambiguous path), one attempt", async () => {
      draftsCreate.mockRejectedValue(Object.assign(new Error("backend"), { code: 500, response: { status: 500 } }));
      const err = await oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(composeFetch())).createDraft("RAW").catch((e) => e);
      expect(err).toBeInstanceOf(GmailSendError);
      expect(err.status).toBe(500);
      expect(draftsCreate).toHaveBeenCalledTimes(1);
    });

    it("an OAuth-shaped error thrown by drafts.create is a GmailSendError, never an auth error", async () => {
      draftsCreate.mockRejectedValue(Object.assign(new Error("boom"), { response: { data: { error: "invalid_grant" } } }));
      const err = await oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(composeFetch())).createDraft("RAW").catch((e) => e);
      expect(err).toBeInstanceOf(GmailSendError);
      expect(err).not.toBeInstanceOf(GmailAuthError);
      expect(draftsCreate).toHaveBeenCalledTimes(1);
    });

    it("access token and refresh token never appear in draft errors", async () => {
      draftsCreate.mockRejectedValue(Object.assign(new Error("backend"), { code: 500, config: { headers: { Authorization: "Bearer AT-SECRET" } } }));
      const err = await oauthSenderFor("a@vigor.com", allowed, composeAuth(), env, asFetch(composeFetch())).createDraft("RAW").catch((e) => e);
      const dump = JSON.stringify([err.message, err.cause, err.stack]);
      expect(dump).not.toContain("AT-SECRET");
      expect(dump).not.toContain("RT-SECRET");
    });
  });
});

describe("senderFromEnv with oauth auth", () => {
  it("is dry-run outside production, even for an unconnected oauth mailbox", () => {
    const s = senderFromEnv("a@vigor.com", allowed, { SENDING_ENABLED: "true" }, {
      mode: "oauth", mailboxId: "mb-1", status: null, refreshTokenEnc: null,
    });
    expect(s.dryRun).toBe(true);
  });

  it("in production dispatches to the oauth sender", () => {
    expect(() =>
      senderFromEnv("a@vigor.com", allowed, { SENDING_ENABLED: "true", VERCEL_ENV: "production" }, {
        mode: "oauth", mailboxId: "mb-1", status: null, refreshTokenEnc: null,
      }),
    ).toThrow(MailboxNotConnected);
  });

  it("DWD stays the default", () => {
    expect(senderFromEnv("a@vigor.com", allowed, { SENDING_ENABLED: "true", VERCEL_ENV: "production" }).dryRun).toBe(false);
  });

  it("GmailAuthError defaults mailboxScoped=false", () => {
    expect(new GmailAuthError("invalid_grant").mailboxScoped).toBe(false);
  });
});

describe("media upload path for messages with attachments (Task 14)", () => {
  // uploadType=multipart (one request), message/rfc822 body, NO_RETRY, 30 s timeout. No resumable upload.
  const MEDIA_OPTS = { ...NO_RETRY, timeout: 30_000 };
  const RFC822 = Buffer.from("From: a@vigor.com\r\nTo: b@example.com\r\nSubject: s\r\n\r\nhi\r\n");
  const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
  const COMPOSE_SCOPE = "https://www.googleapis.com/auth/gmail.compose";
  const encKey = randomBytes(32).toString("base64");
  const env = { SENDING_ENABLED: "true", GOOGLE_OAUTH_CLIENT_ID: "cid", GOOGLE_OAUTH_CLIENT_SECRET: "cs", GMAIL_TOKEN_ENC_KEY: encKey };
  const auth = {
    mode: "oauth" as const,
    mailboxId: "mb-1",
    status: "connected" as const,
    refreshTokenEnc: encryptToken("RT", "mb-1:a@vigor.com", env),
    scopes: [SEND_SCOPE, COMPOSE_SCOPE],
  };
  const okFetch = () =>
    (async () =>
      new Response(JSON.stringify({ access_token: "AT", scope: `${SEND_SCOPE} ${COMPOSE_SCOPE}` }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

  const bodyOf = async (call: unknown[]) => {
    const media = (call[0] as { media: { mimeType: string; body: AsyncIterable<Buffer> } }).media;
    const chunks: Buffer[] = [];
    for await (const c of media.body) chunks.push(Buffer.from(c));
    return { mimeType: media.mimeType, bytes: Buffer.concat(chunks) };
  };

  it("DWD sendMime: messages.send with media message/rfc822, a JSON part, NO_RETRY and the 30 s timeout", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    const s = gmailSenderFor("a@vigor.com", allowed);
    await expect(s.sendMime(RFC822)).resolves.toEqual({ id: "m1", threadId: "t1" });
    expect(send).toHaveBeenCalledTimes(1);
    const [params, opts] = send.mock.calls[0];
    expect(params).toMatchObject({ userId: "me", requestBody: {} });
    expect(params).not.toHaveProperty("requestBody.raw");
    expect(opts).toEqual(MEDIA_OPTS);
    expect(await bodyOf(send.mock.calls[0])).toEqual({ mimeType: "message/rfc822", bytes: RFC822 });
  });

  it("DWD createDraftMime: drafts.create with media and threadId in the JSON part", async () => {
    draftsCreate.mockResolvedValue({ data: { id: "d1", message: { id: "m9", threadId: "t9" } } });
    const s = gmailSenderFor("a@vigor.com", allowed);
    await expect(s.createDraftMime(RFC822, "T")).resolves.toEqual({ id: "d1", messageId: "m9", threadId: "t9" });
    const [params, opts] = draftsCreate.mock.calls[0];
    expect(params).toMatchObject({ userId: "me", requestBody: { message: { threadId: "T" } } });
    expect(opts).toEqual(MEDIA_OPTS);
    expect((await bodyOf(draftsCreate.mock.calls[0])).bytes).toEqual(RFC822);
  });

  it("OAuth sendMime and createDraftMime: refresh, then one media call each", async () => {
    send.mockResolvedValue({ data: { id: "m1", threadId: "t1" } });
    draftsCreate.mockResolvedValue({ data: { id: "d1", message: { id: "m9", threadId: "t9" } } });
    const s = oauthSenderFor("a@vigor.com", allowed, auth, env, okFetch());
    await s.sendMime(RFC822);
    await s.createDraftMime(RFC822);
    expect(send.mock.calls[0][1]).toEqual(MEDIA_OPTS);
    expect(draftsCreate.mock.calls[0][1]).toEqual(MEDIA_OPTS);
    expect(setCredentials).toHaveBeenCalledWith({ access_token: "AT" });
  });

  it("a timeout on the media call is a GmailSendError with no status (ambiguous -> unknown), one attempt", async () => {
    send.mockRejectedValue(Object.assign(new Error("timeout of 30000ms exceeded"), { code: "ECONNABORTED" }));
    const s = oauthSenderFor("a@vigor.com", allowed, auth, env, okFetch());
    const err = await s.sendMime(RFC822).catch((e) => e);
    expect(err).toBeInstanceOf(GmailSendError);
    expect(err.status).toBeUndefined();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("dry-run sender logs bytes only for media sends", async () => {
    const log = vi.fn();
    const s = dryRunSender(log);
    const r = await s.sendMime(RFC822);
    expect(r.id).toMatch(/^dry_/);
    await s.createDraftMime(RFC822);
    expect(log).toHaveBeenCalledWith({ kind: "send", bytes: RFC822.length, threadId: undefined, attachments: true });
    expect(log).toHaveBeenCalledWith({ kind: "draft", bytes: RFC822.length, threadId: undefined, attachments: true });
  });
});
