import { withUser } from "@/lib/db/server";
import type { MailboxOauthStatus } from "@/lib/db/types";

export interface MyGmailMailbox {
  id: string;
  email: string;
  oauth_status: MailboxOauthStatus | null;
  oauth_connected_at: Date | null;
}

/** The signed-in user's own OAuth mailboxes (RLS: owner only). Non-secret columns only. */
export function myOauthMailboxes(userId: string): Promise<MyGmailMailbox[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<MyGmailMailbox>(
      `select id, email, oauth_status, oauth_connected_at from mailboxes
        where owner_id = $1 and auth_mode = 'oauth' order by created_at`,
      [userId],
    );
    return rows;
  });
}
