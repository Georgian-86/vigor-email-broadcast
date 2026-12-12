"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Download, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { previewDocument, usePalette } from "@/components/ui/email-preview";
import { signatureImageSources } from "@/lib/gmail/plain-html";
import { ICON } from "@/components/ui/icon";
import { Switch } from "@/components/ui/switch";
import { signatureResultCopy } from "@/lib/gmail/signature-copy";
import type { FlaggedLink } from "@/lib/gmail/signature-policy";
import { refreshSignatureAction, setSignatureEnabledAction } from "./signature-actions";

export interface SignatureSectionProps {
  mailboxId: string;
  /** The stored grant includes gmail.readonly. */
  canImport: boolean;
  html: string | null;
  enabled: boolean;
  /** Formatted on the server; null when never imported. */
  syncedLabel: string | null;
  flagged: FlaggedLink[];
}

/** Posts to the connect route (Origin + session checked there), like the card's Connect button. */
function ReconnectToImport() {
  return (
    <form action="/api/gmail/connect" method="post">
      <Button type="submit" variant="secondary" size="sm" icon={<RefreshCw {...ICON} />}>
        Reconnect to import your signature
      </Button>
    </form>
  );
}

export function SignatureSection({ mailboxId, canImport, html, enabled, syncedLabel, flagged }: SignatureSectionProps) {
  const router = useRouter();
  const palette = usePalette();
  const [busy, setBusy] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [on, setOn] = React.useState(enabled);
  const [notice, setNotice] = React.useState<ReturnType<typeof signatureResultCopy> | null>(null);
  React.useEffect(() => setOn(enabled), [enabled]);
  const imported = syncedLabel !== null;
  const labelId = `sig-switch-${mailboxId}`;

  async function refresh() {
    setBusy(true);
    setNotice(null);
    try {
      const { result } = await refreshSignatureAction(mailboxId);
      setNotice(
        result === "forbidden"
          ? { tone: "danger", title: "You can only change your own mailbox" }
          : signatureResultCopy(result),
      );
      router.refresh();
    } catch {
      setNotice(signatureResultCopy("gmail_error"));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(next: boolean) {
    setSaving(true);
    setOn(next);
    try {
      const r = await setSignatureEnabledAction(mailboxId, next);
      if (!r.ok) {
        setOn(!next);
        setNotice({ tone: "danger", title: "Not saved", body: r.error });
      } else {
        router.refresh();
      }
    } catch {
      setOn(!next);
      setNotice({ tone: "danger", title: "Not saved", body: "We could not save that. Try again in a moment." });
    } finally {
      setSaving(false);
    }
  }

  const refreshButton = canImport ? (
    <Button variant="ghost" size="sm" icon={<RefreshCw {...ICON} />} loading={busy} onClick={refresh}>
      Refresh signature
    </Button>
  ) : (
    <ReconnectToImport />
  );

  return (
    <section aria-label="Signature" className="flex flex-col gap-3 border-t border-border pt-4">
      <h3 className="text-sm font-medium text-text">Signature</h3>
      {notice && (
        <Callout tone={notice.tone === "success" ? "info" : notice.tone} title={notice.title}>
          {notice.body}
        </Callout>
      )}

      {!imported ? (
        <div className="flex flex-col gap-3">
          <p className="max-w-prose text-sm text-muted">
            Add your Gmail signature to the emails you send from here. Your logo is kept; other images are removed to keep cold emails out of spam.
          </p>
          <div>
            {canImport ? (
              <Button variant="secondary" size="sm" icon={<Download {...ICON} />} loading={busy} onClick={refresh}>
                Import signature
              </Button>
            ) : (
              <ReconnectToImport />
            )}
          </div>
        </div>
      ) : !html ? (
        <div className="flex flex-col gap-3">
          <p className="max-w-prose text-sm text-muted">Your Gmail signature is empty. Add one in Gmail settings, then refresh it here.</p>
          <div className="flex flex-wrap items-center gap-3">
            {refreshButton}
            <span className="text-xs text-faint">Last synced {syncedLabel}</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="rounded-md border border-border bg-surface-2 p-4">
            {palette && (
              <iframe
                title="Your signature as recipients see it"
                sandbox=""
                referrerPolicy="no-referrer"
                srcDoc={previewDocument(html, palette, signatureImageSources(html))}
                className="block h-32 w-full border-0"
              />
            )}
          </div>
          <p className="text-xs text-faint">Your logo is kept; other images are removed to keep cold emails out of spam.</p>
          {flagged.length > 0 && (
            <div className="flex flex-col gap-1 text-sm text-warning" role="note">
              {flagged.map((f) => (
                <p key={`${f.text}|${f.href}`} className="flex items-start gap-2">
                  <TriangleAlert {...ICON} className="mt-0.5 shrink-0" />
                  <span className="min-w-0 wrap-break-word">
                    The link shown as <span className="font-mono">{f.text}</span> goes to{" "}
                    <span className="font-mono">{f.href}</span>. Spam filters distrust links like this; fix it in Gmail settings.
                  </span>
                </p>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Switch
              checked={on}
              onCheckedChange={toggle}
              disabled={saving}
              aria-labelledby={labelId}
            />
            <span id={labelId} className="text-sm text-text">
              Add to my emails
            </span>
          </div>
          <p className="max-w-prose text-xs text-faint">
            In Draft mode the signature is already included; don&rsquo;t add it again in Gmail.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {refreshButton}
            <span className="text-xs text-faint">Last synced {syncedLabel}</span>
          </div>
        </div>
      )}
    </section>
  );
}
