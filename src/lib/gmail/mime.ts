import MailComposer from "nodemailer/lib/mail-composer";
import addressparser from "nodemailer/lib/addressparser";
import { ATTACHMENT_LIMITS, isAttachmentMime } from "@/lib/attachments/limits";
import { escapeHtml, plainTextToHtml } from "./plain-html";

export type OutgoingMail = {
  from: { name: string; email: string };
  to: string;
  subject: string;
  text: string;
  html?: string;
  unsubscribeUrl: string;
  unsubscribeMailto: string;
  /** Company postal address; rendered in the compliance footer (CAN-SPAM). */
  postalAddress: string;
  /**
   * The mailbox's cleaned Gmail signature (signature-policy.ts), never template-rendered. buildMime
   * places it: body, a "-- " line, the signature, then the compliance footer (always last). When
   * the html is non-empty and the template has no HTML body, an HTML part is built for it from the
   * escaped text body (plainTextToHtml), so the signature (logo, table layout) is sent as HTML.
   */
  signature?: { text: string; html: string };
  inReplyTo?: string;
  references?: string;
  messageId: string;
  /**
   * Task 14: template attachments (verified bytes from the attachment cache). The text, HTML,
   * signature and footer are unchanged; the files go after them in multipart/mixed.
   */
  attachments?: { filename: string; contentType: string; content: Buffer }[];
};

/**
 * Largest encoded message accepted (Task 14), in binary units: 24 MiB = 25,165,824 bytes. Review M4
 * asked for 24,000,000, but the brief's 17 MB budget (17,825,792 bytes of files) base64-encodes, with
 * MIME line breaks, to about 24.42 million bytes, so a decimal 24 MB cap would refuse every template
 * that uses the full budget at send time. Kept at 24 MiB pending an owner decision (see the task 14
 * report, fix round 1); tests pin that the full budget fits.
 */
export const MAX_ENCODED_BYTES = 24 * 1024 * 1024;

export class MimeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MimeError";
  }
}

const hasLineBreak = (s: string) => /[\r\n]/.test(s);

function assertNoLineBreak(field: string, value: string | undefined): void {
  if (value !== undefined && hasLineBreak(value)) {
    throw new MimeError(`${field} must not contain CR or LF`);
  }
}

function assertHttps(url: string): void {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new MimeError("unsubscribeUrl must be a valid https URL");
  }
  if (u.protocol !== "https:" || /[\s<>]/.test(url)) {
    throw new MimeError("unsubscribeUrl must be a valid https URL");
  }
}

/** Exactly one non-group address; returns the bare address (display name dropped). */
function singleRecipient(to: string): string {
  const parsed = addressparser(to);
  const only = parsed.length === 1 ? parsed[0] : undefined;
  const address = only && !only.group ? only.address : undefined;
  if (!address || !/^[^\s@<>,;]+@[^\s@<>,;]+$/.test(address)) {
    throw new MimeError("to must be exactly one email address");
  }
  return address;
}


const normaliseMessageId = (id: string) => `<${id.trim().replace(/^<+|>+$/g, "")}>`;

/**
 * Builds the RFC 5322 message and returns it base64url-encoded (Gmail `raw`).
 * Owns the compliance footer (opt-out line + postal address) so no caller can omit it.
 */
export async function buildMime(m: OutgoingMail): Promise<string> {
  return (await buildMimeWithText(m)).raw;
}

/**
 * buildMime, plus the exact plain-text part it put in the message (body, signature, opt-out line
 * and postal address). The tick stores that text as messages.body_text for the recent-contact preview.
 */
export async function buildMimeWithText(m: OutgoingMail): Promise<{ raw: string; text: string }> {
  const { rfc822, text } = await buildMimeMessage(m);
  return { raw: rfc822.toString("base64url"), text };
}

