/**
 * Cleans a rep's imported Gmail signature (Task 10, widened in Task 12). Unlike the template policy
 * (html-policy.ts, R26/R27), which rejects anything outside its allow-list so the rep fixes their
 * own markup, a signature comes from Gmail's editor and the rep cannot edit it here: so it is
 * CLEANED, never rejected (except when too large).
 *
 * - Real HTML parser (parse5's tree builder); never a regex for structure.
 * - Tags: html-policy's ALLOWED_TAGS, plus <img> under the logo exception below. Other embedded or
 *   active content is dropped with its contents; any other disallowed tag is unwrapped (its text
 *   stays).
 * - Logo exception (the ONLY image allowed anywhere in outgoing mail): at most MAX_IMAGES <img>, src
 *   https on *.googleusercontent.com, *.ggpht.com or the company domain (and its subdomains);
 *   integer width/height 1..600, plain-text alt; nothing else. A remote, static image with the same
 *   URL for every recipient: not tracking.
 * - Attributes: `href` on <a> (https:, mailto:, tel:; anything else unwraps the link to its text);
 *   table layout attributes (cellpadding, cellspacing, border, width, align, valign) on table,
 *   tbody, tr, td; `style` limited to text and layout properties with no value that could load or
 *   run anything, hide text (display, position, zero sizes, negative margins, tiny fonts, text the
 *   colour of its background) or move it.
 * - Links: utm_* parameters stripped; google.com/url?q= (and l.facebook.com) redirects unwrapped;
 *   a link whose visible text names a different domain/address than its target is flagged.
 * - The result is never passed through renderTemplate, spintax or placeholders.
 */
import { parseFragment, type DefaultTreeAdapterTypes as T } from "parse5";
import { ALLOWED_TAGS } from "@/lib/template/html-policy";

/** Cleaned HTML above this many bytes is refused (not stored). */
export const SIGNATURE_MAX_BYTES = 10 * 1024;

export type FlaggedLink = { text: string; href: string };

export type CleanOptions = {
  /** Company domain (ALLOWED_DOMAIN / the mailbox address's domain): its images are allowed too. */
  companyDomain?: string;
};

/** At most this many images (a logo, maybe a badge); later ones are dropped. */
export const MAX_IMAGES = 2;
const MAX_IMAGE_PX = 600;
/** Always-allowed image hosts (Gmail's signature image storage), matched as the host or a subdomain. */
const GOOGLE_IMAGE_DOMAINS = ["googleusercontent.com", "ggpht.com"];

/** The domain of a mailbox address, the company domain for cleanSignature's image allow-list. */
export function mailboxDomain(email: string | null | undefined): string | undefined {
  const at = (email ?? "").lastIndexOf("@");
  return at < 0 ? undefined : (email ?? "").slice(at + 1).trim().toLowerCase() || undefined;
}

export type CleanSignature =
  | { ok: true; html: string; text: string; flagged: FlaggedLink[] }
  | { ok: false; reason: "too_large" };

/** Dropped together with everything inside them. */
const DROP_WITH_CONTENT = new Set([
  "script", "style", "head", "title", "template", "noscript", "iframe", "frame", "frameset",
  "object", "embed", "applet", "svg", "math", "video", "audio", "picture", "source", "track", "canvas",
  "map", "area", "textarea", "select", "option", "button", "input", "link", "meta", "base",
  // Raw-text elements: their content is markup-looking text a mail client may render as markup.
  "xmp", "noembed", "noframes", "plaintext",
]);
const VOID = new Set(["br", "hr", "img"]);
const TEXT_PROPS = ["color", "font-weight", "font-style", "font-size", "font-family"];
const LAYOUT_PROPS = [
  "width", "max-width", "height", "vertical-align", "text-align", "line-height", "background-color", "border-collapse",
];
const BOX_PROP = /^(?:padding|margin)(?:-(?:top|right|bottom|left))?$/;
const BORDER_PROP = /^border(?:-(?:top|right|bottom|left))?(?:-(?:width|style|color))?$/;
const STYLE_PROPS = new Set([...TEXT_PROPS, ...LAYOUT_PROPS]);
const IMG_STYLE_PROPS = new Set(["width", "height", "display"]);
/** Checked on the lowercased value with all whitespace removed. */
const STYLE_BANNED = ["url(", "expression", "@import", "\\", "/*", "<", ">", "javascript:", "image-set(", "var("];

