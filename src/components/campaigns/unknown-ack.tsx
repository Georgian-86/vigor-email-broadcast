"use client";

import { Callout } from "@/components/ui/callout";
import { UNKNOWN_ACK } from "@/lib/copy/plain";

/**
 * Task 13: selected contacts whose latest email Gmail never confirmed ('unknown') can only be
 * emailed again once the rep confirms it may already have been delivered. The server records the
 * confirmation (campaign_contacts.unknown_ack_at / messages.recent_contact_ack_at) and refuses the
 * contact without it, so this box is a convenience, not the guard.
 */
export function UnknownAck({ count, ack, onAck }: { count: number; ack: boolean; onAck: (on: boolean) => void }) {
  if (count === 0) return null;
  return (
    <Callout tone="warning" title={UNKNOWN_ACK.title(count)}>
      <p>{UNKNOWN_ACK.body}</p>
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-text">
        <input
          type="checkbox"
          className="focus-ring size-4 cursor-pointer rounded-sm accent-accent"
          checked={ack}
          onChange={(e) => onAck(e.target.checked)}
        />
        {UNKNOWN_ACK.checkbox}
      </label>
    </Callout>
  );
}

export const UNKNOWN_TAG = { label: UNKNOWN_ACK.tag, tone: "warning" as const };
