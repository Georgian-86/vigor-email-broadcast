import { describe, it, expect, vi } from "vitest";
import { GmailAuthError, GmailConfigError } from "@/lib/gmail/client";
import { buildAuthUrl, exchangeCode, pkcePair, refreshAccessToken, revokeToken } from "@/lib/gmail/oauth";

const env = { GOOGLE_OAUTH_CLIENT_ID: "cid", GOOGLE_OAUTH_CLIENT_SECRET: "csecret" };
const SEND = "https://www.googleapis.com/auth/gmail.send";
const COMPOSE = "https://www.googleapis.com/auth/gmail.compose";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

async function failure(f: typeof fetch, e: Record<string, string | undefined> = env) {
  try {
    await refreshAccessToken("RT-SECRET", e, f);
  } catch (err) {
    return err as GmailAuthError;
  }
  throw new Error("expected failure");
}

describe("refreshAccessToken", () => {
  it("posts a form refresh_token grant and returns token + scopes", async () => {
    const f = vi.fn(async () => json(200, { access_token: "AT", scope: `openid email ${SEND}`, expires_in: 3599 }));
    const r = await refreshAccessToken("RT-SECRET", env, f as unknown as typeof fetch);
    expect(r).toEqual({ accessToken: "AT", scopes: ["openid", "email", SEND] });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    expect(init.method).toBe("POST");
    const body = new URLSearchParams(init.body as string);
    expect(body.get("grant_type")).toBe("refresh_token");
    expect(body.get("refresh_token")).toBe("RT-SECRET");
    expect(body.get("client_id")).toBe("cid");
    expect(body.get("client_secret")).toBe("csecret");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it.each(["invalid_grant", "admin_policy_enforced", "invalid_scope"])("%s is mailbox-scoped", async (code) => {
    const e = await failure((async () => json(400, { error: code, error_description: "x" })) as unknown as typeof fetch);
    expect(e).toBeInstanceOf(GmailAuthError);
    expect(e.oauthError).toBe(code);
    expect(e.mailboxScoped).toBe(true);
  });

  it.each(["invalid_client", "unauthorized_client"])("%s is app-scoped", async (code) => {
    const e = await failure((async () => json(401, { error: code })) as unknown as typeof fetch);
    expect(e.oauthError).toBe(code);
    expect(e.mailboxScoped).toBe(false);
  });

  it("granted scopes without gmail.send is mailbox-scoped insufficient_scope", async () => {
    const e = await failure((async () => json(200, { access_token: "AT", scope: "openid email" })) as unknown as typeof fetch);
    expect(e.oauthError).toBe("insufficient_scope");
    expect(e.mailboxScoped).toBe(true);
  });

  it("503, network error, timeout and malformed bodies are app-scoped token_endpoint", async () => {
    const cases: (() => Promise<Response>)[] = [
      async () => json(503, { error: "backend_error" }),
      async () => { throw new TypeError("fetch failed https://x?refresh_token=RT-SECRET"); },
      async () => { throw new DOMException("timed out", "TimeoutError"); },
      async () => new Response("<html>", { status: 200 }),
      async () => json(200, { scope: SEND }),
    ];
    for (const c of cases) {
      const e = await failure(c as unknown as typeof fetch);
      expect(e.oauthError).toBe("token_endpoint");
      expect(e.mailboxScoped).toBe(false);
      expect(e.message).not.toContain("RT-SECRET");
      expect(e.cause).toBeUndefined();
    }
  });

  it("missing client id/secret is GmailConfigError and never calls fetch", async () => {
    const f = vi.fn();
    await expect(refreshAccessToken("RT", { GOOGLE_OAUTH_CLIENT_ID: "cid" }, f as unknown as typeof fetch)).rejects.toBeInstanceOf(GmailConfigError);
    await expect(refreshAccessToken("RT", {}, f as unknown as typeof fetch)).rejects.toBeInstanceOf(GmailConfigError);
    expect(f).not.toHaveBeenCalled();
  });

  it("access token never appears in errors", async () => {
    const e = await failure((async () => json(200, { access_token: "AT-SECRET", scope: "openid" })) as unknown as typeof fetch);
    expect(JSON.stringify([e.message, e.cause, e.oauthError])).not.toContain("AT-SECRET");
  });
});

describe("revokeToken", () => {
  it("posts the token to the revoke endpoint", async () => {
    const f = vi.fn(async () => new Response("", { status: 200 }));
    await revokeToken("RT", f as unknown as typeof fetch);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://oauth2.googleapis.com/revoke");
    expect(new URLSearchParams(init.body as string).get("token")).toBe("RT");
  });

  it("never throws (network error, non-2xx)", async () => {
    await expect(revokeToken("RT", (async () => { throw new Error("boom"); }) as unknown as typeof fetch)).resolves.toBeUndefined();
    await expect(revokeToken("RT", (async () => json(400, { error: "invalid_token" })) as unknown as typeof fetch)).resolves.toBeUndefined();
  });
});

describe("buildAuthUrl", () => {
  const e = {
    GOOGLE_OAUTH_CLIENT_ID: "cid",
    APP_BASE_URL: "https://vigor-outreach.example/",
    ALLOWED_DOMAIN: "vigor.test",
  };
  const build = () => new URL(buildAuthUrl({ state: "ST", codeChallenge: "CH", loginHint: "maya@vigor.test", env: e }));

  it("auth URL contains offline, consent, S256, login_hint, hd, exact scopes, redirect from APP_BASE_URL not request host", () => {
    const u = build();
    expect(u.origin + u.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    const p = u.searchParams;
    expect(p.get("client_id")).toBe("cid");
    expect(p.get("response_type")).toBe("code");
    expect(p.get("access_type")).toBe("offline");
    expect(p.get("prompt")).toBe("consent");
    expect(p.get("code_challenge")).toBe("CH");
    expect(p.get("code_challenge_method")).toBe("S256");
    expect(p.get("state")).toBe("ST");
    expect(p.get("login_hint")).toBe("maya@vigor.test");
    expect(p.get("hd")).toBe("vigor.test");
    expect(p.get("scope")).toBe(`openid email ${SEND} ${COMPOSE} ${READONLY}`);
    expect(p.get("scope")).toBe(
      "openid email https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.compose https://www.googleapis.com/auth/gmail.readonly",
    );
    expect(p.get("redirect_uri")).toBe("https://vigor-outreach.example/api/gmail/callback");
    expect(p.get("include_granted_scopes")).toBeNull();
  });

  it("missing client id or APP_BASE_URL is a config error", () => {
    expect(() => buildAuthUrl({ state: "s", codeChallenge: "c", loginHint: "a@b.c", env: { ...e, GOOGLE_OAUTH_CLIENT_ID: "" } })).toThrow(GmailConfigError);
    expect(() => buildAuthUrl({ state: "s", codeChallenge: "c", loginHint: "a@b.c", env: { ...e, APP_BASE_URL: undefined } })).toThrow(GmailConfigError);
  });
});

describe("pkcePair", () => {
  it("challenge is base64url sha256 of the verifier; pairs are random", async () => {
    const { createHash } = await import("node:crypto");
    const a = pkcePair();
    expect(a.challenge).toBe(createHash("sha256").update(a.verifier).digest("base64url"));
    expect(a.verifier.length).toBeGreaterThanOrEqual(43);
    expect(pkcePair().verifier).not.toBe(a.verifier);
  });
});

describe("exchangeCode", () => {
  const e = { GOOGLE_OAUTH_CLIENT_ID: "cid", GOOGLE_OAUTH_CLIENT_SECRET: "cs", APP_BASE_URL: "https://app.test" };

  it("posts the authorization_code grant with PKCE verifier and returns tokens + scopes", async () => {
    const f = vi.fn(async () => json(200, { access_token: "AT", refresh_token: "RT", id_token: "IDT", scope: `openid email ${SEND}` }));
    const r = await exchangeCode("CODE", "VER", e, f as unknown as typeof fetch);
    expect(r).toEqual({ idToken: "IDT", refreshToken: "RT", accessToken: "AT", scopes: ["openid", "email", SEND] });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    const b = new URLSearchParams(init.body as string);
    expect(b.get("grant_type")).toBe("authorization_code");
    expect(b.get("code")).toBe("CODE");
    expect(b.get("code_verifier")).toBe("VER");
    expect(b.get("redirect_uri")).toBe("https://app.test/api/gmail/callback");
    expect(b.get("client_secret")).toBe("cs");
  });

  it("no refresh_token comes back as undefined", async () => {
    const f = vi.fn(async () => json(200, { id_token: "IDT", scope: SEND }));
    expect((await exchangeCode("C", "V", e, f as unknown as typeof fetch)).refreshToken).toBeUndefined();
  });

  it("failures carry the OAuth code only, never the code or secret", async () => {
    const f = (async () => json(400, { error: "invalid_grant", error_description: "CODE-LEAK" })) as unknown as typeof fetch;
    const err = await exchangeCode("CODE-LEAK", "V", e, f).catch((x) => x);
    expect(err).toBeInstanceOf(GmailAuthError);
    expect(err.oauthError).toBe("invalid_grant");
    expect(JSON.stringify([err.message, err.oauthError])).not.toContain("CODE-LEAK");
    const net = await exchangeCode("C", "V", e, (async () => { throw new Error("CODE-LEAK"); }) as unknown as typeof fetch).catch((x) => x);
    expect(net.message).not.toContain("CODE-LEAK");
  });

  it("missing client secret is a config error", async () => {
    await expect(exchangeCode("C", "V", { ...e, GOOGLE_OAUTH_CLIENT_SECRET: "" }, vi.fn() as unknown as typeof fetch)).rejects.toBeInstanceOf(GmailConfigError);
  });
});