const TABLE_TAGS = new Set(["table", "tbody", "tr", "td"]);
const TABLE_ATTRS: Record<string, RegExp> = {
  cellpadding: /^\d{1,2}$/,
  cellspacing: /^\d{1,2}$/,
  border: /^\d{1,2}$/,
  width: /^\d{1,4}%?$/,
  align: /^(?:left|center|right|justify)$/i,
  valign: /^(?:top|middle|bottom|baseline)$/i,
};

type CNode =
  | { kind: "text"; value: string }
  | { kind: "el"; tag: string; href?: string; attrs?: [string, string][]; style?: string; children: CNode[] };

/** Shared across the whole walk (the image count is per signature). */
type Ctx = { domains: string[]; images: number };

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

/** Lowercased, whitespace-free, without !important: for comparing colours. */
const normColor = (v: string) => v.toLowerCase().replace(/\s+/g, "").replace(/!important$/, "");

/** A positive length/number (or auto): a zero size or line height would hide text. */
function positiveSize(value: string): boolean {
  const v = value.toLowerCase().replace(/\s*!important$/, "").trim();
  if (v === "auto") return true;
  const m = /^(\d*\.?\d+)(px|pt|em|rem|%)?$/.exec(v);
  return !!m && Number(m[1]) > 0;
}

/** An <img> width/height in CSS: whole pixels 1..600 (or auto). */
function imageCssSize(value: string): boolean {
  const v = value.toLowerCase().trim();
  if (v === "auto") return true;
  const m = /^(\d{1,3})(px)?$/.exec(v);
  return !!m && Number(m[1]) >= 1 && Number(m[1]) <= MAX_IMAGE_PX;
}

/** The element's own background-color, if any (it counts for its own text colour too). */
function ownBackground(raw: string): string | undefined {
  let bg: string | undefined;
  for (const decl of raw.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    if (decl.slice(0, i).trim().toLowerCase() !== "background-color") continue;
    const value = decl.slice(i + 1).trim();
    const squashed = value.toLowerCase().replace(/\s+/g, "");
    if (value && !STYLE_BANNED.some((b) => squashed.includes(b))) bg = value;
  }
  return bg;
}

/**
 * Filters a style attribute. `bg` is the background the text sits on (own or an ancestor's
 * background-color): white text is only readable on a background that is not white.
 */
