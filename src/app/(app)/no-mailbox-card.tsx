import { Inbox } from "lucide-react";
import { ICON } from "@/components/ui/icon";

/**
 * Home's "Your Gmail" (region name "My Gmail") for someone who owns no mailbox yet. Only admins add
 * mailboxes, so a rep is told which address to give; the Next step card above carries the action
 * (an admin's "Add my Gmail"), so this card has no button of its own.
 */
export function NoMailboxCard({ email, isAdmin }: { email: string; isAdmin: boolean }) {
  return (
    <section aria-label="My Gmail" className="flex flex-col gap-3">
      <h2 className="text-lg text-text">Your Gmail</h2>
      <div className="flex items-start gap-3 rounded-md bg-surface-1 p-6 shadow-raised">
        <Inbox {...ICON} className="mt-0.5 shrink-0 text-muted" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm font-medium text-text">No Gmail added yet.</p>
          <p className="max-w-prose text-sm text-muted">
            {isAdmin ? (
              <>
                Add <span className="break-all font-mono text-text">{email}</span> in Mailboxes, then connect it here.
              </>
            ) : (
              <>
                Ask an admin to add <span className="break-all font-mono text-text">{email}</span> in Mailboxes. Once
                it&rsquo;s added, you connect it here.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
