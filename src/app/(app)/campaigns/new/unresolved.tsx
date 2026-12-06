import { Callout } from "@/components/ui/callout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { UnresolvedRow } from "@/lib/campaign/schedule";

/** Which contacts lack which placeholder values (up to 10 examples), and what to do about it. */
export function Unresolved({ rows, total }: { rows: UnresolvedRow[]; total: number }) {
  const field = rows[0]?.missing[0] ?? "company";
  return (
    <div className="flex flex-col gap-3">
      <Callout
        tone="danger"
        title={`${total} ${total === 1 ? "contact is" : "contacts are"} missing a value the template needs`}
      >
        Nothing was scheduled. Add a fallback in the template, for example{" "}
        <span className="font-mono text-text">{`{{${field}|your team}}`}</span>, or go back and leave these contacts out.
        {total > rows.length && ` The first ${rows.length} are listed.`}
      </Callout>
      <Table>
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
              <TableCell mono className="text-danger">
                {r.missing.map((m) => `{{${m}}}`).join(", ")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
