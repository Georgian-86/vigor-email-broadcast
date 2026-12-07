import { CircleCheck, CircleDashed, Link2, Mail, RefreshCw, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";
import { DisconnectGmailButton } from "./disconnect-gmail-button";
import { SignatureSection } from "./signature-section";
import type { MyGmailMailbox } from "@/lib/gmail/my-gmail";

const dateFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const syncedFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/** Secondary on purpose: the Overview already carries its one primary action. Posts to our own route handlers; they check Origin and the session, then redirect back with ?gmail=. */
function ConnectForm({ label, reconnect }: { label: string; reconnect?: boolean }) {
  return (
    <form action="/api/gmail/connect" method="post">
      <Button type="submit" variant="secondary" icon={reconnect ? <RefreshCw {...ICON} /> : <Link2 {...ICON} />}>
        {label}
      </Button>
    </form>
  );
}

/** Shown only to owners of an OAuth mailbox. One card per mailbox (normally one). */
export function MyGmailCard({ mailboxes }: { mailboxes: MyGmailMailbox[] }) {
  if (!mailboxes.length) return null;
  return (
    <section aria-label="My Gmail" className="flex flex-col gap-3">
      <h2 className="text-lg text-text">My Gmail</h2>
      {mailboxes.map((m) => {
        const state = m.oauth_status;
        return (
          <div key={m.id} className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Mail {...ICON} className="shrink-0 text-muted" />
                  <span className="truncate font-mono text-sm text-text">{m.email}</span>
                  {state === "connected" ? (
                    <Badge tone="success" icon={<CircleCheck {...ICON} />}>Connected</Badge>
                  ) : state === "needs_reconnect" ? (
                    <Badge tone="warning" icon={<TriangleAlert {...ICON} />}>Needs reconnect</Badge>
                  ) : (
                    <Badge tone="neutral" icon={<CircleDashed {...ICON} />}>Not connected</Badge>
                  )}
                </div>
                <p className="max-w-prose text-sm text-muted">
                  {state === "connected"
                    ? `Connected since ${m.oauth_connected_at ? dateFmt.format(m.oauth_connected_at) : "today"}. Campaigns send or create Gmail drafts from this mailbox. ${m.canImportSignature ? "Read access is used only to import your signature." : "Vigor Outreach cannot read your inbox."}`
                    : state === "needs_reconnect"
                      ? "Google stopped accepting the connection to this mailbox, so sending from it is on hold. Nothing is lost: queued emails wait until you reconnect."
                      : "Connect this mailbox to Google so campaigns can send or create drafts from it. You will be asked to allow sending, managing drafts and read access, which is used only to import your signature."}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {state === "connected" ? (
                  <DisconnectGmailButton id={m.id} email={m.email} />
                ) : state === "needs_reconnect" ? (
                  <>
                    <ConnectForm label="Reconnect Gmail" reconnect />
                    <DisconnectGmailButton id={m.id} email={m.email} />
                  </>
                ) : (
                  <ConnectForm label="Connect Gmail" />
                )}
              </div>
            </div>
            {state === "connected" && (
              <SignatureSection
                mailboxId={m.id}
                canImport={m.canImportSignature}
                html={m.signature.html}
                enabled={m.signature.enabled}
                syncedLabel={m.signature.syncedAt ? syncedFmt.format(m.signature.syncedAt) : null}
                flagged={m.signature.flagged}
              />
            )}
          </div>
        );
      })}
    </section>
  );
}
