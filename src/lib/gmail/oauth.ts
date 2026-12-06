import { GmailAuthError, GmailConfigError } from "./client";

type Env = Record<string, string | undefined>;

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REVOKE_URL = "https://oauth2.googleapis.com/revoke";
const SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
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
      signal: AbortSignal.timeout(TIMEOUT_MS),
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
