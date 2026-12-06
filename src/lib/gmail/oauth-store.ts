import type { PoolClient } from "pg";
import type { MailboxAuth } from "./client";

/**
 * Connection state for every mailbox, keyed by email. The only place that selects
 * `refresh_token_enc`; callers must run it inside `withService` (schema `private` is closed to
 * every other role). The ciphertext goes straight into a MailboxAuth and nowhere else.
 */
export async function loadAuths(c: PoolClient): Promise<Map<string, MailboxAuth>> {
  const { rows } = await c.query<{
    id: string;
    email: string;
    auth_mode: "dwd" | "oauth";
    oauth_status: "connected" | "needs_reconnect" | null;
    refresh_token_enc: string | null;
  }>(
    `select m.id, m.email, m.auth_mode, m.oauth_status, t.refresh_token_enc
       from mailboxes m
       left join private.mailbox_oauth_tokens t on t.mailbox_id = m.id`,
  );
  const auths = new Map<string, MailboxAuth>();
  for (const r of rows) {
    auths.set(
      r.email,
      r.auth_mode === "oauth"
        ? { mode: "oauth", mailboxId: r.id, status: r.oauth_status, refreshTokenEnc: r.refresh_token_enc }
        : { mode: "dwd" },
    );
  }
  return auths;
}
