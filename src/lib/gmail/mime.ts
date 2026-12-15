import MailComposer from "nodemailer/lib/mail-composer";
import addressparser from "nodemailer/lib/addressparser";
import { ATTACHMENT_LIMITS, isAttachmentMime } from "@/lib/attachments/limits";
import { MAX_COPY_ADDRESSES } from "@/lib/campaign/copy-recipients";
import { escapeHtml, plainTextToHtml } from "./plain-html";

export type OutgoingMail = {
  from: { name: string; email: string };
  to: string;
  /**
   * CC and BCC (owner request 2026-12-15): bare addresses, at most MAX_COPY_ADDRESSES each. The Bcc
   * header is kept in the message we hand to Gmail (keepBcc): Gmail reads it to deliver the blind
   * copies and strips it from what the To and Cc recipients get; a Gmail draft keeps it.
   */
  cc?: string[];
  bcc?: string[];
  subject: string;
  text: string;
  html?: string;
  /**
   * The mailbox's cleaned Gmail signature (signature-policy.ts), never template-rendered. buildMime
   * places it: body, a "-- " line, the signature; nothing follows it. When
   * the html is non-empty and the template has no HTML body, an HTML part is built for it from the
   * escaped text body (plainTextToHtml), so the signature (logo, table layout) is sent as HTML.
   */
  signature?: { text: string; html: string };
  inReplyTo?: string;
  references?: string;
  messageId: string;
  /**
   * Task 14: template attachments (verified bytes from the attachment cache). The text, HTML
   * and signature are unchanged; the files go after them in multipart/mixed.
   */
  attachments?: { filename: string; contentType: string; content: Buffer }[];
};

/**
 * Largest encoded message accepted (Task 14): 25,000,000 bytes (owner ruling on review M4), at or
 * below Gmail's 25 MB limit whichever unit it uses. The full 17 MB budget (17,825,792 bytes of
 * files) base64-encodes, with MIME line breaks, to about 24.42 million bytes, so it fits with room
 * for the text, HTML and headers.
 */
export const MAX_ENCODED_BYTES = 25_000_000;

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

/** CC or BCC: bare, single, distinct addresses (each checked like `to`), at most MAX_COPY_ADDRESSES. */
function copyList(field: "cc" | "bcc", list: readonly string[] | undefined): string[] {
  if (!list?.length) return [];
  if (list.length > MAX_COPY_ADDRESSES) throw new MimeError(`${field} has too many addresses`);
  const out = list.map((a) => {
    assertNoLineBreak(field, a);
    try {
      return singleRecipient(a);
    } catch {
      throw new MimeError(`${field} must be email addresses only`);
    }
  });
  if (new Set(out.map((a) => a.toLowerCase())).size !== out.length) throw new MimeError(`${field} has a duplicate`);
  return out;
}


const normaliseMessageId = (id: string) => `<${id.trim().replace(/^<+|>+$/g, "")}>`;

/**
 * Builds the RFC 5322 message and returns it base64url-encoded (Gmail `raw`).
 * No compliance footer and no List-Unsubscribe headers (owner decision 2026-12-13): the message is
 * the body, then the signature when there is one.
 */
export async function buildMime(m: OutgoingMail): Promise<string> {
  return (await buildMimeWithText(m)).raw;
}

/**
 * buildMime, plus the exact plain-text part it put in the message (body, then the signature). The tick stores that text as messages.body_text for the recent-contact preview.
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
  ] as const) {
    assertNoLineBreak(field, value);
  }
  if (!m.text || !m.text.trim()) throw new MimeError("text must not be empty");
  assertAttachments(m.attachments);

  const recipient = singleRecipient(m.to);
  const cc = copyList("cc", m.cc);
  const bcc = copyList("bcc", m.bcc);
  const sigText = m.signature?.text.replace(/\s+$/, "").replace(/^\s*\n/, "");
  const sig = sigText ? { text: sigText, html: m.signature?.html.trim() || "" } : undefined;
  const textSig = sig ? `\n\n-- \n${sig.text}` : "";
  const text = `${m.text.replace(/\s+$/, "")}${textSig}`;
  // Both parts carry the signature: without cleaned html, the HTML part gets the escaped text.
  const sigHtmlBody = sig ? sig.html || escapeHtml(sig.text).replace(/\r?\n/g, "<br>") : "";
  const htmlSig = sig ? `\n<div>-- <br>\n${sigHtmlBody}</div>` : "";
  // A plain-text template gets an HTML part only for a signature with markup; the text part is the same.
  const htmlBody = m.html ?? (sig?.html ? plainTextToHtml(m.text) : undefined);
  const html =
    htmlBody === undefined
      ? undefined
      : `${htmlBody}${htmlSig}`;

  const composer = new MailComposer({
    from: { name: m.from.name, address: m.from.email },
    to: recipient,
    ...(cc.length ? { cc } : {}),
    ...(bcc.length ? { bcc } : {}),
    subject: m.subject,
    text,
    ...(html !== undefined ? { html } : {}),
    messageId: normaliseMessageId(m.messageId),
    ...(m.inReplyTo ? { inReplyTo: m.inReplyTo } : {}),
    ...(m.references ? { references: m.references } : {}),
    attachments: m.attachments?.map((a) => ({
      filename: a.filename,
      contentType: a.contentType,
      content: a.content,
    })),
  });

  const node = composer.compile();
  // Gmail delivers blind copies from the Bcc header of the message it is given (and removes it for
  // everyone else); nodemailer drops it by default, as an SMTP client would.
  node.keepBcc = true;
  const rfc822 = await node.build();
  if (rfc822.length > MAX_ENCODED_BYTES) throw new MimeError("message exceeds 25 MB once encoded");
  return { rfc822, text };
}
