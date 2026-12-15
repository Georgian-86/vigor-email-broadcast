import Link from "next/link";
import { Meter, campaignProgressState } from "@/components/ui/meter";
import { StatusBadge } from "@/components/ui/status-badge";
import type { HomeCampaignRow } from "@/lib/campaign/queries";
import { campaignStatusSentence, progressTotal, progressUnit } from "@/lib/campaign/status-sentence";

/**
 * One campaign in a list: name, status word, one sentence on how it is going, and a thin progress
 * bar. The whole row is one link to the campaign.
 */
export function CampaignRow({ campaign: c, now }: { campaign: HomeCampaignRow; now: Date }) {
  const sentence = campaignStatusSentence(
    { ...c, mailbox: { min_gap_s: c.min_gap_s, max_gap_s: c.max_gap_s } },
    c.counts,
    c.access,
    now,
    c.daily,
  );
  const href = c.status === "draft" ? `/campaigns/new?id=${c.id}` : `/campaigns/${c.id}`;
  return (
    <li>
      <Link
        href={href}
        className="focus-ring flex flex-col gap-2 rounded-md p-4 transition-colors hover:bg-surface-2"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate font-medium text-text">{c.name}</span>
          <StatusBadge kind="campaign" status={c.status} />
        </span>
        <span className={sentence.tone === "warning" ? "text-sm text-warning" : "text-sm text-muted"}>
          {sentence.text}
        </span>
        {c.messages > 0 && (
          <Meter
            value={c.done}
            max={progressTotal(c)}
            label={`${c.name} progress`}
            tone="progress"
            unit={progressUnit(c.mode)}
            state={campaignProgressState(c.status)}
          />
        )}
      </Link>
    </li>
  );
}
