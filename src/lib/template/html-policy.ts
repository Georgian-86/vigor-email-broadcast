/**
 * No-tracking policy for rep-authored HTML (ruling R26). The tick sends template markup as is
 * (it only escapes substituted values), so anything that makes a mail client fetch a remote
 * resource (an open pixel, a stylesheet, a font) or run code is refused at save and at schedule.
 * This is a deny-list over the raw source, not a sanitiser: it errs on the side of rejecting.
 */

export type HtmlPolicyViolation = {
  code: "remote_content" | "unsafe_link";
  /** The offending text as matched (lowercased), e.g. "<img" or "javascript:". */
  match: string;
  message: string;
};

type Rule = { re: RegExp; label: string };

// Each rule names the construct in words a rep can act on.
const REMOTE: Rule[] = [
  ...["img", "script", "iframe", "object", "embed", "link", "form", "video", "audio", "source"].map((tag) => ({
    re: new RegExp(`<${tag}\\b`, "i"),
    label: `<${tag}`,
  })),
  // Not in the R26 list, but each can load a remote resource or post data on its own.
  ...["svg", "image", "input", "picture", "track", "frame", "frameset", "base", "meta", "applet", "portal"].map(
    (tag) => ({ re: new RegExp(`<${tag}\\b`, "i"), label: `<${tag}` }),
  ),
  { re: /srcset/i, label: "srcset" },
  { re: /\bsrc\s*=/i, label: "src=" },
  { re: /background\s*=/i, label: "background=" },
  { re: /\bping\s*=/i, label: "ping=" },
  { re: /url\s*\(/i, label: "url(" },
  { re: /image-set\s*\(/i, label: "image-set(" },
  { re: /@import/i, label: "@import" },
];

const HREF = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
const ALLOWED_LINK = /^(?:https?:\/\/|mailto:)/;

const NAMED: Record<string, string> = { colon: ":", tab: "\t", newline: "\n", sol: "/", lpar: "(", rpar: ")" };

/** Decodes the entity tricks used to hide a scheme ("java&#x09;script&colon;"). */
function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

/** Browsers drop ASCII whitespace and control characters inside a URL scheme. */
const normaliseHref = (raw: string) =>
  decodeEntities(raw)
    .replace(/[\x00-\x20\x7f]/g, "")
    .toLowerCase();

export function htmlPolicyViolations(html: string): HtmlPolicyViolation[] {
  const out: HtmlPolicyViolation[] = [];
  for (const rule of REMOTE) {
    if (rule.re.test(html)) {
      out.push({
        code: "remote_content",
        match: rule.label,
        message: `Remove ${rule.label}: it makes the reader's mail client load content from a server, which works as an open tracker. Link to it instead.`,
      });
    }
  }
  const badLinks = new Set<string>();
  for (const m of html.matchAll(HREF)) {
    const value = normaliseHref(m[1] ?? m[2] ?? m[3] ?? "");
    if (!ALLOWED_LINK.test(value)) badLinks.add(value.slice(0, 40) || "(empty)");
  }
  for (const value of badLinks) {
    out.push({
      code: "unsafe_link",
      match: value,
      message: `The link "${value}" must start with https://, http:// or mailto:. For a placeholder link, write the scheme first, for example https://{{website}}.`,
    });
  }
  return out;
}
