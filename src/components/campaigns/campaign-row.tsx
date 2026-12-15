import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Meter } from "@/components/ui/meter";
import { StatusBadge } from "@/components/ui/status-badge";
import { ICON } from "@/components/ui/icon";
import type { StatusSentence } from "@/lib/campaign/status-sentence";
import type { CampaignStatus, MessageStatus } from "@/lib/db/types";

export type CampaignRowData = {
  id: string;
  name: string;
  status: CampaignStatus;
  mode: "send" | "draft";
  counts: Partial<Record<MessageStatus, number>>;
  sentence: StatusSentence;
};

/** Progress state for the campaign meter: finished is success, stopped is muted, never red. */
export function progressState(status: CampaignStatus): "active" | "done" | "stopped" {
  if (status === "completed") return "done";
  if (status === "cancelled") return "stopped";
  return "active";
}

/** One campaign as a single link: name, status, how it is going in one sentence, and a thin bar. */
export function CampaignRow({ c }: { c: CampaignRowData }) {
  const total = (Object.values(c.counts) as number[]).reduce((a, b) => a + b, 0);
  const done = (c.counts.sent ?? 0) + (c.counts.drafted ?? 0);
  return (
    <li>
      <Link
        href={`/campaigns/${c.id}`}
        className="focus-ring group flex items-center gap-4 rounded-md px-4 py-4 transition-colors hover:bg-surface-2"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="truncate text-sm font-medium text-text">{c.name}</span>
            <StatusBadge kind="campaign" status={c.status} />
          </div>
          <p className="text-sm text-muted">{c.sentence.text}</p>
          {total > 0 && (
            <Meter
              value={done}
              max={total}
              label={`${c.name} progress`}
              tone="progress"
              state={progressState(c.status)}
              unit={c.mode === "draft" ? "drafted" : "sent"}
              className="max-w-md"
            />
          )}
        </div>
        <ChevronRight {...ICON} className="shrink-0 text-faint group-hover:text-muted" />
      </Link>
    </li>
  );
}
