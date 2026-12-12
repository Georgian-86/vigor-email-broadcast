import type { PoolClient } from "pg";
import { google } from "googleapis";
import { auditWith } from "@/lib/audit";
import { ForbiddenError, type AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import { GmailAuthError, GmailConfigError, NO_RETRY } from "./client";
import { READONLY_SCOPE, refreshAccessToken } from "./oauth";
import { loadAuths } from "./oauth-store";
import { cleanSignature, mailboxDomain } from "./signature-policy";
import { TokenDecryptError, decryptToken, tokenAad } from "./token-crypto";

type Env = Record<string, string | undefined>;

/**
 * Fixed vocabulary of signature import outcomes; the UI maps each to copy. Nothing else (no Gmail
 * message, no token, no address) is ever stored, logged or returned.
 */
export type SignatureResult =
  | "imported"
  | "empty"
  | "too_large"
  | "not_found"
  | "not_connected"
  | "scope_missing"
  | "auth"
  | "config"
  | "gmail_not_found"
  | "gmail_forbidden"
  | "gmail_error";

/** A sendAs.get failure, carrying a fixed code only (the raw gaxios error can echo the token). */
export class SignatureFetchError extends Error {
  readonly code: "gmail_not_found" | "gmail_forbidden" | "gmail_error";
  constructor(code: SignatureFetchError["code"]) {
    super(`Gmail signature fetch failed: ${code}`);
    this.name = "SignatureFetchError";
    this.code = code;
  }
}

/** Same bound as the OAuth token endpoint calls (oauth.ts): connect and refresh await this fetch. */
export const SIGNATURE_FETCH_TIMEOUT_MS = 10_000;

/**
 * users.settings.sendAs.get for the mailbox's own address. One request, no retries (NO_RETRY, even
 * if a global retryConfig is set), aborted after `timeoutMs`. Returns the raw signature HTML ("" when
 * none is set).
 */
export async function fetchSendAsSignature(
  accessToken: string,
  sendAsEmail: string,
  timeoutMs: number = SIGNATURE_FETCH_TIMEOUT_MS,
): Promise<string> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  const gmail = google.gmail({ version: "v1", auth });
  try {
    const res = await gmail.users.settings.sendAs.get({ userId: "me", sendAsEmail }, { ...NO_RETRY, timeout: timeoutMs });
    return typeof res.data.signature === "string" ? res.data.signature : "";
  } catch (err) {
    const e = err as { status?: unknown; response?: { status?: unknown } };
    const status = typeof e?.response?.status === "number" ? e.response.status : e?.status;
    throw new SignatureFetchError(
      status === 404 ? "gmail_not_found" : status === 401 || status === 403 ? "gmail_forbidden" : "gmail_error",
    );
  }
}

/**
 * Cleans and stores a fetched signature for `mailboxId` (signature columns only). Too large: nothing
 * stored. Empty after cleaning: stored as empty and "Add to my emails" switched off.
 */
export async function storeSignature(
  c: PoolClient,
  mailboxId: string,
  email: string,
  rawHtml: string,
  actorId: string | null,
): Promise<"imported" | "empty" | "too_large"> {
  // Images on the mailbox's own (company) domain are allowed alongside Google-hosted ones.
  const clean = cleanSignature(rawHtml, { companyDomain: mailboxDomain(email) });
  if (!clean.ok) {
    await auditWith(c, "mailbox.signature_refused", "mailbox", mailboxId, { reason: clean.reason }, actorId ?? undefined);
    return "too_large";
  }
  const empty = !clean.text.trim();
  await c.query(
    `update mailboxes
        set signature_html = $2, signature_text = $3, signature_synced_at = now(),
            signature_enabled = signature_enabled and not $4
      where id = $1`,
    [mailboxId, empty ? null : clean.html, empty ? null : clean.text, empty],
  );
  await auditWith(
    c,
    "mailbox.signature_imported",
    "mailbox",
    mailboxId,
    { empty, flagged_links: clean.flagged.length },
    actorId ?? undefined,
  );
  return empty ? "empty" : "imported";
}

export interface SignatureDeps {
  env?: Env;
  fetchImpl?: typeof fetch;
  fetchSignature?: (accessToken: string, email: string) => Promise<string>;
}

/**
 * Best-effort import right after a connect that granted gmail.readonly, with the access token from
 * the code exchange (used once, never stored). Never throws: a failure only leaves the signature
 * un-imported, and the rep can press "Import signature" later.
 */
