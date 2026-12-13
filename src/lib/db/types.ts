// Hand-written row types mirroring supabase/migrations. Keep in sync with the schema.

export type UserRole = "rep" | "admin";
export type MailboxStatus = "warming" | "active" | "paused";
export type MailboxAuthMode = "dwd" | "oauth";
export type MailboxOauthStatus = "connected" | "needs_reconnect";
export type ContactStatus = "new" | "contacted" | "replied" | "bounced" | "unsubscribed";
export type SuppressionKind = "email" | "domain";
export type SuppressionReason =
  | "unsubscribe"
  | "bounce"
  | "complaint"
  | "manual"
  | "client"
  | "competitor";
export type CampaignMode = "draft" | "send";
export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "running"
  | "paused"
  | "completed"
  | "cancelled";
export type CampaignContactStatus =
  | "active"
  | "replied"
  | "bounced"
  | "unsubscribed"
  | "completed"
  | "skipped";
export type MessageStatus =
  | "queued"
  | "sending"
  | "sent"
  | "drafted"
  | "failed"
  | "cancelled"
  | "unknown";

/** timestamptz columns come back from node-postgres as Date. */
export interface Profile {
  id: string;
  created_at: Date;
  email: string;
  full_name: string | null;
  role: UserRole;
}

export interface Mailbox {
  id: string;
  created_at: Date;
  email: string;
  owner_id: string;
  status: MailboxStatus;
  warmup_started_on: string | null;
  max_daily: number;
  min_gap_s: number;
  max_gap_s: number;
  next_send_at: Date | null;
  paused_reason: string | null;
  auth_mode: MailboxAuthMode;
  oauth_status: MailboxOauthStatus | null;
  /** OAuth error code only (never a token or message body). */
  oauth_error: string | null;
  oauth_connected_at: Date | null;
  /** Cleaned Gmail signature (signature-policy.ts); written only by the signature actions. */
  signature_html: string | null;
  signature_text: string | null;
  signature_synced_at: Date | null;
  signature_enabled: boolean;
}

export interface Contact {
  id: string;
  created_at: Date;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  domain: string | null;
  custom: Record<string, unknown>;
  status: ContactStatus;
  last_contacted_at: Date | null;
  last_contacted_by: string | null;
}

export interface Suppression {
  id: string;
  created_at: Date;
  kind: SuppressionKind;
  value: string;
  reason: SuppressionReason;
  created_by: string | null;
}

export interface Template {
  id: string;
  created_at: Date;
  owner_id: string;
  name: string;
  subject: string;
  body_text: string;
  body_html: string | null;
}

export interface Campaign {
  id: string;
  created_at: Date;
  owner_id: string;
  mailbox_id: string;
  name: string;
  mode: CampaignMode;
  status: CampaignStatus;
  timezone: string;
  window_start: string;
  window_end: string;
  /** ISO weekdays, 1 = Monday .. 7 = Sunday */
  send_days: number[];
  start_at: Date | null;
}

export interface CampaignStep {
  id: string;
  created_at: Date;
  campaign_id: string;
  /** 0 is the first touch; 1..4 are follow-ups (0013). */
  step_no: 0 | 1 | 2 | 3 | 4;
  template_id: string;
  delay_days: number;
}

export interface Attachment {
  id: string;
  created_at: Date;
  campaign_id: string;
  storage_path: string;
  filename: string;
  mime: string;
  size_bytes: number;
}

export interface CampaignContact {
  id: string;
  created_at: Date;
  campaign_id: string;
  contact_id: string;
  vars: Record<string, unknown>;
  status: CampaignContactStatus;
  gmail_thread_id: string | null;
  /** 1 for the first addition; each re-addition of the contact to the campaign is the next round. */
  round: number;
}

export interface Message {
  id: string;
  created_at: Date;
  campaign_contact_id: string;
  /** 0 is the first touch; 1..4 are follow-ups (0013). */
  step_no: 0 | 1 | 2 | 3 | 4;
  mailbox_id: string;
  due_at: Date;
  status: MessageStatus;
  gmail_message_id: string | null;
  gmail_thread_id: string | null;
  rfc822_message_id: string | null;
  subject: string | null;
  sent_at: Date | null;
  error: string | null;
  claimed_at: Date | null;
  attempt: number;
  /** Rendered plain-text part as sent; written at the 'sending' commit, purged after 30 days. */
  body_text: string | null;
  /** Set when a rep confirmed re-adding a contact whose latest message was 'unknown'. */
  recent_contact_ack_at: Date | null;
  /** Follow-ups only: when the engine last found the thread free of replies (0013). */
  reply_checked_at: Date | null;
}

export interface AppEvent {
  id: string;
  created_at: Date;
  type: string;
  actor_id: string | null;
  entity: string;
  entity_id: string | null;
  payload: Record<string, unknown>;
}
