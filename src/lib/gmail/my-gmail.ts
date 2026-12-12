import { withService, withUser } from "@/lib/db/server";
import type { MailboxOauthStatus } from "@/lib/db/types";
import { READONLY_SCOPE } from "./oauth";
import { cleanSignature, mailboxDomain, type FlaggedLink } from "./signature-policy";

export interface MyGmailSignature {
  /** Cleaned HTML (signature-policy.ts), null when not imported or empty. */
  html: string | null;
  text: string | null;
  syncedAt: Date | null;
  enabled: boolean;
  /** Links whose visible text names a different domain/address than their target. */
  flagged: FlaggedLink[];
}

export interface MyGmailMailbox {
  id: string;
  email: string;
  oauth_status: MailboxOauthStatus | null;
  oauth_connected_at: Date | null;
  /** The stored grant includes gmail.readonly (signature import available). */
  canImportSignature: boolean;
  signature: MyGmailSignature;
}

/** The signed-in user's own OAuth mailboxes (RLS: owner only). Non-secret columns only. */
export async function myOauthMailboxes(userId: string): Promise<MyGmailMailbox[]> {
  const rows = await withUser(userId, async (c) => {
    const { rows } = await c.query<{
      id: string;
      email: string;
      oauth_status: MailboxOauthStatus | null;
      oauth_connected_at: Date | null;
      signature_html: string | null;
      signature_text: string | null;
      signature_synced_at: Date | null;
      signature_enabled: boolean;
    }>(
      `select id, email, oauth_status, oauth_connected_at,
              signature_html, signature_text, signature_synced_at, signature_enabled
         from mailboxes where owner_id = $1 and auth_mode = 'oauth' order by created_at`,
      [userId],
    );
    return rows;
  });
  if (!rows.length) return [];
  // Scopes live in schema private: read the one boolean, never the token.
  const readonly = await withService(async (c) => {
    const { rows: r } = await c.query<{ mailbox_id: string }>(
      "select mailbox_id from private.mailbox_oauth_tokens where mailbox_id = any($1::uuid[]) and $2 = any(scopes)",
      [rows.map((m) => m.id), READONLY_SCOPE],
    );
    return new Set(r.map((x) => x.mailbox_id));
  });
  return rows.map((m) => {
    const clean = m.signature_html ? cleanSignature(m.signature_html, { companyDomain: mailboxDomain(m.email) }) : undefined;
    return {
      id: m.id,
      email: m.email,
      oauth_status: m.oauth_status,
      oauth_connected_at: m.oauth_connected_at,
      canImportSignature: readonly.has(m.id),
      signature: {
        html: clean?.ok ? clean.html : null,
        text: m.signature_text,
        syncedAt: m.signature_synced_at,
        enabled: m.signature_enabled,
        flagged: clean?.ok ? clean.flagged : [],
      },
    };
  });
}
