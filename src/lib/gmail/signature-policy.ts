/**
 * Cleans a rep's imported Gmail signature (Task 10). Unlike the template policy (html-policy.ts,
 * R26/R27), which rejects anything outside its allow-list so the rep fixes their own markup, a
 * signature comes from Gmail's editor and the rep cannot edit it here: so it is CLEANED, never
 * rejected (except when too large).
 *
 * - Real HTML parser (parse5's tree builder); never a regex for structure.
 * - Tags: html-policy's ALLOWED_TAGS. <img> and other embedded or active content are dropped with
 *   their contents; any other disallowed tag is unwrapped (its text stays).
 * - Attributes: `href` on <a> (https:, mailto:, tel:; anything else unwraps the link to its text),
 *   and `style` limited to color / font-weight / font-style / font-size / font-family with no
 *   value that could load or run anything.
 * - Links: utm_* parameters stripped; google.com/url?q= (and l.facebook.com) redirects unwrapped;
 *   a link whose visible text names a different domain/address than its target is flagged.
 * - The result is never passed through renderTemplate, spintax or placeholders.
 */
import { parseFragment, type DefaultTreeAdapterTypes as T } from "parse5";
import { ALLOWED_TAGS } from "@/lib/template/html-policy";

/** Cleaned HTML above this many bytes is refused (not stored). */
export const SIGNATURE_MAX_BYTES = 10 * 1024;

export type FlaggedLink = { text: string; href: string };

export type CleanSignature =
  | { ok: true; html: string; text: string; flagged: FlaggedLink[] }
  | { ok: false; reason: "too_large" };

/** Dropped together with everything inside them. */
const DROP_WITH_CONTENT = new Set([
  "img", "script", "style", "head", "title", "template", "noscript", "iframe", "frame", "frameset",
  "object", "embed", "applet", "svg", "math", "video", "audio", "picture", "source", "track", "canvas",
  "map", "area", "textarea", "select", "option", "button", "input", "link", "meta", "base",
  // Raw-text elements: their content is markup-looking text a mail client may render as markup.
  "xmp", "noembed", "noframes", "plaintext",
]);
const VOID = new Set(["br", "hr"]);
const STYLE_PROPS = new Set(["color", "font-weight", "font-style", "font-size", "font-family"]);
/** Checked on the lowercased value with all whitespace removed. */
const STYLE_BANNED = ["url(", "expression", "@import", "\\", "/*", "<", ">", "javascript:", "image-set(", "var("];

type CNode =
  | { kind: "text"; value: string }
  | { kind: "el"; tag: string; href?: string; style?: string; children: CNode[] };

const FONT_SIZE_KEYWORDS = new Set(["x-small", "small", "medium", "large", "x-large", "xx-large", "smaller", "larger"]);
/** Below these, text is effectively invisible (hidden-text spam trick). */
const MIN_FONT: Record<string, number> = { px: 8, pt: 6, em: 0.6, rem: 0.6, "%": 60 };

/** A readable font size: a known keyword, or a number with a unit at or above MIN_FONT. */
function readableFontSize(value: string): boolean {
  const v = value.toLowerCase().replace(/\s*!important$/, "").trim();
  if (FONT_SIZE_KEYWORDS.has(v)) return true;
  const m = /^(\d*\.?\d+)(px|pt|em|rem|%)$/.exec(v);
  return !!m && Number(m[1]) >= MIN_FONT[m[2]];
}

/** White or transparent text is invisible on the usual white message background. */
function invisibleColor(value: string): boolean {
  const v = value.toLowerCase().replace(/\s+/g, "").replace(/!important$/, "");
  if (v === "white" || v === "transparent") return true;
  const hex = /^#([0-9a-f]{3,8})$/.exec(v)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    if (full.length === 8 && full.slice(6) === "00") return true;
    return full.slice(0, 6) === "ffffff";
  }
  const fn = /^(?:rgba?|hsla?)\(([^)]*)\)$/.exec(v);
  if (fn) {
    const parts = fn[1].split(/[,/]/);
    const alpha = parts[3];
    if (alpha !== undefined && parseFloat(alpha) === 0) return true;
    if (v.startsWith("rgb")) return parts.slice(0, 3).every((p) => p === "255" || p === "100%");
    return parts[2] === "100%"; // hsl(*, *, 100%) is white
  }
  return false;
}

