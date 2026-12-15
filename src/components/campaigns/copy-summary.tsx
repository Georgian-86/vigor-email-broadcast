/**
 * CC and BCC rows for a campaign's "About this campaign" list (owner request 2026-12-15). Shows the
 * latest ones; when an earlier batch was queued with different ones, says that those people keep theirs.
 */
export function CopySummary({ copies, vary }: { copies: { cc: string[]; bcc: string[] }; vary: boolean }) {
  const row = (label: string, list: string[], note?: string) => (
    <div className="flex flex-col gap-1 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="min-w-0 text-text wrap-break-word">
        {list.length ? <span className="font-mono">{list.join(", ")}</span> : "None"}
        {note && <span className="mt-1 block text-xs text-muted">{note}</span>}
      </dd>
    </div>
  );
  return (
    <>
      {row(vary ? "CC, latest batch" : "CC", copies.cc)}
      {row(
        vary ? "BCC, latest batch" : "BCC",
        copies.bcc,
        vary ? "Contacts added earlier keep the CC and BCC they were added with." : undefined,
      )}
    </>
  );
}
