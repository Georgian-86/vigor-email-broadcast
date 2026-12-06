import type { ImportErrorCode } from "@/lib/import/parse";
import type { InvalidReason, SuppressedReason } from "@/lib/import/preview";

/** Says what happened and what to do (design §5). Keyed by the codes parseSheet throws. */
export const IMPORT_ERROR_COPY: Record<ImportErrorCode, string> = {
  too_large: "That file is over 3 MB. Remove unused columns or split it into two files, then upload again.",
  too_many_rows: "That sheet has more than 5,000 rows. Split it into smaller files and import them one at a time.",
  unsupported_type: "We can only read .csv and .xlsx files. Save the sheet as .xlsx or .csv, then upload it again.",
  no_header:
    "We could not find a header row. Put column names such as Email and First name in the first row, then upload again.",
};

export const GENERIC_IMPORT_ERROR = "We could not read that file. Save it as .csv and upload it again.";

export const INVALID_LABEL: Record<InvalidReason, string> = {
  invalid: "Not a valid email address",
  role: "Shared inbox (info@, sales@)",
  disposable: "Disposable email domain",
  no_mx: "Domain cannot receive email",
  duplicate_in_file: "Repeated earlier in the file",
};

export const SUPPRESSED_LABEL: Record<SuppressedReason, string> = {
  unsubscribe: "Unsubscribed",
  bounce: "Bounced before",
  complaint: "Reported as spam",
  manual: "Added to the list manually",
  client: "Existing client",
  competitor: "Competitor",
};
