import { GmailStatusLine, gmailStateOf } from "@/components/gmail/gmail-status-line";
import { Disclosure } from "@/components/ui/disclosure";
import { DisconnectGmailButton } from "./disconnect-gmail-button";
import { SignatureSection } from "./signature-section";
import type { MyGmailMailbox } from "@/lib/gmail/my-gmail";
import { formatDateIST, formatDateTimeIST } from "@/lib/time/ist";

/**
 * Home's "Your Gmail" (region name "My Gmail"): one line per mailbox in the shared GmailStatusLine
 * wording, with signature and disconnect behind a disclosure. Owners of an OAuth mailbox only.
 */
export function MyGmailCard({ mailboxes }: { mailboxes: MyGmailMailbox[] }) {
  if (!mailboxes.length) return null;
  return (
    <section aria-label="My Gmail" className="flex flex-col gap-3">
      <h2 className="text-lg text-text">Your Gmail</h2>
      {mailboxes.map((m) => {
        const state = gmailStateOf(m);
        const linked = m.oauth_status === "connected" || m.oauth_status === "needs_reconnect";
        return (
          <div key={m.id} className="flex flex-col gap-3 rounded-md bg-surface-1 p-6 shadow-raised">
            <GmailStatusLine state={state} email={m.email} />
            {state === "not_connected" && (
              <p className="max-w-prose text-xs text-faint">
                Google will ask you to let Vigor send, make drafts and read your inbox. Reading is used to bring in your
                signature and to stop follow-ups when someone replies.
              </p>
            )}
            {linked && (
              <Disclosure summary="Signature and connection settings" className="border-t border-border pt-2">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-prose text-sm text-muted">
                      {m.oauth_status === "connected"
                        ? `Connected since ${m.oauth_connected_at ? formatDateIST(m.oauth_connected_at) : "today"}. Campaigns send or make Gmail drafts from this address.`
                        : "Nothing is lost while Gmail is signed out: waiting emails go out after you reconnect."}
                    </p>
                    <DisconnectGmailButton id={m.id} email={m.email} />
                  </div>
                  {m.oauth_status === "connected" && (
                    <SignatureSection
                      mailboxId={m.id}
                      canImport={m.canImportSignature}
                      html={m.signature.html}
                      enabled={m.signature.enabled}
                      syncedLabel={m.signature.syncedAt ? formatDateTimeIST(m.signature.syncedAt) : null}
                      flagged={m.signature.flagged}
                    />
                  )}
                </div>
              </Disclosure>
            )}
          </div>
        );
      })}
    </section>
  );
}