function cleanStyle(raw: string): string | undefined {
  const kept: string[] = [];
  for (const decl of raw.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const value = decl.slice(i + 1).trim();
    if (!STYLE_PROPS.has(prop) || !value) continue;
    const squashed = value.toLowerCase().replace(/\s+/g, "");
    if (STYLE_BANNED.some((b) => squashed.includes(b))) continue;
    if (prop === "font-size" && !readableFontSize(value)) continue;
    if (prop === "color" && invisibleColor(value)) continue;
    kept.push(`${prop}: ${value}`);
  }
  return kept.length ? kept.join("; ") : undefined;
}

const REDIRECTS: { hosts: Set<string>; path: string; params: string[] }[] = [
  { hosts: new Set(["google.com", "www.google.com"]), path: "/url", params: ["q", "url"] },
  { hosts: new Set(["l.facebook.com", "lm.facebook.com"]), path: "/l.php", params: ["u"] },
];

/** Allowed, normalised href, or undefined when the link must be unwrapped to its text. */
function cleanHref(raw: string, depth = 0): string | undefined {
  // Browsers drop leading/trailing C0 controls and spaces, and tabs/newlines anywhere.
  const v = raw.replace(/[\t\n\r]/g, "").replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return undefined;
  }
  if (u.protocol === "mailto:" || u.protocol === "tel:") return v;
  if (u.protocol !== "https:") return undefined;

  const redirect = REDIRECTS.find((r) => r.hosts.has(u.hostname.toLowerCase()) && u.pathname === r.path);
  if (redirect && depth < 3) {
    const target = redirect.params.map((p) => u.searchParams.get(p)).find((t) => t);
    if (target) return cleanHref(target, depth + 1);
  }

  const utm = [...u.searchParams.keys()].filter((k) => /^utm_/i.test(k));
  if (!utm.length) return depth ? u.href : v;
  for (const k of utm) u.searchParams.delete(k);
  u.search = u.searchParams.toString();
  return u.href;
}

const isElement = (n: T.ChildNode): n is T.Element => "tagName" in n;
const isText = (n: T.ChildNode): n is T.TextNode => n.nodeName === "#text";

function convert(nodes: T.ChildNode[]): CNode[] {
  const out: CNode[] = [];
  for (const n of nodes) {
    if (isText(n)) {
      out.push({ kind: "text", value: n.value });
      continue;
    }
    if (!isElement(n)) continue; // comments, doctype
    const tag = n.tagName;
    if (DROP_WITH_CONTENT.has(tag)) continue;
    const children = convert(n.childNodes);
    if (!ALLOWED_TAGS.has(tag)) {
      out.push(...children);
      continue;
    }
    const style = n.attrs.find((a) => a.name === "style");
    const el: CNode = { kind: "el", tag, children, ...(style ? { style: cleanStyle(style.value) } : {}) };
    if (tag === "a") {
      const href = n.attrs.find((a) => a.name === "href");
      const clean = href ? cleanHref(href.value) : undefined;
      // No visible text left (it wrapped only an image, or a nested anchor emptied it): no link.
      if (!clean || !textOf(children).trim()) {
        out.push(...children);
        continue;
      }
      el.href = clean;
    }
    out.push(el);
  }
  return out;
}

const escText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function toHtml(nodes: CNode[]): string {
  let s = "";
  for (const n of nodes) {
    if (n.kind === "text") {
      s += escText(n.value);
      continue;
    }
    const attrs = (n.href ? ` href="${escAttr(n.href)}"` : "") + (n.style ? ` style="${escAttr(n.style)}"` : "");
    s += VOID.has(n.tag) ? `<${n.tag}${attrs}>` : `<${n.tag}${attrs}>${toHtml(n.children)}</${n.tag}>`;
  }
  return s;
}

const textOf = (nodes: CNode[]): string =>
  nodes.map((n) => (n.kind === "text" ? n.value : n.tag === "br" ? " " : textOf(n.children))).join("");
