import { createHash, randomBytes } from "node:crypto";
import { google } from "googleapis";
import { GmailAuthError, GmailConfigError } from "./client";

type Env = Record<string, string | undefined>;

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REVOKE_URL = "https://oauth2.googleapis.com/revoke";
export const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
export const COMPOSE_SCOPE = "https://www.googleapis.com/auth/gmail.compose";
/** Optional for first touches: imports the rep's Gmail signature (sendAs settings) and is needed for follow-ups (the reply check reads the thread). */
export const READONLY_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TIMEOUT_MS = 10_000;

/** OAuth errors that mean this one mailbox's grant is unusable (the rest of the app is fine). */
const MAILBOX_SCOPED = new Set(["invalid_grant", "admin_policy_enforced", "invalid_scope"]);

/**
 * Exchange a refresh token for a short-lived access token. One attempt, 10 s timeout, no retry.
 * Throws only GmailAuthError / GmailConfigError, always before any Gmail send. Errors carry the
 * OAuth error code only: never the token, request body or raw response.
 */
export async function refreshAccessToken(
  refreshToken: string,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
  /** Optional caller deadline, combined with the 10 s timeout (the reply check bounds the whole call at 3 s). */
  signal?: AbortSignal,
): Promise<{ accessToken: string; scopes: string[] }> {
  const clientId = env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new GmailConfigError("GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET are not set");
  }

  let res: Response;
  try {
    res = await fetchImpl(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    // Network error or timeout: the raw error may echo the request URL/body, so drop it.
    throw new GmailAuthError("token_endpoint", false);
  }

  type TokenBody = { access_token?: unknown; scope?: unknown; error?: unknown };
  const data: TokenBody | null = await res.json().then(
    (b: unknown) => (b && typeof b === "object" ? (b as TokenBody) : null),
    () => null,
  );

  if (!res.ok) {
    const code = typeof data?.error === "string" && /^[a-z_]{1,64}$/.test(data.error) ? data.error : undefined;
    if (res.status >= 500 || !code) throw new GmailAuthError("token_endpoint", false);
    throw new GmailAuthError(code, MAILBOX_SCOPED.has(code));
  }

  if (typeof data?.access_token !== "string" || !data.access_token) {
    throw new GmailAuthError("token_endpoint", false);
  }
  const scopes = typeof data.scope === "string" ? data.scope.split(/\s+/).filter(Boolean) : [];
  if (!scopes.includes(SEND_SCOPE)) throw new GmailAuthError("insufficient_scope", true);
  return { accessToken: data.access_token, scopes };
}

/** Best-effort revoke of a refresh token. Never throws; the caller deletes the stored row regardless. */
export async function revokeToken(refreshToken: string, fetchImpl: typeof fetch = fetch): Promise<void> {
  try {
    await fetchImpl(REVOKE_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: refreshToken }).toString(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    /* best effort */
  }
}

/**
 * What an OAuth mailbox asks for: identity for the id_token, sending, Gmail drafts (gmail.compose)
 * and, optionally, gmail.readonly to import the Gmail signature (reply sync in Phase 2). compose
 * and readonly are Restricted scopes: fine while the consent screen is Internal. Connect requires
 * send + compose only; a grant without readonly still connects (signature import unavailable).
 */
export const CONNECT_SCOPES = ["openid", "email", SEND_SCOPE, COMPOSE_SCOPE, READONLY_SCOPE];

/** Always built from APP_BASE_URL, never from the request host (Ruling 12). */
export function redirectUri(env: Env = process.env): string {
  const base = env.APP_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base) throw new GmailConfigError("APP_BASE_URL is not set");
  return `${base}/api/gmail/callback`;
}

export function randomState(): string {
  return randomBytes(32).toString("base64url");
}

/** RFC 7636 S256 pair. */
export function pkcePair(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString("base64url");
  return { verifier, challenge: createHash("sha256").update(verifier).digest("base64url") };
}

export function buildAuthUrl(args: {
  state: string;
  codeChallenge: string;
  loginHint: string;
  env?: Env;
}): string {
  const env = args.env ?? process.env;
  const clientId = env.GOOGLE_OAUTH_CLIENT_ID;
  if (!clientId) throw new GmailConfigError("GOOGLE_OAUTH_CLIENT_ID is not set");
  const hd = (env.ALLOWED_DOMAIN ?? "").trim().toLowerCase();
  const p = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(env),
    response_type: "code",
    scope: CONNECT_SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    state: args.state,
    code_challenge: args.codeChallenge,
    code_challenge_method: "S256",
    login_hint: args.loginHint,
    ...(hd ? { hd } : {}),
  });
  return `${AUTH_URL}?${p.toString()}`;
}

export interface CodeExchange {
  idToken: string;
  /** Short-lived; used once at connect for the best-effort signature import, never stored or logged. */
  accessToken: string | undefined;
  refreshToken: string | undefined;
  scopes: string[];
}

/**
 * Authorization-code exchange with the PKCE verifier. Throws only GmailAuthError (OAuth code
 * only) or GmailConfigError: never the code, verifier, secret or raw response.
 */
export async function exchangeCode(
  code: string,
  verifier: string,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<CodeExchange> {
  const clientId = env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = env.GOOGLE_OAUTH_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new GmailConfigError("GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET are not set");
  }
  let res: Response;
  try {
    res = await fetchImpl(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        code_verifier: verifier,
        redirect_uri: redirectUri(env),
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new GmailAuthError("token_endpoint", false);
  }
  type Body = { id_token?: unknown; access_token?: unknown; refresh_token?: unknown; scope?: unknown; error?: unknown };
  const data: Body | null = await res.json().then(
    (b: unknown) => (b && typeof b === "object" ? (b as Body) : null),
    () => null,
  );
  if (!res.ok) {
    const c = typeof data?.error === "string" && /^[a-z_]{1,64}$/.test(data.error) ? data.error : "token_endpoint";
    throw new GmailAuthError(c, false);
  }
  if (typeof data?.id_token !== "string" || !data.id_token) throw new GmailAuthError("token_endpoint", false);
  return {
    idToken: data.id_token,
    accessToken: typeof data.access_token === "string" && data.access_token ? data.access_token : undefined,
    refreshToken: typeof data.refresh_token === "string" && data.refresh_token ? data.refresh_token : undefined,
    scopes: typeof data.scope === "string" ? data.scope.split(/\s+/).filter(Boolean) : [],
  };
}

export interface IdClaims {
  sub: string;
  email: string | undefined;
  emailVerified: boolean;
  hd: string | undefined;
}

/** Verifies the id_token signature, expiry and audience (our client id). Throws on any failure. */
export async function verifyGoogleIdToken(idToken: string, env: Env = process.env): Promise<IdClaims> {
  const clientId = env.GOOGLE_OAUTH_CLIENT_ID;
  if (!clientId) throw new GmailConfigError("GOOGLE_OAUTH_CLIENT_ID is not set");
  const ticket = await new google.auth.OAuth2(clientId).verifyIdToken({ idToken, audience: clientId });
  const p = ticket.getPayload();
  if (!p?.sub) throw new Error("id_token has no subject");
  return {
    sub: p.sub,
    email: typeof p.email === "string" ? p.email : undefined,
    emailVerified: p.email_verified === true,
    hd: typeof p.hd === "string" ? p.hd : undefined,
  };
}
