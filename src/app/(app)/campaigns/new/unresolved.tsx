import { Callout } from "@/components/ui/callout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { UnresolvedRow } from "@/lib/campaign/schedule";

/** Which contacts lack which placeholder values (up to 10 examples), and what to do about it. */
export function Unresolved({
  rows,
  total,
  step = 0,
  verb = "Nothing was scheduled.",
}: {
  rows: UnresolvedRow[];
  total: number;
  /** Task 20 fix 1: 0 = the first email's template, 1..4 = that follow-up's. */
  step?: number;
  verb?: string;
}) {
  const field = rows[0]?.missing[0] ?? "company";
  const which = step > 0 ? `Follow-up ${step}: ` : "";
  return (
    <div className="flex flex-col gap-3">
      <Callout
        tone="danger"
        title={`${which}${total} ${total === 1 ? "contact is" : "contacts are"} missing a value ${step > 0 ? "its" : "the"} template needs`}
      >
        {verb} Add a fallback in {step > 0 ? `follow-up ${step}'s template` : "the template"}, for example{" "}
        <span className="font-mono text-text">{`{{${field}|your team}}`}</span>, or go back and leave these contacts out.
        {total > rows.length && ` The first ${rows.length} are listed.`}
      </Callout>
      <Table stack>
        <TableHeader>
          <TableRow>
            <TableHead>Contact</TableHead>
            <TableHead>Missing</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.email}>
              <TableCell mono className="max-w-72 truncate">
                {r.email}
              </TableCell>
              <TableCell label="Missing" mono className="text-danger">
                {r.missing.map((m) => `{{${m}}}`).join(", ")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
