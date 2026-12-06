"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EligibleContact } from "@/lib/campaign/draft";
import { saveContactsAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

const SHOWN = 200;

function Checkbox(props: React.InputHTMLAttributes<HTMLInputElement> & { indeterminate?: boolean }) {
  const { indeterminate, ...rest } = props;
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return <input ref={ref} type="checkbox" className="focus-ring size-4 cursor-pointer rounded-sm accent-accent" {...rest} />;
}

/**
 * Pick prospects from the team's contacts that can be emailed now (see listEligibleContacts).
 * A searchable, selectable table is the simplest thing that works: contacts carry no owner or
 * import-batch column, and imports linked with ?campaign= arrive here preselected.
 */
export function ContactsStep({ campaignId, contacts, limited }: { campaignId: string; contacts: EligibleContact[]; limited: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = React.useState(() => new Set(contacts.filter((c) => c.selected).map((c) => c.id)));
  const [query, setQuery] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const importHref = `/contacts/import?campaign=${campaignId}`;

  const q = query.trim().toLowerCase();
  const filtered = q
    ? contacts.filter((c) =>
        [c.email, c.first_name, c.last_name, c.company].some((v) => v?.toLowerCase().includes(q)),
      )
    : contacts;
  const shown = filtered.slice(0, SHOWN);
  const allFiltered = filtered.length > 0 && filtered.every((c) => selected.has(c.id));
  const someFiltered = filtered.some((c) => selected.has(c.id));

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const setAll = (on: boolean) =>
    setSelected((s) => {
      const next = new Set(s);
      for (const c of filtered) {
        if (on) next.add(c.id);
        else next.delete(c.id);
      }
      return next;
    });

  async function next() {
    setBusy(true);
    setError(null);
    try {
      const res = await saveContactsAction(campaignId, [...selected]);
      if (!res.ok) setError(res.error);
      else router.push(stepHref(campaignId, "template"));
    } catch {
      setError("We could not save the selection. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (contacts.length === 0) {
    return (
      <section aria-label="Contacts" className="rounded-md bg-surface-1 shadow-raised">
        <EmptyState
          icon={<Users {...ICON} />}
          title="No contacts ready to email"
          description="Import a list for this campaign. Contacts already emailed by the team, suppressed or in another live campaign are left out."
          action={
            <Button asChild variant="primary">
              <Link href={importHref}>
                <Upload {...ICON} />
                Import contacts
              </Link>
            </Button>
          }
        />
      </section>
    );
  }

  return (
    <section aria-label="Contacts" className="flex flex-col gap-4">
      {error && (
        <Callout tone="danger" title="Selection not saved">
          {error}
        </Callout>
      )}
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
          <Button asChild variant="ghost" size="sm">
            <Link href={importHref}>
              <Upload {...ICON} />
              Import more
            </Link>
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label={allFiltered ? "Clear the listed contacts" : "Select the listed contacts"}
                checked={allFiltered}
                indeterminate={!allFiltered && someFiltered}
                onChange={(e) => setAll(e.target.checked)}
              />
            </TableHead>
            <TableHead>Email</TableHead>
            <TableHead className="max-sm:hidden">Name</TableHead>
            <TableHead className="max-md:hidden">Company</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.length === 0 ? (
            <TableEmpty columns={4}>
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
                  <TableCell className="w-10">
                    <Checkbox
                      aria-label={`Select ${c.email}`}
                      checked={on}
                      onClick={(e) => e.stopPropagation()}
                      onChange={() => toggle(c.id)}
                    />
                  </TableCell>
                  <TableCell mono className="max-w-64 truncate">
                    {c.email}
                  </TableCell>
                  <TableCell className="max-w-48 truncate max-sm:hidden">
                    {[c.first_name, c.last_name].filter(Boolean).join(" ") || <span className="text-faint">No name</span>}
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-muted max-md:hidden">
                    {c.company || <span className="text-faint">No company</span>}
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
      <WizardFooter back={{ href: "/campaigns", label: "Campaigns" }}>
        <Button variant="primary" disabled={selected.size === 0} loading={busy} onClick={next}>
          Continue with {selected.size} {selected.size === 1 ? "contact" : "contacts"}
        </Button>
      </WizardFooter>
    </section>
  );
}
