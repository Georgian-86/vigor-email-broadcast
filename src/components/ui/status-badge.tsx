import {
  Ban,
  CalendarClock,
  Check,
  CheckCheck,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Clock,
  FilePen,
  FileText,
  Pause,
  Play,
  Reply,
  Send,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { CampaignStatus, ContactStatus, MailboxStatus, MessageStatus } from "@/lib/db/types";
import { CAMPAIGN_STATUS, CONTACT_STATUS, MAILBOX_STATUS, MESSAGE_STATUS } from "@/lib/copy/plain";
import { Badge, type BadgeTone } from "./badge";
import { Tooltip } from "./tooltip";

type Spec = { label: string; tone: BadgeTone; Icon: LucideIcon };

// Color is never the only signal: every status pairs a tone with an icon and a word.
// The words come from the plain-language copy module; internal status names never show.
const MESSAGE: Record<MessageStatus, Spec> = {
  queued: { label: MESSAGE_STATUS.queued.label, tone: "neutral", Icon: Clock },
  sending: { label: MESSAGE_STATUS.sending.label, tone: "info", Icon: Send },
  sent: { label: MESSAGE_STATUS.sent.label, tone: "success", Icon: Check },
  drafted: {
    label: MESSAGE_STATUS.drafted.label,
    tone: "info",
    Icon: FileText,
  },
  failed: {
    label: MESSAGE_STATUS.failed.label,
    tone: "danger",
    Icon: CircleAlert,
  },
  cancelled: {
    label: MESSAGE_STATUS.cancelled.label,
    tone: "neutral",
    Icon: Ban,
  },
  unknown: {
    label: MESSAGE_STATUS.unknown.label,
    tone: "warning",
    Icon: CircleHelp,
  },
};

const CAMPAIGN: Record<CampaignStatus, Spec> = {
  draft: { label: CAMPAIGN_STATUS.draft, tone: "neutral", Icon: FilePen },
  scheduled: {
    label: CAMPAIGN_STATUS.scheduled,
    tone: "info",
    Icon: CalendarClock,
  },
  running: { label: CAMPAIGN_STATUS.running, tone: "success", Icon: Play },
  paused: { label: CAMPAIGN_STATUS.paused, tone: "warning", Icon: Pause },
  completed: {
    label: CAMPAIGN_STATUS.completed,
    tone: "neutral",
    Icon: CheckCheck,
  },
  cancelled: { label: CAMPAIGN_STATUS.cancelled, tone: "neutral", Icon: Ban },
};

/** A contact's team-wide state (contacts list, simple UI Task 6). */
const CONTACT: Record<ContactStatus, Spec> = {
  new: { label: CONTACT_STATUS.new, tone: "neutral", Icon: Clock },
  contacted: { label: CONTACT_STATUS.contacted, tone: "info", Icon: Send },
  replied: { label: CONTACT_STATUS.replied, tone: "success", Icon: Reply },
  bounced: { label: CONTACT_STATUS.bounced, tone: "danger", Icon: CircleAlert },
  unsubscribed: {
    label: CONTACT_STATUS.unsubscribed,
    tone: "neutral",
    Icon: Ban,
  },
};

/** A sending mailbox's state (Mailboxes, sidebar quota card; simple UI Task 7). */
const MAILBOX: Record<MailboxStatus, Spec> = {
  warming: { label: MAILBOX_STATUS.warming, tone: "warning", Icon: TrendingUp },
  active: { label: MAILBOX_STATUS.active, tone: "success", Icon: CircleCheck },
  paused: { label: MAILBOX_STATUS.paused, tone: "danger", Icon: Pause },
};

/** Statuses that need explaining: a rep has to act on these, so the badge carries the help text. */
const HELP_STATUSES: ReadonlySet<MessageStatus> = new Set(["unknown", "failed"]);

export type StatusBadgeProps =
  | {
      kind: "message";
      status: MessageStatus;
      /** Show the plain-language help as a tooltip on "Check Gmail" and "Didn't send". Default true. */
      help?: boolean;
      className?: string;
    }
  | { kind: "campaign"; status: CampaignStatus; className?: string }
  | { kind: "contact"; status: ContactStatus; className?: string }
  | { kind: "mailbox"; status: MailboxStatus; className?: string };

export function StatusBadge(props: StatusBadgeProps) {
  const spec =
    props.kind === "message"
      ? MESSAGE[props.status]
      : props.kind === "contact"
        ? CONTACT[props.status]
        : props.kind === "mailbox"
          ? MAILBOX[props.status]
          : CAMPAIGN[props.status];
  const { Icon } = spec;
  const badge = (
    <Badge tone={spec.tone} className={props.className} icon={<Icon size={14} strokeWidth={1.75} aria-hidden />}>
      {spec.label}
    </Badge>
  );
  if (props.kind !== "message" || props.help === false || !HELP_STATUSES.has(props.status)) return badge;
  // Focusable so keyboard and screen-reader users reach the help too; Radix links it by aria-describedby.
  return (
    <Tooltip content={MESSAGE_STATUS[props.status].help}>
      <span tabIndex={0} className="focus-ring inline-flex cursor-help rounded-sm">
        {badge}
      </span>
    </Tooltip>
  );
}
