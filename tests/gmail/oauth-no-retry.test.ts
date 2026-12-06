import { randomBytes } from "node:crypto";
import { google } from "googleapis";
import { afterEach, describe, expect, it } from "vitest";

// Real googleapis + gaxios stack (no mock of googleapis): proves oauthSenderFor never retries a send.
import { GmailSendError, oauthSenderFor } from "@/lib/gmail/client";
import { encryptToken, tokenAad } from "@/lib/gmail/token-crypto";

const KEY = randomBytes(32).toString("base64");
const ENV = {
  SENDING_ENABLED: "true",
  GMAIL_TOKEN_ENC_KEY: KEY,
  GOOGLE_OAUTH_CLIENT_ID: "cid",
  GOOGLE_OAUTH_CLIENT_SECRET: "secret",
} as Record<string, string>;
const MAILBOX_ID = "00000000-0000-4000-8000-0000000000aa";
const EMAIL = "a@vigor.test";

afterEach(() => {
  google.options({ fetchImplementation: undefined } as never);
});

// Stub gaxios' fetch implementation (the HTTP layer under googleapis) and count Gmail requests.
async function run(respond: () => Promise<Response>, op: "send" | "createDraft" = "send") {
  let hits = 0;
  // The real client is built inside oauthSenderFor; global options apply to it.
  google.options({ retry: true, retryConfig: { retry: 3, httpMethodsToRetry: ["POST"], retryDelay: 1 },
    fetchImplementation: (async (url: string | URL | Request) => {
      if (!String(url).includes("/gmail/")) throw new Error(`unexpected request to ${String(url)}`);
      hits++;
      return respond();
    }) as unknown as typeof fetch,
  } as never);
  const fetchImpl = (async () =>
    new Response(JSON.stringify({ access_token: "AT", expires_in: 3600, scope: "openid email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose", token_type: "Bearer" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })) as unknown as typeof fetch;
  const sender = oauthSenderFor(
    EMAIL,
    new Set([EMAIL]),
    {
      mode: "oauth",
      status: "connected",
      mailboxId: MAILBOX_ID,
      refreshTokenEnc: encryptToken("RT", tokenAad(MAILBOX_ID, EMAIL), ENV),
      scopes: ["openid", "email", "https://www.googleapis.com/auth/gmail.send", "https://www.googleapis.com/auth/gmail.compose"],
    } as never,
    ENV,
    fetchImpl,
  );
  const err = await (op === "send" ? sender.send("eA", undefined) : sender.createDraft("eA", undefined)).then(
    () => undefined,
    (e) => e,
  );
  return { hits, err };
}

describe("oauthSenderFor with the real googleapis/gaxios stack", () => {
  it("makes exactly one request on a 503", async () => {
    const { hits, err } = await run(
      async () =>
        new Response(JSON.stringify({ error: { code: 503, message: "x" } }), {
          status: 503,
          headers: { "content-type": "application/json" },
        }),
    );
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(GmailSendError);
  });
  it("makes exactly one request on a dropped connection", async () => {
    const { hits, err } = await run(async () => {
      throw new TypeError("fetch failed");
    });
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(GmailSendError);
  });
  it("drafts.create makes exactly one request on a 503", async () => {
    const { hits, err } = await run(
      async () =>
        new Response(JSON.stringify({ error: { code: 503, message: "x" } }), {
          status: 503,
          headers: { "content-type": "application/json" },
        }),
      "createDraft",
    );
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(GmailSendError);
  });
  it("drafts.create makes exactly one request on a dropped connection", async () => {
    const { hits, err } = await run(async () => {
      throw new TypeError("fetch failed");
    }, "createDraft");
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(GmailSendError);
  });
});
