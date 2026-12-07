import { timingSafeEqual } from "node:crypto";
import type { AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import { GmailAuthError, GmailConfigError } from "./client";
import { COMPOSE_SCOPE, READONLY_SCOPE, SEND_SCOPE, exchangeCode, verifyGoogleIdToken, type CodeExchange, type IdClaims } from "./oauth";
import { saveConnection } from "./oauth-store";
import { importSignatureAtConnect } from "./signature";

type Env = Record<string, string | undefined>;

export const COOKIE_NAME = "__Host-gmail_oauth";
export const COOKIE_MAX_AGE_S = 600;

export type ConnectError =
  | "state"
  | "denied"
  | "not_allowed_domain"
  | "email_mismatch"
  | "no_mailbox"
  | "scope_missing"
  | "no_refresh_token"
  | "config";

/** Fixed vocabulary of `/?gmail=<result>`; nothing else ever reaches the URL. */
export type ConnectResult = "connected" | ConnectError | "disconnected" | "not_connected" | "forbidden";

export interface ConnectCookie {
  state: string;
  code_verifier: string;
  uid: string;
  iat: number;
}

export const encodeCookie = (c: ConnectCookie): string =>
  Buffer.from(JSON.stringify(c), "utf8").toString("base64url");

function decodeCookie(raw: string | null | undefined): ConnectCookie | undefined {
  if (!raw) return undefined;
  try {
    const c = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Partial<ConnectCookie>;
    return typeof c.state === "string" && typeof c.code_verifier === "string" &&
      typeof c.uid === "string" && typeof c.iat === "number"
      ? (c as ConnectCookie)
      : undefined;
  } catch {
    return undefined;
  }
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

export interface ConnectDeps {
  exchange: (code: string, verifier: string) => Promise<CodeExchange>;
  verifyIdToken: (idToken: string) => Promise<IdClaims>;
  now: () => Date;
  env?: Env;
  /** Best-effort signature import when gmail.readonly was granted. Its failure never fails connect. */
  importSignature?: (mailboxId: string, email: string, accessToken: string, actorId: string) => Promise<void>;
}

export const defaultDeps = (env: Env = process.env): ConnectDeps => ({
  exchange: (code, verifier) => exchangeCode(code, verifier, env),
  verifyIdToken: (t) => verifyGoogleIdToken(t, env),
  now: () => new Date(),
  env,
  importSignature: (mailboxId, email, accessToken, actorId) =>
    importSignatureAtConnect(mailboxId, email, accessToken, actorId, { env }),
});

export interface CallbackParams {
  code?: string | null;
  state?: string | null;
  /** Google's `error` query parameter (e.g. access_denied). Its value is never used or echoed. */
  error?: string | null;
  cookie?: string | null;
}

/**
 * Finishes a connect. Every identity fact comes from the verified id_token (never from the
 * query string): hd and email must match our domain, the session user's email, and an
 * admin-registered mailbox that this user owns. Connecting never creates a mailbox row.
 */
export async function completeConnect(
  session: AuthUser,
  params: CallbackParams,
  deps: ConnectDeps = defaultDeps(),
): Promise<"connected" | ConnectError> {
  const env = deps.env ?? process.env;

  const cookie = decodeCookie(params.cookie);
  if (!cookie || cookie.uid !== session.id) return "state";
  const ageMs = deps.now().getTime() - cookie.iat;
  if (ageMs < 0 || ageMs > COOKIE_MAX_AGE_S * 1000) return "state";
  if (!params.state || !safeEqual(params.state, cookie.state)) return "state";

  if (params.error || !params.code) return "denied";

  let tokens: CodeExchange;
  let claims: IdClaims;
  try {
    tokens = await deps.exchange(params.code, cookie.code_verifier);
    claims = await deps.verifyIdToken(tokens.idToken);
  } catch (err) {
    if (err instanceof GmailConfigError) return "config";
    // Only a rejected code (invalid_grant) is the user's doing; every other OAuth error (bad client,
    // redirect_uri_mismatch, token endpoint down) is our configuration or Google's side.
    if (err instanceof GmailAuthError && err.oauthError !== "invalid_grant") {
      console.error("gmail.connect_exchange_failed", { name: err.name, code: err.oauthError });
      return "config";
    }
    return "denied";
  }

  const domain = (env.ALLOWED_DOMAIN ?? "").trim().toLowerCase();
  const email = claims.email?.trim().toLowerCase();
  if (!domain || claims.hd?.trim().toLowerCase() !== domain) return "not_allowed_domain";
  if (!claims.emailVerified || !email || !email.endsWith(`@${domain}`)) return "email_mismatch";
  if (email !== session.email.trim().toLowerCase()) return "email_mismatch";

  const mailbox = await withService(async (c) => {
    const { rows } = await c.query<{ id: string }>(
      "select id from mailboxes where email = $1 and owner_id = $2 and auth_mode = 'oauth'",
      [email, session.id],
    );
    return rows[0];
  });
  if (!mailbox) return "no_mailbox";

  // Granular consent lets the user untick either Gmail permission: send + compose are required.
  // gmail.readonly is optional (signature import only): without it the mailbox still connects.
  if (!tokens.scopes.includes(SEND_SCOPE) || !tokens.scopes.includes(COMPOSE_SCOPE)) return "scope_missing";
  if (!tokens.refreshToken) return "no_refresh_token";
  const refreshToken = tokens.refreshToken;

  try {
    const saved = await withService((c) =>
      saveConnection(c, mailbox.id, email, refreshToken, claims.sub, tokens.scopes, session.id, env),
    );
    if (!saved) return "no_mailbox";
  } catch (err) {
    if (err instanceof GmailConfigError) return "config";
    throw err;
  }
  if (deps.importSignature && tokens.accessToken && tokens.scopes.includes(READONLY_SCOPE)) {
    await deps.importSignature(mailbox.id, email, tokens.accessToken, session.id).catch(() => undefined);
  }
  return "connected";
}

/** POST guard for the connect/disconnect routes: Origin must be our own APP_BASE_URL origin. */
export function sameOriginPost(origin: string | null, env: Env = process.env): boolean {
  const base = env.APP_BASE_URL?.trim();
  if (!origin || !base) return false;
  try {
    return origin === new URL(base).origin;
  } catch {
    return false;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string): boolean => UUID.test(v);