export async function importSignatureAtConnect(
  mailboxId: string,
  email: string,
  accessToken: string,
  actorId: string,
  deps: SignatureDeps = {},
): Promise<void> {
  try {
    const raw = await (deps.fetchSignature ?? fetchSendAsSignature)(accessToken, email);
    await withService(async (c) => {
      // Still this owner's OAuth mailbox with the same address: otherwise drop it.
      const { rowCount } = await c.query(
        "select 1 from mailboxes where id = $1 and email = $2 and owner_id = $3 for update",
        [mailboxId, email, actorId],
      );
      if (rowCount) await storeSignature(c, mailboxId, email, raw, actorId);
    });
  } catch (err) {
    console.warn("gmail.signature_import_failed", {
      name: err instanceof Error ? err.name : "unknown",
      ...(err instanceof SignatureFetchError ? { code: err.code } : {}),
    });
  }
}

async function ownedMailbox(
  c: PoolClient,
  actor: AuthUser,
  mailboxId: string,
): Promise<{ email: string; signature_text: string | null } | undefined> {
  const { rows } = await c.query<{ email: string; owner_id: string; signature_text: string | null }>(
    "select email, owner_id, signature_text from mailboxes where id = $1 for update",
    [mailboxId],
  );
  const mb = rows[0];
  if (!mb) return undefined;
  if (mb.owner_id !== actor.id && actor.role !== "admin") throw new ForbiddenError();
  return mb;
}

/**
 * "Import signature" / "Refresh signature": owner or admin only (ForbiddenError otherwise). Uses the
 * mailbox's stored OAuth grant, which must include gmail.readonly. Never marks the mailbox
 * needs_reconnect and never touches sending: every failure is just a returned code.
 */
export async function refreshSignature(
  actor: AuthUser,
  mailboxId: string,
  deps: SignatureDeps = {},
): Promise<SignatureResult> {
  const env = deps.env ?? process.env;
  const loaded = await withService(async (c) => {
    const mb = await ownedMailbox(c, actor, mailboxId);
    if (!mb) return undefined;
    const auth = (await loadAuths(c, { mailboxId })).get(mb.email);
    return { email: mb.email, auth };
  });
  if (!loaded) return "not_found";
  const { email, auth } = loaded;
  if (auth?.mode !== "oauth" || auth.status !== "connected" || !auth.refreshTokenEnc) return "not_connected";
  if (!auth.scopes?.includes(READONLY_SCOPE)) return "scope_missing";

  let accessToken: string;
  try {
    const refreshToken = decryptToken(auth.refreshTokenEnc, tokenAad(mailboxId, email), env);
    const r = await refreshAccessToken(refreshToken, env, deps.fetchImpl ?? fetch);
    if (!r.scopes.includes(READONLY_SCOPE)) return "scope_missing";
    accessToken = r.accessToken;
  } catch (err) {
    if (err instanceof GmailConfigError) return "config";
    if (err instanceof GmailAuthError || err instanceof TokenDecryptError) return "auth";
    throw err;
  }

  let raw: string;
  try {
    raw = await (deps.fetchSignature ?? fetchSendAsSignature)(accessToken, email);
  } catch (err) {
    if (err instanceof SignatureFetchError) return err.code;
    return "gmail_error";
  }

  return withService(async (c) => {
    const mb = await ownedMailbox(c, actor, mailboxId);
    if (!mb || mb.email !== email) return "not_found";
    return storeSignature(c, mailboxId, email, raw, actor.id);
  });
}

/** "Add to my emails": owner or admin only; writes signature_enabled and nothing else. */
export async function setSignatureEnabled(
  actor: AuthUser,
  mailboxId: string,
  enabled: boolean,
): Promise<"ok" | "not_found" | "no_signature"> {
  return withService(async (c) => {
    const mb = await ownedMailbox(c, actor, mailboxId);
    if (!mb) return "not_found";
    if (enabled && !mb.signature_text?.trim()) return "no_signature";
    await c.query("update mailboxes set signature_enabled = $2 where id = $1", [mailboxId, enabled]);
    await auditWith(c, enabled ? "mailbox.signature_enabled" : "mailbox.signature_disabled", "mailbox", mailboxId, {}, actor.id);
    return "ok";
  });
}
