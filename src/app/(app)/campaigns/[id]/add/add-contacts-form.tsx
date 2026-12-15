"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, UserPlus } from "lucide-react";
import { ContactPicker } from "@/components/campaigns/contact-picker";
import { RecentContactsPanel } from "@/components/campaigns/recent-contacts-panel";
import { UNKNOWN_TAG, UnknownAck } from "@/components/campaigns/unknown-ack";
import { CopyFields, copyErrors, copyValue, type CopyValue } from "@/components/campaigns/copy-fields";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { AddRefusal } from "@/lib/campaign/add-contacts";
import type { AddableContact } from "@/lib/campaign/draft";
import type { UnresolvedRow } from "@/lib/campaign/schedule";
import { addContactsAction } from "../../actions";
import { WizardFooter } from "../../new/wizard-footer";
import { Unresolved } from "../../new/unresolved";

/**
 * Task 13: pick more contacts for an existing campaign (or upload a CSV through the import flow).
 * Recently contacted contacts stay selected and are shown with what they already received; a
 * contact whose last email Gmail never confirmed needs the explicit "may already have been
 * delivered" box. The server re-checks everything and reports anything it refused.
 */
export function AddContactsForm({
  campaignId,
  campaignName,
  contacts,
  limited,
  copies = { cc: [], bcc: [] },
  senderEmail,
}: {
  campaignId: string;
  campaignName: string;
  contacts: AddableContact[];
  limited: boolean;
  /** The campaign's latest CC and BCC: this batch starts from them (keep, edit or clear). */
  copies?: { cc: string[]; bcc: string[] };
  senderEmail?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());
  const [ack, setAck] = React.useState(false);
  const [copy, setCopy] = React.useState<CopyValue>(() => copyValue(copies));
  const copyInvalid = Object.keys(copyErrors(copy, senderEmail)).length > 0;
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [unresolved, setUnresolved] = React.useState<{ rows: UnresolvedRow[]; total: number; step: number } | null>(null);
  const [refused, setRefused] = React.useState<AddRefusal[]>([]);
  const back = `/campaigns/${campaignId}`;

  const picked = contacts.filter((c) => selected.has(c.id));
  const recentSelected = picked.filter((c) => c.recent_at).map((c) => c.id);
  const unknownSelected = picked.filter((c) => c.latest_unknown);
  const blocked = unknownSelected.length > 0 && !ack;

  async function add() {
    setBusy(true);
    setError(null);
    setUnresolved(null);
    setRefused([]);
    try {
      const res = await addContactsAction(campaignId, [...selected], ack, copy);
      if (!res.ok) {
        setError(res.error);
        if ("unresolved" in res) setUnresolved(res.unresolved);
        return;
      }
      if (res.refused.length) {
        setRefused(res.refused);
        setSelected(new Set(res.refused.map((r) => r.contactId)));
      }
      if (res.added > 0) {
        toast({
          title: `Added ${res.added} ${res.added === 1 ? "contact" : "contacts"} to ${campaignName}`,
          description: res.queued ? `${res.queued} queued to send with the campaign's pacing.` : undefined,
          tone: "success",
        });
      }
      if (res.refused.length === 0) router.push(back);
      else router.refresh();
    } catch {
      setError("We could not add the contacts. Nothing changed; try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Add contacts" className="flex flex-col gap-4">
      {error && !unresolved && (
        <Callout tone="danger" title="Contacts not added">
          {error}
        </Callout>
      )}
      {unresolved && <Unresolved rows={unresolved.rows} total={unresolved.total} step={unresolved.step} />}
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
        contacts={contacts.map((c) => ({
          ...c,
          tags: [
            ...(c.in_campaign ? [{ label: "In this campaign", tone: "neutral" as const }] : []),
            ...(c.latest_unknown ? [UNKNOWN_TAG] : []),
          ],
        }))}
        selected={selected}
        onChange={setSelected}
        limited={limited}
        toolbar={
          <Button asChild variant="ghost" size="sm">
            <Link href={`/contacts/import?campaign=${campaignId}`}>
              <Upload {...ICON} />
              Upload a CSV
            </Link>
          </Button>
        }
      />
      <RecentContactsPanel contactIds={recentSelected} />
      <UnknownAck count={unknownSelected.length} ack={ack} onAck={setAck} />
      <CopyFields
        value={copy}
        onChange={setCopy}
        senderEmail={senderEmail}
        description="Copied on every email to the contacts you add now, follow-ups included. They start as this campaign's last CC and BCC: keep, change or clear them. Contacts already in the campaign keep theirs."
      />
      <WizardFooter back={{ href: back, label: "Back to campaign" }}>
        <Button
          variant="primary"
          icon={<UserPlus {...ICON} />}
          disabled={selected.size === 0 || blocked || copyInvalid}
          loading={busy}
          onClick={add}
        >
          Add {selected.size} {selected.size === 1 ? "contact" : "contacts"}
        </Button>
      </WizardFooter>
    </section>
  );
}
