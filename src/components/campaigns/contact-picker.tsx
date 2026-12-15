"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const SHOWN = 200;

export type PickerContact = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  /** ISO time of a send within the last 14 days (Task 13 warning badge). */
  recent_at: string | null;
  /** Extra badges, e.g. "In this campaign". */
  tags?: { label: string; tone: "neutral" | "warning" | "info" }[];
};

function Checkbox(props: React.InputHTMLAttributes<HTMLInputElement> & { indeterminate?: boolean }) {
  const { indeterminate, ...rest } = props;
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  // On phones the label is a 44px touch target (simple UI Task 5); on desktop it adds no box. It
  // stops the click so a row's own click-to-toggle does not undo it.
  return (
    <label
      className="cursor-pointer max-sm:flex max-sm:size-11 max-sm:items-center max-sm:justify-center sm:contents"
      onClick={(e) => e.stopPropagation()}
    >
      <input ref={ref} type="checkbox" className="focus-ring size-4 cursor-pointer rounded-sm accent-accent" {...rest} />
    </label>
  );
}

const fullName = (c: PickerContact) => [c.first_name, c.last_name].filter(Boolean).join(" ");
const daysAgo = (iso: string) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
const recentBadge = (iso: string) => {
  const d = daysAgo(iso);
  return `Emailed ${d === 0 ? "today" : d === 1 ? "1 day ago" : `${d} days ago`}`;
};

/**
 * Searchable, multi-select table of team contacts (wizard contacts step and add-contacts flow).
 * The header checkbox selects every contact matching the search, not only the 200 shown.
 */
export function ContactPicker({
  contacts,
  selected,
  onChange,
  toolbar,
  limited,
}: {
  contacts: PickerContact[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  toolbar?: React.ReactNode;
  limited: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const filtered = q
    ? contacts.filter((c) => [c.email, c.first_name, c.last_name, c.company].some((v) => v?.toLowerCase().includes(q)))
    : contacts;
  const shown = filtered.slice(0, SHOWN);
  const allFiltered = filtered.length > 0 && filtered.every((c) => selected.has(c.id));
  const someFiltered = filtered.some((c) => selected.has(c.id));

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  };
  const setAll = (on: boolean) => {
    const next = new Set(selected);
    for (const c of filtered) {
      if (on) next.add(c.id);
      else next.delete(c.id);
    }
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          type="search"
          aria-label="Search contacts"
          placeholder="Search by name, email or company"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:max-w-sm"
        />
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            <span className="tabular font-mono text-text">{selected.size}</span> of{" "}
            <span className="tabular font-mono">{contacts.length}</span> selected
          </p>
          {toolbar}
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 max-sm:px-2">
              <Checkbox
                aria-label={allFiltered ? "Clear the listed contacts" : "Select the listed contacts"}
                checked={allFiltered}
                indeterminate={!allFiltered && someFiltered}
                onChange={(e) => setAll(e.target.checked)}
              />
            </TableHead>
            <TableHead>Person</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.length === 0 ? (
            <TableEmpty columns={2}>
              <EmptyState
                icon={<Users {...ICON} />}
                title="No matches"
                description={`No contact matches "${query.trim()}". Try part of an email address or a company name.`}
              />
            </TableEmpty>
          ) : (
            shown.map((c) => {
              const on = selected.has(c.id);
              return (
                <TableRow key={c.id} selected={on} onClick={() => toggle(c.id)} className="cursor-pointer">
                  <TableCell className="w-10 max-sm:px-2">
                    <Checkbox
                      aria-label={`Select ${c.email}`}
                      checked={on}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggle(c.id)}
                    />
                  </TableCell>
                  <TableCell className="min-w-0 max-w-xl whitespace-normal">
                    {/* Simple UI Task 4: who they are first, the address beneath. */}
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium text-text">{fullName(c) || <span className="text-faint">No name</span>}</span>
                        {c.company && <span className="text-muted">{c.company}</span>}
                        {c.recent_at && <Badge tone="warning">{recentBadge(c.recent_at)}</Badge>}
                        {c.tags?.map((t) => (
                          <Badge key={t.label} tone={t.tone}>
                            {t.label}
                          </Badge>
                        ))}
                      </span>
                      <span className="break-all font-mono text-xs text-muted">{c.email}</span>
                    </span>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      {(filtered.length > SHOWN || limited) && (
        <p className="text-xs text-faint">
          {filtered.length > SHOWN
            ? `Showing ${SHOWN} of ${filtered.length}. The header checkbox selects all ${filtered.length}; search to narrow the list.`
            : "Showing the first 2,000 contacts. Search to find others."}
        </p>
      )}
    </div>
  );
}
