import type { SignatureResult } from "./signature";

/** Plain-language copy for each signature import outcome (fixed vocabulary; nothing from Gmail is echoed). */
export function signatureResultCopy(r: SignatureResult): {
  tone: "success" | "info" | "warning" | "danger";
  title: string;
  body?: string;
} {
  switch (r) {
    case "imported":
      return { tone: "success", title: "Signature imported", body: "Check the preview, then switch on Add to my emails." };
    case "empty":
      return { tone: "info", title: "Your Gmail signature is empty", body: "Add one in Gmail settings, then refresh it here." };
    case "too_large":
      return {
        tone: "danger",
        title: "Signature too long to import",
        body: "Even without images it is over 10 KB. Shorten it in Gmail settings, then refresh it here.",
      };
    case "scope_missing":
      return {
        tone: "warning",
        title: "Google has not allowed signature import",
        body: "Reconnect Gmail and allow read access on Google's screen to import your signature.",
      };
    case "not_connected":
      return { tone: "warning", title: "Gmail is not connected", body: "Connect Gmail first, then import your signature." };
    case "auth":
      return {
        tone: "warning",
        title: "Google did not accept the connection",
        body: "Reconnect Gmail, then import your signature again. Sending is not affected by this.",
      };
    case "gmail_not_found":
      return { tone: "warning", title: "Gmail has no settings for this address", body: "Check the mailbox in Gmail settings, then try again." };
    case "gmail_forbidden":
      return {
        tone: "warning",
        title: "Gmail refused to share the signature",
        body: "Reconnect Gmail and allow read access, then try again.",
      };
    case "config":
      return { tone: "danger", title: "Signature import is not set up", body: "Ask an admin to check the Google OAuth settings." };
    case "not_found":
      return { tone: "danger", title: "Mailbox not found" };
    case "gmail_error":
    default:
      return { tone: "danger", title: "We could not reach Gmail", body: "Nothing changed. Try again in a moment." };
  }
}
