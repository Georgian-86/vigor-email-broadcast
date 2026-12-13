"use client";

import * as React from "react";
import { Callout } from "@/components/ui/callout";
import { recentContactsAction } from "@/app/(app)/campaigns/actions";
import type { RecentView } from "@/lib/campaign/recent-view";
import { recentLabel } from "@/lib/campaign/format";

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** Shown when a stored body is gone (purged after 30 days) or predates Task 13. */
export const PREVIEW_UNAVAILABLE = "Preview not available (older than 30 days or sent before this feature)";

/**
 * Task 13 warning (never a block): for each selected contact the team emailed in the last 14 days
 * (sent, drafted in Gmail, or may have been delivered), who sent it, when, from which campaign (a
 * link only when the viewer may open it), the subject and an expandable preview of the plain-text
 * part as sent. `contactIds` should be the selected contacts already flagged as recent; the panel
 * looks them up (one shared query) whenever the set changes. Text is rendered as text: React
 * escapes it, so nothing in a stored body is ever interpreted as HTML.
 */
export function RecentContactsPanel({ contactIds }: { contactIds: string[] }) {
  const [recent, setRecent] = React.useState<RecentView[] | null>(null);
  const [error, setError] = React.useState(false);
  const key = [...contactIds].sort().join(",");

  React.useEffect(() => {
    if (!key) {
      setRecent([]);
      return;
    }
    let live = true;
    const t = setTimeout(async () => {
      try {
        const res = await recentContactsAction(key.split(","));
        if (!live) return;
        if (res.ok) {
          setRecent(res.recent);
          setError(false);
        } else setError(true);
      } catch {
        if (live) setError(true);
      }
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [key]);

  if (!key) return null;
  if (error) {
    return (
      <Callout tone="warning" title="Some selected contacts were emailed recently">
        We could not load the details just now. You can still continue.
      </Callout>
    );
  }
  if (!recent || recent.length === 0) return null;

  return (
    <section aria-label="Recently contacted" className="flex flex-col gap-3">
      <Callout
        tone="warning"
        title={`${recent.length} selected ${recent.length === 1 ? "contact was" : "contacts were"} emailed by the team in the last 14 days`}
      >
        They are included. Check what they already received before you continue, or clear them from the selection.
      </Callout>
      <ul className="flex flex-col divide-y divide-border rounded-md bg-surface-1 shadow-raised">
        {recent.map((r) => (
          <li key={r.contactId} className="flex flex-col gap-2 p-4" data-testid="recent-contact">
            <p className="font-mono text-sm text-text">{r.email}</p>
            {r.messages.map((m, i) => (
              <div key={i} className="flex flex-col gap-1 text-sm">
                <p className="text-muted">
                  <span className="text-warning">{recentLabel(m.daysAgo, m.senderName, m.kind)}</span>
                  {" · "}
                  <span className="tabular font-mono">{when.format(new Date(m.sentAt))}</span>
                  {" · from "}
                  <span className="font-mono">{m.mailboxEmail}</span>
                  {" · "}
                  {m.campaignId ? (
                    <a className="focus-ring rounded-sm underline hover:text-accent-text" href={`/campaigns/${m.campaignId}`}>
                      {m.campaignName}
                    </a>
                  ) : (
                    <span>{m.campaignName}</span>
                  )}
                </p>
                <p className="text-text">
                  <span className="text-muted">Subject: </span>
                  {m.subject ?? "(no subject)"}
                </p>
                <details className="group">
                  <summary className="focus-ring w-fit cursor-pointer rounded-sm text-accent-text">Preview</summary>
                  {m.bodyText === null ? (
                    <p className="pt-2 text-muted">{PREVIEW_UNAVAILABLE}</p>
                  ) : (
                    <pre className="mt-2 max-h-72 overflow-auto rounded-md bg-surface-2 p-3 font-mono text-xs whitespace-pre-wrap text-text">
                      {m.bodyText}
                    </pre>
                  )}
                </details>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
