/**
 * CC and BCC rows for a campaign's details list (owner request 2026-12-15). Shows the latest ones;
 * when an earlier batch was queued with different ones, says that those contacts keep theirs.
 */
export function CopySummary({ copies, vary }: { copies: { cc: string[]; bcc: string[] }; vary: boolean }) {
  const row = (label: string, list: string[]) => (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-text wrap-break-word">
        {list.length ? <span className="font-mono">{list.join(", ")}</span> : "None"}
      </dd>
    </div>
  );
  return (
    <>
      {row(vary ? "CC, latest batch" : "CC", copies.cc)}
      {row(vary ? "BCC, latest batch" : "BCC", copies.bcc)}
      {vary && (
        <p className="text-xs text-muted">Contacts added earlier keep the CC and BCC they were added with.</p>
      )}
    </>
  );
}
