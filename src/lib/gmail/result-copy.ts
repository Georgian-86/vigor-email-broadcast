/**
 * Plain-language copy for `/?gmail=<result>` (the fixed vocabulary the connect, callback and
 * disconnect routes redirect with). Anything outside the vocabulary yields null, so raw query text
 * never reaches the page.
 */
export type GmailNoticeTone = "success" | "info" | "warning" | "danger";

export interface GmailNotice {
  tone: GmailNoticeTone;
  title: string;
  body?: string;
}

export function gmailNotice(value: unknown, mailbox?: string | null): GmailNotice | null {
  if (typeof value !== "string") return null;
  switch (value) {
    case "connected":
      return {
        tone: "success",
        title: "Gmail connected",
        body: mailbox ? `You can now send from ${mailbox}.` : "You can now send from your mailbox.",
      };
    case "disconnected":
      return {
        tone: "info",
        title: "Gmail disconnected",
        body: "Sending from this mailbox is stopped. Connect again whenever you want to send.",
      };
    case "denied":
      return {
        tone: "warning",
        title: "Google did not grant access",
        body: "Nothing was connected. Try again and choose Allow on Google's screen.",
      };
    case "not_allowed_domain":
      return {
        tone: "danger",
        title: "That Google account is not on the company domain",
        body: "Sign in to Google with your work account and try again.",
      };
    case "email_mismatch":
      return {
        tone: "danger",
        title: "Different Google account",
        body: "Sign in to Google with the same account you use here, then connect again.",
      };
    case "no_mailbox":
      return {
        tone: "danger",
        title: "No mailbox to connect",
        body: "Ask an admin to add your mailbox first.",
      };
    case "scope_missing":
      return {
        tone: "danger",
        title: "A Gmail permission was not ticked",
        body:
          "Connect again and tick all three: \"Send email on your behalf\", \"Manage drafts and send emails\" and \"View your email messages and settings\" on Google's screen.",
      };
    case "no_refresh_token":
      return {
        tone: "danger",
        title: "Google did not return a lasting connection",
        body: "Remove Vigor Outreach at myaccount.google.com/permissions, then connect again.",
      };
    case "state":
      return {
        tone: "warning",
        title: "The connection expired",
        body: "Try again. It must be finished within ten minutes.",
      };
    case "config":
      return {
        tone: "danger",
        title: "Gmail connection is not set up yet",
        body: "Tell your admin. Nothing you did caused this.",
      };
    case "not_connected":
      return {
        tone: "info",
        title: "This mailbox was not connected",
        body: "There was nothing to disconnect.",
      };
    case "forbidden":
      return {
        tone: "danger",
        title: "You cannot change that mailbox",
        body: "Only the mailbox owner or an admin can do this.",
      };
    default:
      return null;
  }
}
