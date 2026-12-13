import type { UserRole } from "@/lib/db/types";
import type { RecentContact, RecentKind } from "./recent";

/**
 * Task 13: a recently contacted contact as the warning panel shows it. No internal ids (message,
 * sender or campaign owner) leave the server (review M2); `campaignId` is set only when the viewer
 * can open that campaign, i.e. owns it or is an admin, and is null otherwise (review M4).
 */
export type RecentView = {
  contactId: string;
  email: string;
  messages: {
    kind: RecentKind;
    sentAt: string;
    daysAgo: number;
    senderName: string;
    mailboxEmail: string;
    campaignId: string | null;
    campaignName: string;
    subject: string | null;
    bodyText: string | null;
  }[];
};

export function toRecentView(recent: RecentContact[], viewer: { id: string; role: UserRole }): RecentView[] {
  return recent.map((r) => ({
    contactId: r.contactId,
    email: r.email,
    messages: r.messages.map((m) => ({
      kind: m.kind,
      sentAt: m.sentAt,
      daysAgo: m.daysAgo,
      senderName: m.senderName,
      mailboxEmail: m.mailboxEmail,
      campaignId: viewer.role === "admin" || m.campaignOwnerId === viewer.id ? m.campaignId : null,
      campaignName: m.campaignName,
      subject: m.subject,
      bodyText: m.bodyText,
    })),
  }));
}
