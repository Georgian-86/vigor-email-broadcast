import Link from "next/link";
import { Inbox, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/**
 * Overview card for someone who owns no mailbox yet. Only admins create mailboxes, so a rep is told
 * whom to ask and which address to give; an admin gets a direct link. Secondary on purpose: the
 * Overview already carries its one primary action.
 */
export function NoMailboxCard({ email, isAdmin }: { email: string; isAdmin: boolean }) {
  return (
    <section aria-label="My Gmail" className="flex flex-col gap-3">
      <h2 className="text-lg text-text">My Gmail</h2>
      <div className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-start gap-3">
            <Inbox {...ICON} className="mt-0.5 shrink-0 text-muted" />
            <p className="text-sm font-medium text-text">
              {isAdmin ? (
                "No mailbox yet"
              ) : (
                <>
                  No mailbox yet — ask your admin to add <span className="font-mono">{email}</span> in Admin → Mailboxes
                </>
              )}
            </p>
          </div>
          <p className="max-w-prose text-sm text-muted">
            {isAdmin ? (
              <>
                Add <span className="font-mono text-text">{email}</span> in Admin → Mailboxes with Connect Gmail, then
                connect it here.
              </>
            ) : (
              "Once it is added, Connect Gmail appears here so campaigns can send from your mailbox."
            )}
          </p>
        </div>
        {isAdmin && (
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="secondary">
              <Link href="/admin/mailboxes">
                <Plus {...ICON} />
                Add my mailbox
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
