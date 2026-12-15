import { CircleCheck, CircleDashed, TriangleAlert, type LucideIcon } from "lucide-react";
import { ICON } from "@/components/ui/icon";
import { GMAIL_STATE, type GmailState } from "@/lib/copy/plain";
import type { FollowupAccess } from "@/lib/campaign/followup-editor";
import type { MailboxOauthStatus } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { ConnectGmailForm } from "./connect-gmail-form";

/** The followupAccess states, in the plain vocabulary. */
export function gmailStateFromAccess(access: FollowupAccess): GmailState {
  return access === "no_readonly" ? "needs_read" : access;
}

/** The state of one of the user's own OAuth mailboxes (My Gmail card). */
export function gmailStateOf(m: { oauth_status: MailboxOauthStatus | null; canImportSignature: boolean }): GmailState {
  if (m.oauth_status === "needs_reconnect") return "needs_reconnect";
  if (m.oauth_status !== "connected") return "not_connected";
  return m.canImportSignature ? "ok" : "needs_read";
}

const LOOK: Record<GmailState, { Icon: LucideIcon; tone: string }> = {
  ok: { Icon: CircleCheck, tone: "text-success" },
  needs_read: { Icon: TriangleAlert, tone: "text-warning" },
  not_connected: { Icon: CircleDashed, tone: "text-muted" },
  needs_reconnect: { Icon: TriangleAlert, tone: "text-warning" },
};

/**
 * One line for a Gmail's state: "{email} · Connected", with an icon so colour is never the only
 * signal, and the one action that fixes it. The action posts the existing connect form, so it is
 * shown only where the signed-in user owns the mailbox (`action`).
 */
export function GmailStatusLine({
  state,
  email,
  action = true,
  className,
}: {
  state: GmailState;
  email?: string;
  action?: boolean;
  className?: string;
}) {
  const { text, action: label } = GMAIL_STATE[state];
  const { Icon, tone } = LOOK[state];
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="flex min-w-0 items-start gap-2 text-sm">
        <Icon {...ICON} className={cn("mt-0.5 shrink-0", tone)} />
        <span className="min-w-0">
          {email && (
            <>
              <span className="break-all font-mono text-text">{email}</span>
              <span className="text-faint">{" · "}</span>
            </>
          )}
          <span className={state === "ok" ? "text-success" : "text-text"}>{text}</span>
        </span>
      </p>
      {action && label && (
        <div className="shrink-0">
          <ConnectGmailForm label={label} reconnect={label.startsWith("Reconnect")} />
        </div>
      )}
    </div>
  );
}
