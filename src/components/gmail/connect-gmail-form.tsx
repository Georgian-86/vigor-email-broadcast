import { Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/**
 * Starts Google consent for the signed-in user's own mailbox. Posts to our own route handler,
 * which checks Origin and the session, then redirects back to the Overview with ?gmail=.
 * Secondary on purpose: pages that show it already carry their own primary action.
 */
export function ConnectGmailForm({ label, reconnect }: { label: string; reconnect?: boolean }) {
  return (
    <form action="/api/gmail/connect" method="post">
      <Button type="submit" variant="secondary" icon={reconnect ? <RefreshCw {...ICON} /> : <Link2 {...ICON} />}>
        {label}
      </Button>
    </form>
  );
}
