import { withUser } from "@/lib/db/server";
import type { MailboxOauthStatus } from "@/lib/db/types";

export interface MyGmailMailbox {
  id: string;
  email: string;
  oauth_status: MailboxOauthStatus | null;
  oauth_connected_at: Date | null;
  /** Error code behind needs_reconnect (never a message). */
  oauth_error: string | null;
}

/** Why a mailbox needs reconnecting, in words the rep can act on. */
export function reconnectReason(code: string | null): string {
  switch (code) {
    case "read_scope_missing":
      return "Vigor Outreach now checks for replies and bounces before it sends, which needs one more Google permission. Reconnect and tick all three permissions; queued emails wait until you do.";
    case "insufficient_scope":
      return "Draft campaigns need the \"Manage drafts\" permission. Reconnect and tick all three permissions; queued emails wait until you do.";
    case "gmail_401":
    case "gmail_403":
      return "Gmail refused a send from this mailbox, so sending from it is on hold. Reconnect it; if this happens again, ask an admin to check the account in Google Workspace.";
    default:
      return "Google stopped accepting the connection to this mailbox, so sending from it is on hold. Nothing is lost: queued emails wait until you reconnect.";
  }
}

/** The signed-in user's own OAuth mailboxes (RLS: owner only). Non-secret columns only. */
export function myOauthMailboxes(userId: string): Promise<MyGmailMailbox[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<MyGmailMailbox>(
      `select id, email, oauth_status, oauth_connected_at, oauth_error from mailboxes
        where owner_id = $1 and auth_mode = 'oauth' order by created_at`,
      [userId],
    );
    return rows;
  });
}
