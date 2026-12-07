/**
 * Pure classifiers for inbound mail (Phase 2 plan S5, S6, S8). No I/O, no logging: callers record
 * codes only. Everything here fails closed: when in doubt a message is not a reply, not a hard
 * bounce and carries no keyword.
 */

export type Headers = Record<string, string>;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Bare lower-cased address from a From/To header value ("Name <a@b>" or "a@b"). */
export function addressOf(value: string | undefined): string | null {
  if (!value) return null;
  const angle = /<([^<>\s]+@[^<>\s]+)>/.exec(value);
  const bare = angle ? angle[1] : /([^\s<>",;]+@[^\s<>",;]+)/.exec(value)?.[1];
  return bare ? bare.trim().toLowerCase().replace(/\.$/, "") : null;
}

/** Mail delivery systems: never a human reply. */
export function isBounceSender(from: string | undefined): boolean {
  const a = addressOf(from);
  return !!a && /^(mailer-daemon|postmaster)@/.test(a);
}

const AUTO_SUBJECT = /^\s*(automatic reply|auto(?:matic)?[- ]?reply|out of (?:the )?office|auto:|autoreply|abwesend|réponse automatique)/i;

/** S5: auto-generated mail (out-of-office, autoresponders, bulk) never stops a sequence. */
export function isAutoReply(h: Headers): boolean {
  const auto = h["auto-submitted"]?.trim().toLowerCase();
  if (auto && auto !== "no") return true;
  if (h["x-autoreply"] !== undefined || h["x-autorespond"] !== undefined) return true;
  // Not "list" or List-Id: a person replying from a Google Group address carries both, and
  // mistaking a human reply for an automatic one is the unsafe direction (we would keep chasing).
  const prec = h["precedence"]?.trim().toLowerCase();
  if (prec && ["auto_reply", "bulk", "junk"].includes(prec)) return true;
  return AUTO_SUBJECT.test(h.subject ?? "");
}

export type BounceKind = "hard" | "soft" | "none" | "unparsed";

export interface ParsedBounce {
  kind: BounceKind;
  /** Failed recipients, lower-cased (Final-Recipient / Original-Recipient / X-Failed-Recipients). */
  recipients: string[];
  /** Our own messages.id, from an embedded `Message-ID: <uuid@allowedDomain>`. */
  originalMessageId: string | null;
}

/** RFC 5322 header block of a raw message (folding undone), keys lower-cased, first value kept. */
export function topHeaders(raw: string): Headers {
  const end = raw.search(/\r?\n\r?\n/);
  const block = (end === -1 ? raw : raw.slice(0, end)).replace(/\r?\n[ \t]+/g, " ");
  const h: Headers = {};
  for (const line of block.split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i <= 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    if (!(key in h)) h[key] = line.slice(i + 1).trim();
  }
  return h;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * S6: classifies a delivery status notification from its raw RFC 822 text.
 * `Status: 5.x.x` anywhere in a delivery-status part = hard; only `4.x.x` = soft; only `2.x.x` =
 * none (a relay/delivery notice). Without a Status line: X-Failed-Recipients plus a subject saying
 * failure = hard, delay = soft. Anything else is unparsed (the caller takes no action).
 */
export function parseBounce(raw: string, allowedDomain: string): ParsedBounce {
  const text = raw.replace(/\r?\n[ \t]+/g, " ");
  const recipients = new Set<string>();
  for (const m of text.matchAll(/^(?:Final|Original)-Recipient:\s*rfc822\s*;\s*<?([^\s<>;]+@[^\s<>;]+?)>?\s*$/gim)) {
    recipients.add(m[1].toLowerCase());
  }
  const top = topHeaders(raw);
  const failedHeader = top["x-failed-recipients"];
  if (failedHeader) {
    for (const part of failedHeader.split(",")) {
      const a = addressOf(part);
      if (a) recipients.add(a);
    }
  }

  const domain = escapeRe(allowedDomain.trim().toLowerCase());
  const mid = new RegExp(`<(${UUID})@${domain}>`, "i").exec(text);
  const originalMessageId = mid ? mid[1].toLowerCase() : null;

  const classes = [...text.matchAll(/^Status:\s*([245])\.\d{1,3}\.\d{1,3}\b/gim)].map((m) => m[1]);
  let kind: BounceKind;
  if (classes.includes("5")) kind = "hard";
  else if (classes.includes("4")) kind = "soft";
  else if (classes.includes("2")) kind = "none";
  else if (failedHeader) {
    const subject = top.subject ?? "";
    kind = /\bdelay/i.test(subject) ? "soft" : /(failure|undeliver|failed|not delivered|returned)/i.test(subject) ? "hard" : "unparsed";
  } else kind = "unparsed";

  return { kind, recipients: [...recipients], originalMessageId };
}

const KEYWORD_WINDOW = 4096;

/** Our own opt-out sentence (mime.ts). Quoted back in replies; it must never count as the prospect's words. */
const OUR_OPT_OUT = /if you['’]d rather not hear from me,?\s*unsubscribe here:?\s*\S*/gi;

/**
 * The prospect's own words: quoted history removed (`>` lines, "On … wrote:", Outlook separators
 * and header blocks), the signature ("-- ") and mailing-list footers cut, then our opt-out
 * sentence removed, first 4 KB only. Third-party text (a group's or a disclaimer's "unsubscribe")
 * must never unsubscribe an interested lead.
 */
export function ownWords(text: string): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const kept: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const next = lines[i + 1] ?? "";
    if (/^\s*>/.test(line)) continue;
    if (/^\s*On\b.*\bwrote:\s*$/i.test(line)) break;
    if (/^\s*On\b/i.test(line) && /^.*\bwrote:\s*$/i.test(next)) break;
    if (/^\s*-{2,}\s*Original Message\s*-{2,}/i.test(line)) break;
    if (/^\s*_{8,}\s*$/.test(line)) break;
    if (/^\s*From:\s/i.test(line) && kept.some((k) => k.trim())) break;
    if (/^--\s*$/.test(line)) break;
    if (/^\s*You received this message because you are subscribed to\b/i.test(line)) break;
    if (/^\s*To unsubscribe from this (?:group|list|topic)\b/i.test(line)) break;
    kept.push(line);
  }
  return kept.join("\n").replace(OUR_OPT_OUT, " ").slice(0, KEYWORD_WINDOW);
}

export type ReplyKeyword = "unsubscribe" | "not_interested" | null;

/** S8: opt-out phrases in the prospect's own words. Unsubscribe wins over "not interested". */
export function replyKeyword(text: string): ReplyKeyword {
  const t = ownWords(text).toLowerCase();
  if (/\bunsubscribe\b|\bremove me\b|\bstop emailing\b|\bstop e-mailing\b/.test(t)) return "unsubscribe";
  if (/\bnot interested\b/.test(t)) return "not_interested";
  return null;
}

/** A List-Unsubscribe mailto request (subject "unsubscribe", possibly "Re: unsubscribe"). */
export function isUnsubscribeSubject(subject: string | undefined): boolean {
  return /^\s*(?:re:\s*)?unsubscribe\b/i.test(subject ?? "");
}