function cleanStyle(raw: string, tag: string, bg: string | undefined): string | undefined {
  const isImg = tag === "img";
  const kept: string[] = [];
  for (const decl of raw.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const value = decl.slice(i + 1).trim();
    if (!value) continue;
    const isBorder = BORDER_PROP.test(prop);
    if (isImg ? !(IMG_STYLE_PROPS.has(prop) || isBorder) : !(STYLE_PROPS.has(prop) || BOX_PROP.test(prop) || isBorder)) continue;
    const squashed = value.toLowerCase().replace(/\s+/g, "");
    if (STYLE_BANNED.some((b) => squashed.includes(b))) continue;
    if (isImg) {
      if ((prop === "width" || prop === "height") && !imageCssSize(value)) continue;
      if (prop === "display" && squashed !== "block" && squashed !== "inline-block") continue;
    } else {
      if (prop === "font-size" && !readableFontSize(value)) continue;
      if (prop === "color") {
        const onColour = bg !== undefined && !invisibleColor(bg);
        if (onColour ? normColor(value) === normColor(bg) || isTransparent(value) : invisibleColor(value)) continue;
      }
      if (["width", "max-width", "height", "line-height"].includes(prop) && !positiveSize(value)) continue;
      // A negative margin moves text out of view.
      if (BOX_PROP.test(prop) && /(^|[\s(,])-\.?\d/.test(value)) continue;
    }
    kept.push(`${prop}: ${value}`);
  }
  return kept.length ? kept.join("; ") : undefined;
}

/** Fully transparent: invisible on any background. */
function isTransparent(value: string): boolean {
  const v = normColor(value);
  if (v === "transparent") return true;
  if (/^#[0-9a-f]{8}$/.test(v)) return v.endsWith("00");
  if (/^#[0-9a-f]{4}$/.test(v)) return v.endsWith("0");
  const fn = /^(?:rgba?|hsla?)\(([^)]*)\)$/.exec(v);
  const alpha = fn?.[1].split(/[,/]/)[3];
  return alpha !== undefined && parseFloat(alpha) === 0;
}

const hostAllowed = (host: string, domains: string[]) => domains.some((d) => host === d || host.endsWith(`.${d}`));

/** The normalised src when it is an https URL on an allowed image host, else undefined. */
function cleanImageSrc(raw: string, domains: string[]): string | undefined {
  const v = raw.replace(/[\t\n\r]/g, "").replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return undefined;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return undefined;
  if (!hostAllowed(u.hostname.toLowerCase(), domains)) return undefined;
  return u.href;
}

/** <img> attributes under the logo exception, in a fixed order; undefined drops the image. */
function cleanImage(n: T.Element, ctx: Ctx): CNode | undefined {
  const get = (name: string) => n.attrs.find((a) => a.name === name)?.value;
  const src = cleanImageSrc(get("src") ?? "", ctx.domains);
  if (!src || ctx.images >= MAX_IMAGES) return undefined;
  ctx.images++;
  const attrs: [string, string][] = [["src", src]];
  for (const dim of ["width", "height"]) {
    const v = get(dim)?.trim();
    if (v && /^\d{1,3}$/.test(v) && Number(v) >= 1 && Number(v) <= MAX_IMAGE_PX) attrs.push([dim, String(Number(v))]);
  }
  const alt = collapse(get("alt") ?? "").trim().slice(0, 200);
  if (alt) attrs.push(["alt", alt]);
  const style = get("style");
  const clean = style === undefined ? undefined : cleanStyle(style, "img", undefined);
  return { kind: "el", tag: "img", attrs, ...(clean ? { style: clean } : {}), children: [] };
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

/** `bg`: the nearest background-color the text sits on (own or an ancestor's). */
function convert(nodes: T.ChildNode[], ctx: Ctx, bg?: string): CNode[] {
  const out: CNode[] = [];
  for (const n of nodes) {
    if (isText(n)) {
      out.push({ kind: "text", value: n.value });
      continue;
    }
    if (!isElement(n)) continue; // comments, doctype
    const tag = n.tagName;
    if (tag === "img") {
      const img = cleanImage(n, ctx);
      if (img) out.push(img);
      continue;
    }
    if (DROP_WITH_CONTENT.has(tag)) continue;
    // Only the first style attribute counts (as in a browser); parse5 keeps duplicates.
    const style = n.attrs.find((a) => a.name === "style");
    const allowed = ALLOWED_TAGS.has(tag);
    const ownBg = allowed && style ? ownBackground(style.value) : undefined;
    const here = ownBg ?? bg;
    const children = convert(n.childNodes, ctx, here);
    if (!allowed) {
      out.push(...children);
      continue;
    }
    const el: CNode = { kind: "el", tag, children, ...(style ? { style: cleanStyle(style.value, tag, here) } : {}) };
    if (TABLE_TAGS.has(tag)) {
      const attrs: [string, string][] = [];
      for (const [name, re] of Object.entries(TABLE_ATTRS)) {
        const v = n.attrs.find((a) => a.name === name)?.value.trim();
        if (v !== undefined && re.test(v)) attrs.push([name, name === "align" || name === "valign" ? v.toLowerCase() : v]);
      }
      if (attrs.length) el.attrs = attrs;
    }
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
    const attrs =
      (n.href ? ` href="${escAttr(n.href)}"` : "") +
      (n.attrs ?? []).map(([k, v]) => ` ${k}="${escAttr(v)}"`).join("") +
      (n.style ? ` style="${escAttr(n.style)}"` : "");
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

export function cleanSignature(source: string, opts: CleanOptions = {}): CleanSignature {
  const company = (opts.companyDomain ?? "").trim().toLowerCase().replace(/^\.+|\.+$/g, "");
  const domains = [...GOOGLE_IMAGE_DOMAINS, ...(company.includes(".") ? [company] : [])];
  const tree = convert(parseFragment(source ?? "").childNodes, { domains, images: 0 });
  const html = toHtml(tree);
  if (Buffer.byteLength(html, "utf8") > SIGNATURE_MAX_BYTES) return { ok: false, reason: "too_large" };
  const flagged: FlaggedLink[] = [];
  flagLinks(tree, flagged);
  return { ok: true, html, text: toText(tree), flagged };
}