const collapse = (s: string) => s.replace(/\s+/g, " ");

/** "https://www.Vigor.com/" and "vigor.com" compare equal. */
const normUrl = (s: string) => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "");
const LOOKS_LIKE_URL = /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i;
const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hostOf = (s: string) => {
  try {
    return new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return undefined;
  }
};
const mailtoAddress = (href: string) => {
  const a = href.slice("mailto:".length).split("?")[0];
  try {
    return decodeURIComponent(a);
  } catch {
    return a;
  }
};
const telValue = (href: string) => {
  const v = href.slice("tel:".length);
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

function flagLinks(nodes: CNode[], out: FlaggedLink[]): void {
  for (const n of nodes) {
    if (n.kind !== "el") continue;
    if (n.tag === "a" && n.href) {
      const text = collapse(textOf(n.children)).trim();
      const lower = n.href.toLowerCase();
      if (lower.startsWith("https:") && LOOKS_LIKE_URL.test(text)) {
        if (hostOf(text) !== hostOf(n.href)) out.push({ text, href: n.href });
      } else if (lower.startsWith("mailto:") && LOOKS_LIKE_EMAIL.test(text)) {
        if (text.toLowerCase() !== mailtoAddress(n.href).toLowerCase()) out.push({ text, href: n.href });
      }
    }
    flagLinks(n.children, out);
  }
}

const PARAGRAPH = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "ul", "ol", "table", "hr"]);
const LINE = new Set(["div", "li", "tr"]);

/** Readable plain-text rendering: blocks become line breaks, links "text (url)" when they differ. */
function toText(nodes: CNode[]): string {
  let out = "";
  let pending = 0;
  const brk = (n: number) => {
    if (out) pending = Math.max(pending, n);
  };
  const emit = (raw: string) => {
    let s = collapse(raw);
    if (pending || !out) {
      s = s.replace(/^ +/, "");
      if (!s) return;
      if (out) out = out.replace(/ +$/, "") + "\n".repeat(pending);
      pending = 0;
    } else if (out.endsWith(" ") && s.startsWith(" ")) {
      s = s.slice(1);
    }
    out += s;
  };
  const linkText = (n: Extract<CNode, { kind: "el" }>) => {
    const text = collapse(textOf(n.children)).trim();
    const href = n.href ?? "";
    const lower = href.toLowerCase();
    let value: string;
    let same: boolean;
    if (lower.startsWith("mailto:")) {
      value = mailtoAddress(href);
      same = text.toLowerCase() === value.toLowerCase();
    } else if (lower.startsWith("tel:")) {
      value = telValue(href);
      // "555 123 4567" for tel:+15551234567 is the same number written without the country code.
      const a = text.replace(/\D/g, "");
      const b = value.replace(/\D/g, "");
      same = a === b || (a.length >= 7 && b.endsWith(a));
    } else {
      value = href;
      same = normUrl(text) === normUrl(href);
    }
    if (!text) return value;
    return same ? text : `${text} (${value})`;
  };
  const walk = (list: CNode[]) => {
    for (const n of list) {
      if (n.kind === "text") {
        emit(n.value);
        continue;
      }
      if (n.tag === "br") {
        pending = out ? Math.min(pending + 1, 2) : 0;
        continue;
      }
      if (n.tag === "a") {
        emit(linkText(n));
        continue;
      }
      const block = PARAGRAPH.has(n.tag) ? 2 : LINE.has(n.tag) ? 1 : 0;
      if (block) brk(block);
      if ((n.tag === "td" || n.tag === "th") && out && !pending) emit(" ");
      if (n.tag === "li") emit("- ");
      walk(n.children);
      if (block) brk(block);
    }
  };
  walk(nodes);
  return out.replace(/ +$/, "");
}

export function cleanSignature(source: string): CleanSignature {
  const tree = convert(parseFragment(source ?? "").childNodes);
  const html = toHtml(tree);
  if (Buffer.byteLength(html, "utf8") > SIGNATURE_MAX_BYTES) return { ok: false, reason: "too_large" };
  const flagged: FlaggedLink[] = [];
  flagLinks(tree, flagged);
  return { ok: true, html, text: toText(tree), flagged };
}
