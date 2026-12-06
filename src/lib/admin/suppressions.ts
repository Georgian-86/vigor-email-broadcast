import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { assertAdmin, type AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import type { SuppressionKind, SuppressionReason } from "@/lib/db/types";
import { AdminValidationError } from "./errors";

export const MAX_CSV_BYTES = 1024 * 1024;
export const REASONS: SuppressionReason[] = ["manual", "client", "competitor", "bounce", "complaint", "unsubscribe"];

const EMAIL = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;
// Labels of letters, digits and hyphens, at least two of them: a bare TLD is never matchable (R14).
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const NIL_UUID = "00000000-0000-0000-0000-000000000000";

export interface SuppressionInput {
  kind: SuppressionKind;
  value: string;
  reason: SuppressionReason;
}

/** Lower-case, trim; domains lose a leading '@'. Returns null when the value is not usable. */
export function normaliseSuppression(kind: SuppressionKind, raw: string): string | null {
  let v = String(raw ?? "").trim().toLowerCase();
  if (kind === "domain") {
    v = v.replace(/^@/, "").replace(/\.$/, "");
    return DOMAIN.test(v) ? v : null;
  }
  return EMAIL.test(v) ? v : null;
}

function checkReason(reason: string): void {
  if (!REASONS.includes(reason as SuppressionReason)) throw new AdminValidationError({ reason: "Choose a reason." });
}

async function insert(c: PoolClient, kind: SuppressionKind, value: string, reason: string, by: string) {
  const { rows } = await c.query<{ id: string }>(
    `insert into suppressions (kind, value, reason, created_by) values ($1, $2, $3, $4)
     on conflict (kind, value) do nothing returning id`,
    [kind, value, reason, by],
  );
  return rows[0]?.id;
}

/** One suppression. `added` is false when it already existed. Admin only; audited without the value. */
export async function addSuppression(
  actor: AuthUser,
  input: SuppressionInput,
): Promise<{ added: boolean; id?: string }> {
  assertAdmin(actor);
  if (input.kind !== "email" && input.kind !== "domain") throw new AdminValidationError({ kind: "Choose email or domain." });
  checkReason(input.reason);
  const value = normaliseSuppression(input.kind, input.value);
  if (!value)
    throw new AdminValidationError({
      value: input.kind === "email" ? "Enter a full email address." : "Enter a domain like acme.com.",
    });
  return withService(async (c) => {
    const id = await insert(c, input.kind, value, input.reason, actor.id);
    if (id) await auditWith(c, "suppression.added", "suppression", id, { kind: input.kind, reason: input.reason }, actor.id);
    return { added: !!id, id };
  });
}

export interface BulkResult {
  added: number;
  /** Already on the list, or repeated in the file. */
  skipped: number;
  /** Lines that are neither an email nor a domain. */
  invalid: number;
}

/**
 * Single-column CSV: one email or domain per line, header optional. Lines containing '@' with a
 * local part are emails, everything else a domain. Whole upload is one transaction.
 */
export async function bulkAddSuppressions(
  actor: AuthUser,
  csv: string,
  reason: SuppressionReason,
): Promise<BulkResult> {
  assertAdmin(actor);
  checkReason(reason);
  if (Buffer.byteLength(csv, "utf8") > MAX_CSV_BYTES)
    throw new AdminValidationError({ file: "That file is larger than 1 MB. Split it into smaller files." });

  const lines = csv
    .replace(/^﻿/, "")
    .split(/\r\n|\r|\n/)
    .map((l) => l.trim().replace(/^"(.*)"$/, "$1").trim())
    .filter(Boolean);
  if (lines[0] && /^(email|e-mail|domain|value)s?$/i.test(lines[0])) lines.shift();
  if (!lines.length) throw new AdminValidationError({ file: "The file has no emails or domains in it." });

  return withService(async (c) => {
    const seen = new Set<string>();
    let added = 0;
    let skipped = 0;
    let invalid = 0;
    for (const line of lines) {
      const kind: SuppressionKind = /^[^@]+@/.test(line) ? "email" : "domain";
      const value = normaliseSuppression(kind, line);
      if (!value) {
        invalid++;
        continue;
      }
      const key = `${kind}:${value}`;
      if (seen.has(key)) {
        skipped++;
        continue;
      }
      seen.add(key);
      if (await insert(c, kind, value, reason, actor.id)) added++;
      else skipped++;
    }
    await auditWith(c, "suppression.bulk_added", "suppression", NIL_UUID, { reason, added, skipped, invalid }, actor.id);
    return { added, skipped, invalid };
  });
}

/** Removes one suppression. Admin only; audited. Returns false when it was already gone. */
export async function removeSuppression(actor: AuthUser, id: string): Promise<boolean> {
  assertAdmin(actor);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id))) return false;
  return withService(async (c) => {
    const { rows } = await c.query<{ kind: string; reason: string }>(
      "delete from suppressions where id = $1 returning kind, reason",
      [id],
    );
    if (!rows[0]) return false;
    await auditWith(c, "suppression.removed", "suppression", id, { kind: rows[0].kind, reason: rows[0].reason }, actor.id);
    return true;
  });
}
