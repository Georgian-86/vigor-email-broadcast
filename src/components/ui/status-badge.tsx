import {
  Ban,
  CalendarClock,
  Check,
  CheckCheck,
  CircleAlert,
  CircleHelp,
  Clock,
  FilePen,
  FileText,
  Pause,
  Play,
  Send,
  type LucideIcon,
} from "lucide-react";
import type { CampaignStatus, MessageStatus } from "@/lib/db/types";
import { CAMPAIGN_STATUS, MESSAGE_STATUS } from "@/lib/copy/plain";
import { Badge, type BadgeTone } from "./badge";

type Spec = { label: string; tone: BadgeTone; Icon: LucideIcon };

// Color is never the only signal: every status pairs a tone with an icon and a word.
const MESSAGE: Record<MessageStatus, Spec> = {
  queued: { label: MESSAGE_STATUS.queued.label, tone: "neutral", Icon: Clock },
  sending: { label: MESSAGE_STATUS.sending.label, tone: "info", Icon: Send },
  sent: { label: MESSAGE_STATUS.sent.label, tone: "success", Icon: Check },
  drafted: { label: MESSAGE_STATUS.drafted.label, tone: "info", Icon: FileText },
  failed: { label: MESSAGE_STATUS.failed.label, tone: "danger", Icon: CircleAlert },
  cancelled: { label: MESSAGE_STATUS.cancelled.label, tone: "neutral", Icon: Ban },
  unknown: { label: MESSAGE_STATUS.unknown.label, tone: "warning", Icon: CircleHelp },
};

const CAMPAIGN: Record<CampaignStatus, Spec> = {
  draft: { label: CAMPAIGN_STATUS.draft, tone: "neutral", Icon: FilePen },
  scheduled: { label: CAMPAIGN_STATUS.scheduled, tone: "info", Icon: CalendarClock },
  running: { label: CAMPAIGN_STATUS.running, tone: "success", Icon: Play },
  paused: { label: CAMPAIGN_STATUS.paused, tone: "warning", Icon: Pause },
  completed: { label: CAMPAIGN_STATUS.completed, tone: "success", Icon: CheckCheck },
  cancelled: { label: CAMPAIGN_STATUS.cancelled, tone: "neutral", Icon: Ban },
};

export type StatusBadgeProps =
  | { kind: "message"; status: MessageStatus; className?: string }
  | { kind: "campaign"; status: CampaignStatus; className?: string };

export function StatusBadge(props: StatusBadgeProps) {
  const spec = props.kind === "message" ? MESSAGE[props.status] : CAMPAIGN[props.status];
  const { Icon } = spec;
  return (
    <Badge tone={spec.tone} className={props.className} icon={<Icon size={14} strokeWidth={1.75} aria-hidden />}>
      {spec.label}
    </Badge>
  );
}
