"use client";

import { Callout } from "@/components/ui/callout";

/**
 * Task 13: selected contacts whose latest email Gmail never confirmed ('unknown') can only be
 * emailed again once the rep confirms it may already have been delivered. The server records the
 * confirmation (campaign_contacts.unknown_ack_at / messages.recent_contact_ack_at) and refuses the
 * contact without it, so this box is a convenience, not the guard.
 */
export function UnknownAck({ count, ack, onAck }: { count: number; ack: boolean; onAck: (on: boolean) => void }) {
  if (count === 0) return null;
  return (
    <Callout
      tone="warning"
      title={`Gmail never confirmed the last email to ${count === 1 ? "1 selected contact" : `${count} selected contacts`}`}
    >
      <p>Check Sent in Gmail first: it may already have been delivered.</p>
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-text">
        <input
          type="checkbox"
          className="focus-ring size-4 cursor-pointer rounded-sm accent-accent"
          checked={ack}
          onChange={(e) => onAck(e.target.checked)}
        />
        I understand this may already have been delivered
      </label>
    </Callout>
  );
}

export const UNKNOWN_TAG = { label: "Delivery unconfirmed", tone: "warning" as const };
