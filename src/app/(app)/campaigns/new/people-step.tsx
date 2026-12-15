"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { ContactPicker } from "@/components/campaigns/contact-picker";
import { RecentContactsPanel } from "@/components/campaigns/recent-contacts-panel";
import { UNKNOWN_TAG, UnknownAck } from "@/components/campaigns/unknown-ack";
import type { Refusal } from "@/lib/campaign/candidates";
import type { EligibleContact } from "@/lib/campaign/draft";
import { saveContactsAction } from "../actions";
import { WizardFooter, backTo, stepHref } from "./wizard-footer";

/**
 * Step 2, "Who should get it?" (plan 2026-12-15 simple UI, Task 4). Pick prospects from the team's contacts that can be emailed now (see listEligibleContacts).
 * Task 13: contacts the team emailed in the last 14 days are listed with a badge and, once
 * selected, a warning panel showing what they already received; the rep can still continue.
 * A contact whose latest email Gmail never confirmed needs the "may already have been delivered"
 * box; the server re-checks the whole selection and reports anything it refused.
 * A searchable, selectable table is the simplest thing that works: contacts carry no owner or
 * import-batch column, and imports linked with ?campaign= arrive here preselected.
 */
export function PeopleStep({ campaignId, contacts, limited }: { campaignId: string; contacts: EligibleContact[]; limited: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = React.useState(() => new Set(contacts.filter((c) => c.selected).map((c) => c.id)));
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [ack, setAck] = React.useState(false);
  const [refused, setRefused] = React.useState<Refusal[]>([]);
  const importHref = `/contacts/import?campaign=${campaignId}`;
  // Task 13: recently contacted contacts stay selectable; the panel warns with what they received.
  const recentSelected = contacts.filter((c) => c.recent_at && selected.has(c.id)).map((c) => c.id);
  const unknownSelected = contacts.filter((c) => c.latest_unknown && selected.has(c.id)).length;
  const blocked = unknownSelected > 0 && !ack;

  async function next() {
    setBusy(true);
    setError(null);
    setRefused([]);
    try {
      const res = await saveContactsAction(campaignId, [...selected], ack);
      if (!res.ok) setError(res.error);
      else if (res.refused.length > 0) {
        // Saved without them; show why and let the rep continue or adjust.
        setRefused(res.refused);
        const out = new Set(res.refused.map((r) => r.contactId));
        setSelected(new Set([...selected].filter((id) => !out.has(id))));
        router.refresh();
      } else router.push(stepHref(campaignId, "followups"));
    } catch {
      setError("We could not save the selection. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  if (contacts.length === 0) {
    return (
      <>
        <section aria-label="People" className="rounded-md bg-surface-1 shadow-raised">
          <EmptyState
            icon={<Users {...ICON} />}
            title="Nobody ready to email yet"
            description="Upload a list for this campaign. People on the do-not-email list, and people with an email still waiting to go out, are left out."
            action={
              <Button asChild variant="primary">
                <Link href={importHref}>
                  <Upload {...ICON} />
                  Upload a list
                </Link>
              </Button>
            }
          />
        </section>
        <WizardFooter back={backTo(campaignId, "email")}>{null}</WizardFooter>
      </>
    );
  }

  return (
    <section aria-label="People" className="flex flex-col gap-4">
      {error && (
        <Callout tone="danger" title="Selection not saved">
          {error}
        </Callout>
      )}
      {refused.length > 0 && (
        <Callout tone="warning" title={`${refused.length} not added`}>
          <ul className="flex flex-col gap-1" aria-label="Not added">
            {refused.map((r) => (
              <li key={r.contactId}>
                <span className="font-mono text-text">{r.email}</span> {r.message}
              </li>
            ))}
          </ul>
        </Callout>
      )}
      <ContactPicker
        contacts={contacts.map((c) => (c.latest_unknown ? { ...c, tags: [UNKNOWN_TAG] } : c))}
        selected={selected}
        onChange={setSelected}
        limited={limited}
        toolbar={
          <Button asChild variant="ghost" size="sm">
            <Link href={importHref}>
              <Upload {...ICON} />
              Upload a list
            </Link>
          </Button>
        }
      />
      <RecentContactsPanel contactIds={recentSelected} />
      <UnknownAck count={unknownSelected} ack={ack} onAck={setAck} />
      <WizardFooter back={backTo(campaignId, "email")}>
        <Button variant="primary" disabled={selected.size === 0 || blocked} loading={busy} onClick={next}>
          Continue with {selected.size} {selected.size === 1 ? "person" : "people"}
        </Button>
      </WizardFooter>
    </section>
  );
}
