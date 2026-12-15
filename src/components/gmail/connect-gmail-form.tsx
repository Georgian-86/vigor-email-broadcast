import { Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/**
 * Starts Google consent for the signed-in user's own mailbox. Posts to our own route handler,
 * which checks Origin and the session, then redirects back to Home with ?gmail=.
 * Secondary by default: pages that show it already carry their own primary action. Home's
 * next-step card makes it the page's one primary.
 */
export function ConnectGmailForm({
  label,
  reconnect,
  variant = "secondary",
  className,
}: {
  label: string;
  reconnect?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  return (
    <form action="/api/gmail/connect" method="post">
      <Button
        type="submit"
        variant={variant}
        className={className}
        icon={reconnect ? <RefreshCw {...ICON} /> : <Link2 {...ICON} />}
      >
        {label}
      </Button>
    </form>
  );
}
