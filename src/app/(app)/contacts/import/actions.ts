"use server";

import { copyProblemText, parseCopyRecipients } from "@/lib/campaign/copy-recipients";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require";
import { addContactsToCampaign, type AddRefusal } from "@/lib/campaign/add-contacts";
import { CampaignError, UnresolvedPlaceholders } from "@/lib/campaign/schedule";
import { CampaignAccessError, commitImport } from "@/lib/import/commit";
import { MAX_IMPORT_BASE64_CHARS } from "@/lib/import/limits";
import { ImportError, parseSheet, suggestMapping, type ParsedSheet } from "@/lib/import/parse";
import { buildImportPreview, type ColumnMapping, type ImportPreview, type PreviewOptions } from "@/lib/import/preview";
import { GENERIC_IMPORT_ERROR, IMPORT_ERROR_COPY } from "./copy";

type Failure = { ok: false; error: string };
const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;
// Overall MX budgets: confirm re-runs the check, so it gets less time.
const PREVIEW_MX_MS = 10_000;
const CONFIRM_MX_MS = 5_000;

export type UploadInfo = {
  ok: true;
  headers: string[];
  suggested: Partial<Record<"email" | "first_name" | "last_name" | "company", string>>;
  rowCount: number;
  sample: Record<string, string>[];
};

/** E2E only: skips real DNS. Ignored in production, like the dev auth bypass. */
function previewOptions(mxDeadlineMs: number): PreviewOptions {
  if (process.env.NODE_ENV !== "production" && process.env.IMPORT_SKIP_MX === "true") {
    return { resolver: async () => [{}], addrResolver: async () => [{}], mxDeadlineMs };
  }
  return { mxDeadlineMs };
}

async function parse(fileBase64: string, filename: string): Promise<ParsedSheet | Failure> {
  if (typeof fileBase64 !== "string" || fileBase64.length > MAX_IMPORT_BASE64_CHARS) {
    return { ok: false, error: IMPORT_ERROR_COPY.too_large };
  }
  try {
    return await parseSheet(Buffer.from(fileBase64, "base64"), String(filename));
  } catch (e) {
    if (e instanceof ImportError) return { ok: false, error: IMPORT_ERROR_COPY[e.code] };
    console.error("import parse failed", e instanceof Error ? e.name : "unknown");
    return { ok: false, error: GENERIC_IMPORT_ERROR };
  }
}

/** The client's mapping is only ever a set of header names; anything else is rejected. */
function validMapping(raw: unknown, headers: string[]): ColumnMapping | null {
  if (typeof raw !== "object" || raw === null) return null;
  const m = raw as Record<string, unknown>;
  const pick = (k: string): string | undefined | null => {
    const v = m[k];
    if (v === undefined || v === "") return undefined;
    return typeof v === "string" && headers.includes(v) ? v : null;
  };
  const email = pick("email");
  const first_name = pick("first_name");
  const last_name = pick("last_name");
  const company = pick("company");
  if (!email || first_name === null || last_name === null || company === null) return null;
  return { email, first_name, last_name, company };
}

const BAD_MAPPING: Failure = {
  ok: false,
  error: "Choose the column that holds email addresses, then try again.",
};

/** Step 1: read the file and suggest a column mapping. Nothing is saved. */
export async function parseUpload(fileBase64: string, filename: string): Promise<UploadInfo | Failure> {
  await requireUser();
  const sheet = await parse(fileBase64, filename);
  if ("ok" in sheet) return sheet;
  return {
    ok: true,
    headers: sheet.headers,
    suggested: suggestMapping(sheet.headers),
    rowCount: sheet.rows.length,
    sample: sheet.rows.slice(0, 3),
  };
}

/** Step 2: classify every row against the team's contacts and suppressions. Nothing is saved. */
export async function previewImport(
  fileBase64: string,
  filename: string,
  mapping: ColumnMapping,
): Promise<{ ok: true; preview: ImportPreview } | Failure> {
  const user = await requireUser();
  const sheet = await parse(fileBase64, filename);
  if ("ok" in sheet) return sheet;
  const m = validMapping(mapping, sheet.headers);
  if (!m) return BAD_MAPPING;
  return { ok: true, preview: await buildImportPreview(sheet.rows, m, user.id, previewOptions(PREVIEW_MX_MS)) };
}

export type ConfirmResult = {
  ok: true;
  saved: number;
  /** Rows added to the campaign (for a live or completed campaign: new rounds with queued messages). */
  linked: number;
  /** Task 13: contacts saved but not added to a live campaign, with the reason. */
  refused?: AddRefusal[];
  /** Task 13: contacts saved, but adding them to the live campaign failed as a whole (copy). */
  addError?: string;
};

/**
 * Step 3 (ruling R6): there is no stored preview. The file is parsed and classified again here
 * and only rows that are `new` now are saved, whatever the client last displayed. Recently
 * contacted rows are `new` (Task 13: a warning, not a block). With a campaign past draft, the
 * saved contacts are then added through addContactsToCampaign (rounds, messages, refusals).
 */
export async function confirmImport(
  fileBase64: string,
  filename: string,
  mapping: ColumnMapping,
  campaignId?: string,
  /** CC and BCC for the contacts added to a live campaign (omitted: the campaign's last). */
  copies?: { cc: string; bcc: string },
): Promise<ConfirmResult | Failure> {
  const user = await requireUser();
  const sheet = await parse(fileBase64, filename);
  if ("ok" in sheet) return sheet;
  const m = validMapping(mapping, sheet.headers);
  if (!m) return BAD_MAPPING;
  if (campaignId !== undefined && !UUID.test(campaignId)) return { ok: false, error: "That campaign link is not valid." };
  const copyInput = copies ? { cc: String(copies.cc ?? ""), bcc: String(copies.bcc ?? "") } : undefined;
  // Checked before anything is saved (addContactsToCampaign checks again, with the sending mailbox).
  const copyCheck = copyInput ? parseCopyRecipients(copyInput) : undefined;
  if (copyCheck && !copyCheck.ok) {
    return { ok: false, error: `Check CC and BCC. ${copyCheck.problems.map(copyProblemText).join(" ")}` };
  }

  const p = await buildImportPreview(sheet.rows, m, user.id, previewOptions(CONFIRM_MX_MS));
  let res: Awaited<ReturnType<typeof commitImport>>;
  try {
    res = await commitImport(p.new, user.id, campaignId, {
      new: p.new.length,
      recentlyContacted: p.recentlyContacted,
      suppressed: p.suppressed.length,
      invalid: p.invalid.length,
    });
  } catch (e) {
    if (e instanceof CampaignAccessError) return { ok: false, error: e.message };
    throw e;
  }
  if (!res.pendingAdd || !campaignId) return { ok: true, saved: res.saved, linked: res.linked, ...(res.refused ? { refused: res.refused } : {}) };
  try {
    const added = await addContactsToCampaign(user.id, campaignId, res.pendingAdd, copyInput ? { copies: copyInput } : {});
    revalidatePath(`/campaigns/${campaignId}`);
    return { ok: true, saved: res.saved, linked: added.added, refused: added.refused };
  } catch (e) {
    if (e instanceof CampaignError || e instanceof UnresolvedPlaceholders) {
      return { ok: true, saved: res.saved, linked: 0, addError: e.message };
    }
    throw e;
  }
}
