import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { ForbiddenError, type AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import type { MailboxAuth } from "./client";
import { revokeToken } from "./oauth";
import { TokenDecryptError, decryptToken, encryptToken, tokenAad } from "./token-crypto";

type Env = Record<string, string | undefined>;

/**
 * Connection state for mailboxes, keyed by email (all of them, or just `only`: a mailbox id or
 * email). The only place that selects `refresh_token_enc`; callers must run it inside
 * `withService` (schema `private` is closed to every other role). The ciphertext goes straight
 * into a MailboxAuth and nowhere else.
 */
export async function loadAuths(
  c: PoolClient,
  only?: { mailboxId: string } | { email: string },
): Promise<Map<string, MailboxAuth>> {
  const where = !only ? "" : "mailboxId" in only ? "where m.id = $1" : "where m.email = $1";
  const params = !only ? [] : ["mailboxId" in only ? only.mailboxId : only.email.trim().toLowerCase()];
  const { rows } = await c.query<{
    id: string;
    email: string;
    auth_mode: "dwd" | "oauth";
    oauth_status: "connected" | "needs_reconnect" | null;
    oauth_connected_at: Date | null;
    refresh_token_enc: string | null;
    scopes: string[] | null;
  }>(
    `select m.id, m.email, m.auth_mode, m.oauth_status, m.oauth_connected_at, t.refresh_token_enc, t.scopes
       from mailboxes m
       left join private.mailbox_oauth_tokens t on t.mailbox_id = m.id
       ${where}`,
    params,
  );
  const auths = new Map<string, MailboxAuth>();
  for (const r of rows) {
    auths.set(
      r.email,
      r.auth_mode === "oauth"
        ? {
            mode: "oauth",
            mailboxId: r.id,
            status: r.oauth_status,
            refreshTokenEnc: r.refresh_token_enc,
            connectedAt: r.oauth_connected_at,
            scopes: r.scopes,
          }
        : { mode: "dwd" },
    );
  }
  return auths;
}

/**
 * Stores a verified connection for `mailboxId` in the caller's transaction. Returns false (nothing
 * stored) when the mailbox is no longer owned by `actorId` or its email changed since the caller's check. Encrypts the refresh
 * token bound to this mailbox, upserts the token row, switches the mailbox to OAuth/connected,
 * and (first connect only) starts the warm-up clock. The mailbox row is locked, so a concurrent
 * tick on it skips this turn. The audit row carries ids only: no address, no token.
 */
export async function saveConnection(
  c: PoolClient,
  mailboxId: string,
  email: string,
  refreshToken: string,
  sub: string,
  scopes: string[],
  actorId: string,
  env: Env = process.env,
): Promise<boolean> {
  const { rows } = await c.query<{ email: string; first_connect: boolean }>(
    `select m.email,
            not exists (select 1 from private.mailbox_oauth_tokens t where t.mailbox_id = m.id)
              and m.status = 'warming'
              and not exists (select 1 from messages g where g.mailbox_id = m.id
                               and g.status in ('sent', 'drafted', 'sending', 'unknown')) as first_connect
       from mailboxes m where m.id = $1 and m.owner_id = $2 and m.auth_mode = 'oauth' for update`,
    [mailboxId, actorId],
  );
  const mb = rows[0];
  if (!mb || mb.email !== email.trim().toLowerCase()) return false;

  const enc = encryptToken(refreshToken, tokenAad(mailboxId, mb.email), env);
  await c.query(
    `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
     values ($1, $2, $3, $4, $5)
     on conflict (mailbox_id) do update
       set google_sub = excluded.google_sub, refresh_token_enc = excluded.refresh_token_enc,
           scopes = excluded.scopes, connected_by = excluded.connected_by,
           connected_at = now(), updated_at = now()`,
    [mailboxId, sub, enc, scopes, actorId],
  );
  await c.query(
    `update mailboxes
        set auth_mode = 'oauth', oauth_status = 'connected', oauth_error = null, oauth_connected_at = now(),
            warmup_started_on = case when $2 then (now() at time zone 'UTC')::date else warmup_started_on end
      where id = $1`,
    [mailboxId, mb.first_connect],
  );
  await auditWith(c, "mailbox.gmail_connected", "mailbox", mailboxId, { warmup_reset: mb.first_connect }, actorId);
  return true;
}

export interface DisconnectDeps {
  env?: Env;
  /** Defaults to the real best-effort revoke. Must not throw. */
  revoke?: (refreshToken: string) => Promise<void>;
}

/**
 * Owner or admin only. In one transaction: best-effort revoke at Google, delete the token row and
 * clear the mailbox's OAuth status. The delete happens even if the revoke or the decrypt fails.
 * Returns 'not_found', or 'not_connected' (nothing stored, nothing audited) for a mailbox with no OAuth
 * connection; throws ForbiddenError for anyone else.
 */
export async function disconnectMailbox(
  actor: AuthUser,
  mailboxId: string,
  deps: DisconnectDeps = {},
): Promise<"disconnected" | "not_found" | "not_connected"> {
  const env = deps.env ?? process.env;
  const revoke = deps.revoke ?? ((t: string) => revokeToken(t));
  return withService(async (c) => {
    const { rows } = await c.query<{ email: string; owner_id: string; auth_mode: string; refresh_token_enc: string | null }>(
      `select m.email, m.owner_id, m.auth_mode, t.refresh_token_enc
         from mailboxes m left join private.mailbox_oauth_tokens t on t.mailbox_id = m.id
        where m.id = $1 for update of m`,
      [mailboxId],
    );
    const mb = rows[0];
    if (!mb) return "not_found";
    if (mb.owner_id !== actor.id && actor.role !== "admin") throw new ForbiddenError();
    if (mb.auth_mode !== "oauth" && !mb.refresh_token_enc) return "not_connected";

    if (mb.refresh_token_enc) {
      let token: string | undefined;
      try {
        token = decryptToken(mb.refresh_token_enc, tokenAad(mailboxId, mb.email), env);
      } catch (err) {
        // Undecryptable or key unset: nothing to revoke, but the stored row must still go.
        if (!(err instanceof TokenDecryptError) && (err as Error).name !== "GmailConfigError") throw err;
      }
      if (token) await revoke(token).catch(() => undefined);
    }
    await c.query("delete from private.mailbox_oauth_tokens where mailbox_id = $1", [mailboxId]);
    await c.query(
      "update mailboxes set oauth_status = null, oauth_error = null, oauth_connected_at = null where id = $1 and auth_mode = 'oauth'",
      [mailboxId],
    );
    await auditWith(c, "mailbox.gmail_disconnected", "mailbox", mailboxId, {}, actor.id);
    return "disconnected";
  });
}

/**
 * Task 19 fix round 1: Google's refresh answer showed `scope` is no longer granted although the
 * stored grant lists it (e.g. the user removed read access in their Google account). Drop it from
 * the stored scopes so the follow-up materialiser stops queueing for this mailbox. Guarded on the
 * connect time the grant was loaded under: a newer connect has its own, correct scopes.
 * Returns true when the stored scopes changed.
 */
export async function dropStoredScope(
  c: PoolClient,
  mailboxId: string,
  scope: string,
  connectedAt: Date | null,
): Promise<boolean> {
  // Lock order mailbox -> tokens (as saveConnection and the tick): the mailbox row is locked first,
  // so this stays safe wherever it is called, and a concurrent connect waits or is seen.
  const mb = await c.query(
    `select 1 from mailboxes
      where id = $1 and auth_mode = 'oauth'
        and date_trunc('milliseconds', oauth_connected_at) is not distinct from $2
        for update`,
    [mailboxId, connectedAt],
  );
  if (!mb.rowCount) return false;
  const res = await c.query(
    `update private.mailbox_oauth_tokens
        set scopes = array_remove(scopes, $2), updated_at = now()
      where mailbox_id = $1 and $2 = any (scopes)`,
    [mailboxId, scope],
  );
  if (!res.rowCount) return false;
  await auditWith(c, "mailbox.scope_revoked", "mailbox", mailboxId, { scope });
  return true;
}
