import { findInvalidTokens } from "./render";
import { expandSpintaxReport, seededRng } from "./spintax";
import { FOLLOWUP_SUBJECT_AS_FIRST_EMAIL, isFollowupTemplateSubject } from "./followup";

export type LintIssue = {
  code:
    | "too_many_links"
    | "url_shortener"
    | "image"
    | "all_caps"
    | "spam_phrase"
    | "missing_placeholder_fallback"
    | "invalid_placeholder"
    | "followup_subject";
  severity: "warn" | "error";
  message: string;
};

export const SPAM_PHRASES = [
  "100% free",
  "100% guaranteed",
  "act now",
  "additional income",
  "all new",
  "amazing deal",
  "as seen on",
  "buy now",
  "cash bonus",
  "click here",
  "click below",
  "congratulations",
  "double your",
  "earn extra cash",
  "earn money",
  "extra income",
  "fast cash",
  "free access",
  "free gift",
  "free money",
  "free trial",
  "get paid",
  "guaranteed",
  "limited time",
  "make money",
  "message contains",
  "mass email",
  "no obligation",
  "no cost",
  "no risk",
  "once in a lifetime",
  "order now",
  "risk-free",
  "special promotion",
  "this isn't spam",
  "urgent",
  "winner",
  "you have been selected",
  "!!!",
  "$$$",
];

const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly",
  "rebrand.ly", "cutt.ly", "shorturl.at", "tiny.cc", "rb.gy",
];
const SHORTENER_RE = new RegExp(
  `(?:^|[^a-z0-9.-])(?:${SHORTENERS.map((s) => s.replace(/\./g, "\\.")).join("|")})/`,
  "i",
);
const URL_RE = /https?:\/\/[^\s<>"')]+|\bwww\.[^\s<>"')]+/gi;
const PLACEHOLDER_RE = /\{\{\s*([A-Za-z0-9_]+)\s*(\|[^{}]*)?\}\}/g;
const ACRONYMS = new Set(["ROI", "SEO", "PPC", "CEO", "CTO", "CMO", "CFO", "COO", "B2B", "B2C", "SAAS", "KPI", "CRM"]);

/**
 * `opts.signature`: plain text of the sending mailbox's enabled Gmail signature. Its links count
 * toward the link limit and shortener check (recipients get them too); nothing else in it is linted,
 * since it is not template text.
 */
export function lintTemplate(
  subject: string,
  body: string,
  /** firstEmail: the wizard's check of the campaign's first email (Task 21 fix 1). */
  opts: { signature?: string | null; firstEmail?: boolean } = {},
): LintIssue[] {
  const issues: LintIssue[] = [];
  const all = `${subject}\n${body}`;
  const sig = opts.signature ?? "";
  const warn = (code: LintIssue["code"], message: string) =>
    issues.push({ code, severity: "warn", message });

  if (opts.firstEmail && isFollowupTemplateSubject(subject)) warn("followup_subject", FOLLOWUP_SUBJECT_AS_FIRST_EMAIL);

  const links = all.match(URL_RE) ?? [];
  const sigLinks = sig.match(URL_RE) ?? [];
  const total = links.length + sigLinks.length;
  if (total > 2) {
    const where = sigLinks.length ? ` (${sigLinks.length} in your signature)` : "";
    warn("too_many_links", `${total} links found${where}; more than 2 hurts deliverability.`);
  }

  if (SHORTENER_RE.test(all) || SHORTENER_RE.test(sig)) warn("url_shortener", "URL shorteners are commonly flagged as spam; use full links.");

  if (/<img\b/i.test(all) || /!\[[^\]]*\]\(/.test(all)) warn("image", "Images can hurt deliverability in cold outreach.");

  const lower = all.toLowerCase();
  const hits = SPAM_PHRASES.filter((p) => lower.includes(p));
  if (hits.length) warn("spam_phrase", `Spam-trigger phrases: ${hits.map((h) => `"${h}"`).join(", ")}.`);

  // Caps check ignores placeholders and URLs.
  const strip = (s: string) => s.replace(PLACEHOLDER_RE, " ").replace(URL_RE, " ");
  const capsWords = [...strip(all).matchAll(/\b[A-Za-z]{4,}\b/g)]
    .map((m) => m[0])
    .filter((w) => w === w.toUpperCase() && !ACRONYMS.has(w));
  const subjLetters = strip(subject).replace(/[^A-Za-z]/g, "");
  const subjUpper = subjLetters.replace(/[^A-Z]/g, "").length;
  const subjectShouting = subjLetters.length >= 4 && subjUpper / subjLetters.length >= 0.5;
  if (capsWords.length || subjectShouting) {
    warn("all_caps", subjectShouting ? "Subject is mostly uppercase." : `All-caps words: ${[...new Set(capsWords)].join(", ")}.`);
  }

  const seen = new Set<string>();
  for (const m of all.matchAll(PLACEHOLDER_RE)) {
    const field = m[1].toLowerCase();
    if (m[2] !== undefined || field === "email" || seen.has(field)) continue;
    seen.add(field);
    warn("missing_placeholder_fallback", `{{${field}}} has no fallback; use {{${field}|default}}.`);
  }

  const invalid = [...findInvalidTokens(all), ...expandSpintaxReport(all, seededRng("lint")).unbalanced];
  for (const raw of new Set(invalid)) {
    warn(
      "invalid_placeholder",
      `Malformed placeholder or unbalanced braces: ${raw}. Placeholders are {{field}} or {{field|fallback}}; spintax inside a fallback is not supported.`,
    );
  }
  return issues;
}
