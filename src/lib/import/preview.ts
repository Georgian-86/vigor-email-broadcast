import type { Resolver } from "./mx";
import { checkMx } from "./mx";
import { classifyRow } from "./classify";
import { normalizeEmail } from "./normalize";
import { suppressionCandidates } from "@/lib/suppression/match";
import { recentContacts, RECENT_CONTACT_DAYS, type RecentKind } from "@/lib/campaign/recent";
import { withService, withUser } from "@/lib/db/server";
import type { SuppressionReason } from "@/lib/db/types";

export type ColumnMapping = {
  email: string;
  first_name?: string;
  last_name?: string;
  company?: string;
};

/** One sheet row after mapping. `row` is the 1-based data row (the header is not counted). */
export type Row = {
  row: number;
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
};

export type InvalidReason =
  | "invalid"
  | "role"
  | "disposable"
  | "no_mx"
  | "duplicate_in_file";
/** `unsubscribe`, `bounce` and the other suppression reasons. */
export type SuppressedReason = SuppressionReason;

/**
 * Task 13: someone on the team sent to this address within RECENT_CONTACT_DAYS. A warning badge
 * ("Contacted N days ago by X"), never a block: the row is still imported.
 */
export type RecentBadge = { by: string; at: string; daysAgo: number; kind: RecentKind };
export type NewRow = Row & { recent?: RecentBadge };

export type ImportPreview = {
  new: NewRow[];
  /** How many `new` rows carry a recent-contact badge. */
  recentlyContacted: number;
  suppressed: (Row & { reason: SuppressedReason })[];
  invalid: (Row & { reason: InvalidReason })[];
};

export type PreviewOptions = {
  /** DNS resolvers for the MX check; tests inject stubs so nothing touches real DNS. */
  resolver?: Resolver;
  addrResolver?: Resolver;
  mxTimeoutMs?: number;
  /** Overall MX budget in ms (checkMx default 10 s). */
  mxDeadlineMs?: number;
  now?: Date;
};

type ContactRow = { id: string; email: string; status: string };

const clean = (v: string | undefined): string | null => {
  const t = (v ?? "").trim();
  return t === "" ? null : t;
};

/**
 * Sorts sheet rows into new / suppressed / invalid; new rows that the team emailed (sent, drafted
 * in Gmail, or may have been delivered) within the last 14 days carry a `recent` badge (a warning, not a block). Pure with respect to the database:
 * nothing is written. Never trust a classification computed anywhere else.
 */
export async function buildImportPreview(
  sheetRows: Record<string, string>[],
  mapping: ColumnMapping,
  ownerId: string,
  opts: PreviewOptions = {},
): Promise<ImportPreview> {
  const out: ImportPreview = {
    new: [],
    recentlyContacted: 0,
    suppressed: [],
    invalid: [],
  };
  const now = opts.now ?? new Date();

  // 1. Syntax, role, disposable and in-file duplicates need no I/O.
  const seen = new Set<string>();
  const candidates: Row[] = [];
  sheetRows.forEach((r, i) => {
    const raw = (r[mapping.email] ?? "").trim();
    const base = {
      row: i + 1,
      first_name: mapping.first_name ? clean(r[mapping.first_name]) : null,
      last_name: mapping.last_name ? clean(r[mapping.last_name]) : null,
      company: mapping.company ? clean(r[mapping.company]) : null,
    };
    const cls = classifyRow(raw);
    if (cls !== "ok") {
      out.invalid.push({ ...base, email: raw, reason: cls });
      return;
    }
    const email = normalizeEmail(raw)!;
    if (seen.has(email)) {
      out.invalid.push({ ...base, email, reason: "duplicate_in_file" });
      return;
    }
    seen.add(email);
    candidates.push({ ...base, email });
  });
  if (candidates.length === 0) return sortByRow(out);

  const emails = candidates.map((c) => c.email);
  const domains = [
    ...new Set(emails.flatMap((e) => suppressionCandidates(e).domains)),
  ];

  // 2. Suppressions (email or whole domain) and existing contacts. Both are team-wide reads.
  const suppressions = await withUser(ownerId, async (c) => {
    const { rows } = await c.query<{
      kind: string;
      value: string;
      reason: SuppressedReason;
    }>(
      "select kind, value, reason from suppressions where (kind = 'email' and value = any($1)) or (kind = 'domain' and value = any($2))",
      [emails, domains],
    );
    return rows;
  });
  const bySuppressedEmail = new Map(
    suppressions
      .filter((s) => s.kind === "email")
      .map((s) => [s.value, s.reason]),
  );
  const bySuppressedDomain = new Map(
    suppressions
      .filter((s) => s.kind === "domain")
      .map((s) => [s.value, s.reason]),
  );

  const contacts = await withService(async (c) => {
    const { rows } = await c.query<ContactRow>("select id, email, status from contacts where email = any($1)", [emails]);
    return new Map(rows.map((r) => [r.email, r]));
  });

  const remaining: Row[] = [];
  for (const cand of candidates) {
    const reason =
      bySuppressedEmail.get(cand.email) ??
      suppressionCandidates(cand.email)
        .domains.map((d) => bySuppressedDomain.get(d))
        .find(Boolean);
    if (reason) {
      out.suppressed.push({ ...cand, reason });
      continue;
    }
    // Contacts that already unsubscribed or bounced stay out even if no suppression row exists.
    const existing = contacts.get(cand.email);
    if (existing?.status === "unsubscribed" || existing?.status === "bounced") {
      out.suppressed.push({
        ...cand,
        reason: existing.status === "bounced" ? "bounce" : "unsubscribe",
      });
      continue;
    }
    remaining.push(cand);
  }

  // 3. MX only for rows that could still be imported, so suppressed domains cost no DNS.
  const mx = await checkMx(
    remaining.map((c) => c.email.split("@")[1]),
    opts.resolver,
    opts.addrResolver,
    opts.mxTimeoutMs,
    opts.mxDeadlineMs,
  );
  const ok = remaining.filter((cand) => mx.get(cand.email.split("@")[1]) !== false);
  const okSet = new Set(ok);
  for (const cand of remaining) {
    if (!okSet.has(cand)) out.invalid.push({ ...cand, reason: "no_mx" });
  }

  // 4. Task 13 warning: the latest sent/drafted/unknown message to each address in 14 days (shared lookup).
  const known = ok.map((cand) => contacts.get(cand.email)?.id).filter((id): id is string => !!id);
  const recent = new Map(
    (await recentContacts(known, RECENT_CONTACT_DAYS, now)).map((r) => [r.email, r.messages[0]]),
  );
  for (const cand of ok) {
    const last = recent.get(cand.email);
    if (last) {
      out.new.push({
        ...cand,
        recent: {
          by: last.campaignOwnerId === ownerId ? "You" : last.senderName,
          kind: last.kind,
          at: last.sentAt,
          daysAgo: Math.round(last.daysAgo),
        },
      });
      out.recentlyContacted++;
    } else {
      out.new.push(cand);
    }
  }
  return sortByRow(out);
}

function sortByRow(p: ImportPreview): ImportPreview {
  const byRow = (a: Row, b: Row) => a.row - b.row;
  p.new.sort(byRow);
  p.suppressed.sort(byRow);
  p.invalid.sort(byRow);
  return p;
}
