import { normalizeEmail } from "@/lib/import/normalize";

/**
 * CC and BCC for a campaign (owner request 2026-12-15). The rep types the addresses once per
 * campaign (mostly internal teammates or a CRM logging address) and every email the campaign
 * sends carries them: the first email and every follow-up, in send mode and in Gmail drafts.
 *
 * Pure helpers, shared by the save path (lib/campaign/copies.ts), the engine (lib/engine/tick.ts)
 * and the form. The database re-checks the same shape (migration 0014, campaign_copy_ok).
 */

/** At most this many addresses in CC, and the same again in BCC. */
export const MAX_COPY_ADDRESSES = 5;

export type CopyField = "cc" | "bcc";
export type CopyRecipients = { cc: string[]; bcc: string[] };

export type CopyProblem =
  | { field: CopyField; kind: "invalid"; value: string }
  | { field: CopyField; kind: "too_many" }
  | { field: CopyField; kind: "sender"; value: string }
  | { field: "bcc"; kind: "in_both"; value: string };

/** Splits what the rep typed: commas, semicolons, spaces or new lines between addresses. */
export function splitAddressInput(input: string): string[] {
  return String(input ?? "")
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Normalises one field: lower-cased, de-duplicated, in the order typed. Accepts the typed string
 * or an array (already split). Every entry that is not one valid address is reported.
 */
function parseField(field: CopyField, input: string | readonly string[]): { list: string[]; problems: CopyProblem[] } {
  const raw = typeof input === "string" ? splitAddressInput(input) : input.flatMap((s) => splitAddressInput(s));
  const list: string[] = [];
  const problems: CopyProblem[] = [];
  for (const value of raw) {
    // "Name <a@b.c>" is not split cleanly by spaces; anything but a bare address is refused.
    const email = /[<>"]/.test(value) ? null : normalizeEmail(value);
    if (!email) problems.push({ field, kind: "invalid", value });
    else if (!list.includes(email)) list.push(email);
  }
  if (list.length > MAX_COPY_ADDRESSES) problems.push({ field, kind: "too_many" });
  return { list, problems };
}

/**
 * Validates both fields together. `senderEmail` is the campaign's mailbox: Gmail already keeps a
 * copy of every email in Sent, so copying the sender is refused rather than silently doubled.
 * An address in both CC and BCC is refused: it would be ambiguous which one the rep meant.
 */
export function parseCopyRecipients(
  input: { cc: string | readonly string[]; bcc: string | readonly string[] },
  senderEmail?: string,
): { ok: true; value: CopyRecipients } | { ok: false; problems: CopyProblem[] } {
  const cc = parseField("cc", input.cc);
  const bcc = parseField("bcc", input.bcc);
  const problems = [...cc.problems, ...bcc.problems];
  const sender = senderEmail?.trim().toLowerCase();
  if (sender) {
    for (const [field, list] of [["cc", cc.list], ["bcc", bcc.list]] as const) {
      if (list.includes(sender)) problems.push({ field, kind: "sender", value: sender });
    }
  }
  for (const value of bcc.list) {
    if (cc.list.includes(value)) problems.push({ field: "bcc", kind: "in_both", value });
  }
  return problems.length ? { ok: false, problems } : { ok: true, value: { cc: cc.list, bcc: bcc.list } };
}

const FIELD_NAME: Record<CopyField, string> = { cc: "CC", bcc: "BCC" };

/** One plain sentence per problem, for the form. */
export function copyProblemText(p: CopyProblem): string {
  const f = FIELD_NAME[p.field];
  switch (p.kind) {
    case "invalid":
      return `${f}: "${p.value}" is not an email address. Type addresses only, separated by commas.`;
    case "too_many":
      return `${f}: add at most ${MAX_COPY_ADDRESSES} addresses.`;
    case "sender":
      return `${f}: ${p.value} is the mailbox this campaign sends from. Gmail already keeps a copy in Sent, so leave it out.`;
    case "in_both":
      return `${p.value} is in both CC and BCC. Keep it in one of them.`;
  }
}

/**
 * What one email actually carries. The contact it is addressed to is never copied on their own
 * email, and addresses that are suppressed (by address or a parent domain) at send time are left
 * out: suppression is re-checked right before every send, CC and BCC included.
 */
export function copiesForSend(
  saved: CopyRecipients,
  to: string,
  isSuppressed: (email: string) => boolean,
): CopyRecipients & { dropped: number } {
  const recipient = to.trim().toLowerCase();
  let dropped = 0;
  const keep = (list: readonly string[]) =>
    list.filter((a) => {
      if (a === recipient) return false; // not a suppression: the contact gets the email anyway
      if (isSuppressed(a)) {
        dropped++;
        return false;
      }
      return true;
    });
  return { cc: keep(saved.cc), bcc: keep(saved.bcc), dropped };
}
