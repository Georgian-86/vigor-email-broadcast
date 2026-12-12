/**
 * Pure helpers shared by buildMime (server) and the email preview (client): no Node-only imports.
 */

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * A plain-text template body as HTML, for the HTML part a signature with markup needs: every
 * character escaped, blank lines start a new <p>, single newlines become <br>. URLs are NOT turned
 * into links (the HTML part must not carry links the text part does not show as such).
 */
export function plainTextToHtml(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n/)
    .map((p) => p.replace(/^\n+|\s+$/g, ""))
    .filter((p) => p.trim() !== "")
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

/**
 * CSP source expressions for the <img> sources in a CLEANED signature (signature-policy.ts output,
 * whose only img src values are allow-listed https URLs): origin + exact path, so the preview frame
 * can load those images and nothing else. CSP ignores the query; a path ending in "/" (which CSP
 * reads as a whole directory) or holding a CSP delimiter is left out, so that image does not load.
 */
export function signatureImageSources(cleanHtml: string): string[] {
  const out = new Set<string>();
  for (const m of cleanHtml.matchAll(/<img src="([^"]+)"/g)) {
    try {
      const u = new URL(m[1].replace(/&amp;/g, "&"));
      if (u.protocol === "https:" && isExactSource(`${u.origin}${u.pathname}`)) out.add(`${u.origin}${u.pathname}`);
    } catch {
      // not a URL: no source
    }
  }
  return [...out];
}

/** https://host/path with a non-directory path and no whitespace, quote or CSP delimiter. */
export const isExactSource = (s: string) => /^https:\/\/[a-z0-9.-]+\/[^\s;,'"]*[^\s;,'"/]$/i.test(s);
