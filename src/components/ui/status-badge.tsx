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
import { Badge, type BadgeTone } from "./badge";

type Spec = { label: string; tone: BadgeTone; Icon: LucideIcon };

// Color is never the only signal: every status pairs a tone with an icon and a word.
const MESSAGE: Record<MessageStatus, Spec> = {
  queued: { label: "Queued", tone: "neutral", Icon: Clock },
  sending: { label: "Sending", tone: "info", Icon: Send },
  sent: { label: "Sent", tone: "success", Icon: Check },
  drafted: { label: "Drafted", tone: "info", Icon: FileText },
  failed: { label: "Failed", tone: "danger", Icon: CircleAlert },
  cancelled: { label: "Cancelled", tone: "neutral", Icon: Ban },
  unknown: { label: "Unknown", tone: "warning", Icon: CircleHelp },
};

const CAMPAIGN: Record<CampaignStatus, Spec> = {
  draft: { label: "Draft", tone: "neutral", Icon: FilePen },
  scheduled: { label: "Scheduled", tone: "info", Icon: CalendarClock },
  running: { label: "Running", tone: "success", Icon: Play },
  paused: { label: "Paused", tone: "warning", Icon: Pause },
  completed: { label: "Completed", tone: "neutral", Icon: CheckCheck },
  cancelled: { label: "Cancelled", tone: "neutral", Icon: Ban },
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