function assertAttachments(list: OutgoingMail["attachments"]): void {
  if (!list?.length) return;
  if (list.length > ATTACHMENT_LIMITS.maxFiles) throw new MimeError("too many attachments");
  for (const a of list) {
    // Filenames are sanitised at upload (attachments/filename.ts); refuse anything that slipped by.
    if (!a.filename || /[\u0000-\u001f\u007f"\\/]/.test(a.filename)) {
      throw new MimeError("attachment filename must not contain control characters, quotes or slashes");
    }
    if (!isAttachmentMime(a.contentType)) throw new MimeError("attachment type must be pdf, png, jpeg or docx");
  }
}

/**
 * buildMimeWithText's message as RFC 822 bytes (not base64url): the Gmail media-upload path sends
 * these as message/rfc822 (messages with attachments). Refuses anything over MAX_ENCODED_BYTES.
 */
export async function buildMimeMessage(m: OutgoingMail): Promise<{ rfc822: Buffer; text: string }> {
  for (const [field, value] of [
    ["to", m.to],
    ["subject", m.subject],
    ["from name", m.from.name],
    ["from email", m.from.email],
    ["messageId", m.messageId],
    ["inReplyTo", m.inReplyTo],
    ["references", m.references],
    ["unsubscribeUrl", m.unsubscribeUrl],
    ["unsubscribeMailto", m.unsubscribeMailto],
  ] as const) {
    assertNoLineBreak(field, value);
  }
  if (!m.text || !m.text.trim()) throw new MimeError("text must not be empty");
  if (!m.postalAddress || !m.postalAddress.trim()) {
    throw new MimeError("postalAddress must not be empty");
  }
  assertHttps(m.unsubscribeUrl);
  assertAttachments(m.attachments);
  if (!/^mailto:[^\s<>,]+$/i.test(m.unsubscribeMailto)) {
    throw new MimeError("unsubscribeMailto must be a mailto: URI");
  }

  const recipient = singleRecipient(m.to);
  const address = m.postalAddress.trim();
  const optOut = `If you'd rather not hear from me, unsubscribe here: ${m.unsubscribeUrl}`;
  const sigText = m.signature?.text.replace(/\s+$/, "").replace(/^\s*\n/, "");
  const sig = sigText ? { text: sigText, html: m.signature?.html.trim() || "" } : undefined;
  const textSig = sig ? `-- \n${sig.text}\n\n` : "";
  const text = `${m.text.replace(/\s+$/, "")}\n\n${textSig}${optOut}\n${address}\n`;
  // Both parts carry the signature: without cleaned html, the HTML part gets the escaped text.
  const sigHtmlBody = sig ? sig.html || escapeHtml(sig.text).replace(/\r?\n/g, "<br>") : "";
  const htmlSig = sig ? `\n<div>-- <br>\n${sigHtmlBody}</div>` : "";
  // A plain-text template gets an HTML part only for a signature with markup; the text part is the same.
  const htmlBody = m.html ?? (sig?.html ? plainTextToHtml(m.text) : undefined);
  const html =
    htmlBody === undefined
      ? undefined
      : `${htmlBody}${htmlSig}\n<p>If you'd rather not hear from me, ` +
        `<a href="${escapeHtml(m.unsubscribeUrl)}">unsubscribe here</a>.</p>\n` +
        `<p>${escapeHtml(address).replace(/\r?\n/g, "<br>")}</p>\n`;

  const composer = new MailComposer({
    from: { name: m.from.name, address: m.from.email },
    to: recipient,
    subject: m.subject,
    text,
    ...(html !== undefined ? { html } : {}),
    messageId: normaliseMessageId(m.messageId),
    ...(m.inReplyTo ? { inReplyTo: m.inReplyTo } : {}),
    ...(m.references ? { references: m.references } : {}),
    headers: {
      // prepared: keep mailto-first ordering verbatim, no re-encoding.
      "List-Unsubscribe": { prepared: true, value: `<${m.unsubscribeMailto}>, <${m.unsubscribeUrl}>` },
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    attachments: m.attachments?.map((a) => ({
      filename: a.filename,
      contentType: a.contentType,
      content: a.content,
    })),
  });

  const rfc822 = await composer.compile().build();
  if (rfc822.length > MAX_ENCODED_BYTES) throw new MimeError("message exceeds 24 MB once encoded");
  return { rfc822, text };
}
