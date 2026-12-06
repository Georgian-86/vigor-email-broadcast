import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const send = vi.fn();
const draftsCreate = vi.fn();
const JWT = vi.fn();
const gmailFactory = vi.fn(() => ({
  users: { messages: { send }, drafts: { create: draftsCreate } },
}));

vi.mock("googleapis", () => ({
  google: {
    auth: { JWT: function (this: unknown, ...a: unknown[]) { JWT(...a); } },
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
} from "@/lib/gmail/client";

const KEY = { client_email: "sa@proj.iam.gserviceaccount.com", private_key: "-----BEGIN PRIVATE KEY-----\nXX\n-----END PRIVATE KEY-----\n" };
const KEY_B64 = Buffer.from(JSON.stringify(KEY)).toString("base64");
const NO_RETRY = { retry: false, retryConfig: { retry: 0, noResponseRetries: 0 } };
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
    expect(opts).toEqual(NO_RETRY);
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
    expect(draftsCreate.mock.calls[0][1]).toEqual(NO_RETRY);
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
