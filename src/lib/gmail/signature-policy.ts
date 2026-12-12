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
 *   https (no userinfo, port or #fragment, no /proxy/ or /meips/ path, no {{ }} or {a|b} syntax) on
 *   lh<n>[-xx].googleusercontent.com, ci<n>.googleusercontent.com under /mail-sig/, *.ggpht.com, or
 *   the company domain (and its subdomains); integer width/height 16..600, plain-text alt; nothing
 *   else. A remote, static image with the same URL for every recipient: not tracking.
 * - Attributes: `href` on <a> (https:, mailto:, tel:; anything else unwraps the link to its text);
 *   table layout attributes (cellpadding, cellspacing, border, width, align, valign) on table,
 *   tbody, tr, td; `style` limited to text and layout properties with no value that could load or
 *   run anything, hide text or move it: no !important, no display/position, sizes positive and
 *   capped (height/line-height 600px, width/max-width 1000px or 100%), vertical-align keywords only,
 *   padding/margin px 0..100 each and a cumulative left/top offset <= 200px down the tree, no tiny
 *   fonts. Colours: background-color only when opaque and the text on it (own colour, else the
 *   inherited one, default #222) has contrast >= 2:1; a text colour only with contrast >= 2:1
 *   against its effective background (nearest kept one, else white).
 * - Nesting deeper than MAX_DEPTH kept elements is unwrapped (text kept).
 * - Links: utm_* parameters stripped; google.com/url?q= (and l.facebook.com) redirects unwrapped;
 *   a link whose visible text names a different domain/address than its target is flagged.
 * - The result is never passed through renderTemplate, spintax or placeholders.
 */
import { parseFragment, type DefaultTreeAdapterTypes as T } from "parse5";
import { ALLOWED_TAGS } from "@/lib/template/html-policy";
import { WHITE, contrast, parseColor, type Rgba } from "./css-color";

/** Cleaned HTML above this many bytes is refused (not stored). */
export const SIGNATURE_MAX_BYTES = 10 * 1024;

export type FlaggedLink = { text: string; href: string };

export type CleanOptions = {
  /** Company domain (ALLOWED_DOMAIN / the mailbox address's domain): its images are allowed too. */
  companyDomain?: string;
};

/** At most this many images (a logo, maybe a badge); later ones are dropped. */
export const MAX_IMAGES = 2;
const MIN_IMAGE_PX = 16;
const MAX_IMAGE_PX = 600;
/** padding/margin values above this could push text out of view. */
const MAX_BOX_PX = 100;
/** Minimum text/background contrast; below it text is treated as hidden. */
const MIN_CONTRAST = 2;
/** Cumulative left/top margin + padding down the tree. */
const MAX_OFFSET_PX = 200;
/** Deeper elements are unwrapped (their text kept). */
const MAX_DEPTH = 20;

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
type Ctx = { companyDomain?: string; images: number };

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

/** Sizes in px-equivalents, or % of the container; units other than these are dropped. */
const PX_PER: Record<string, number> = { px: 1, pt: 4 / 3, em: 16, rem: 16 };
const SIZE_LIMITS: Record<string, { px: number; pct: number; unitless?: number; keyword: string }> = {
  width: { px: 1000, pct: 100, keyword: "auto" },
  "max-width": { px: 1000, pct: 100, keyword: "none" },
  height: { px: 600, pct: 100, keyword: "auto" },
  "line-height": { px: 600, pct: 300, unitless: 3, keyword: "normal" },
};

/** A positive size within its cap: a zero size hides text, a huge one pushes it out of view. */
function sizeOk(prop: string, value: string): boolean {
  const lim = SIZE_LIMITS[prop];
  const v = value.toLowerCase().trim();
  if (v === lim.keyword || (prop === "width" && v === "auto")) return true;
  const m = /^(\d*\.?\d+)(px|pt|em|rem|%)?$/.exec(v);
  if (!m) return false;
  const n = Number(m[1]);
  if (!(n > 0)) return false;
  if (m[2] === "%") return n <= lim.pct;
  if (!m[2]) return lim.unitless !== undefined && n <= lim.unitless;
  return n * PX_PER[m[2]] <= lim.px;
}

const VERTICAL_ALIGN = new Set(["top", "middle", "bottom", "baseline", "text-top", "text-bottom"]);

/** An <img> width/height (attribute or CSS px): whole pixels MIN_IMAGE_PX..MAX_IMAGE_PX. */
const imagePx = (n: number) => Number.isInteger(n) && n >= MIN_IMAGE_PX && n <= MAX_IMAGE_PX;

function imageCssSize(value: string): boolean {
  const v = value.toLowerCase().trim();
  if (v === "auto") return true;
  const m = /^(\d{1,3})(px)?$/.exec(v);
  return !!m && imagePx(Number(m[1]));
}

/** The px values of a padding/margin value: bare 0 or px 0..MAX_BOX_PX, 1 to 4 of them; else undefined. */
function boxValues(value: string): number[] | undefined {
  const parts = value.toLowerCase().trim().split(/\s+/);
  if (parts.length < 1 || parts.length > 4) return undefined;
  const out: number[] = [];
  for (const p of parts) {
    if (p === "0") {
      out.push(0);
      continue;
    }
    const m = /^(\d*\.?\d+)px$/.exec(p);
    if (!m || Number(m[1]) > MAX_BOX_PX) return undefined;
    out.push(Number(m[1]));
  }
  return out;
}

/** The [left, top] offset a box declaration adds (right and bottom do not move text away). */
function boxOffset(prop: string, values: number[]): [number, number] {
  const side = prop.split("-")[1];
  if (side === "left") return [values[0], 0];
  if (side === "top") return [0, values[0]];
  if (side) return [0, 0];
  const [t, r = t, , l = r] = values;
  return [l, t];
}

/** A background-color is kept only when it parses and is fully opaque. */
function opaqueBackground(value: string): Rgba | undefined {
  const c = parseColor(value);
  return c && c[3] === 1 ? c : undefined;
}

/** What an element hands down to its children (and checks its own style against). */
type Inherited = {
  /** Effective background: nearest kept background-color, else white. */
  bg: Rgba;
  /** Effective text colour: nearest kept color, else Gmail's default #222. */
  fg: Rgba;
  /** Cumulative left/top margin + padding from the root, capped at MAX_OFFSET_PX. */
  left: number;
  top: number;
};
const ROOT: Inherited = { bg: WHITE, fg: [0x22, 0x22, 0x22, 1], left: 0, top: 0 };

/** Allowed declarations, in order: no empty value, no !important, nothing banned. */
function declarations(raw: string, isImg: boolean): [string, string][] {
  const out: [string, string][] = [];
  for (const decl of raw.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const value = decl.slice(i + 1).trim();
    if (!value) continue;
    const isBorder = BORDER_PROP.test(prop);
    if (isImg ? !(IMG_STYLE_PROPS.has(prop) || isBorder) : !(STYLE_PROPS.has(prop) || BOX_PROP.test(prop) || isBorder)) continue;
    const squashed = value.toLowerCase().replace(/\s+/g, "");
    // !important would change which declaration wins; Gmail's editor never writes it.
    if (squashed.includes("!important") || STYLE_BANNED.some((b) => squashed.includes(b))) continue;
    out.push([prop, value]);
  }
  return out;
}

/** An <img> style: width/height 16..600 px, display block/inline-block, border. */
function cleanImageStyle(raw: string): string | undefined {
  const kept = declarations(raw, true).filter(([prop, value]) => {
    const squashed = value.toLowerCase().replace(/\s+/g, "");
    if ((prop === "width" || prop === "height") && !imageCssSize(value)) return false;
    if (prop === "display" && squashed !== "block" && squashed !== "inline-block") return false;
    return true;
  });
  return kept.length ? kept.map(([p, v]) => `${p}: ${v}`).join("; ") : undefined;
}

/**
 * Filters an element's style against what it inherits, and returns what its children inherit.
 * - background-color: kept only when opaque AND the text on it (the element's own colour, else the
 *   inherited one) has contrast >= MIN_CONTRAST against it; otherwise dropped (safer than recolouring).
 * - color: kept only with contrast >= MIN_CONTRAST against the effective background.
 * - padding/margin: px 0..100 each, and the cumulative left/top offset stays <= MAX_OFFSET_PX.
 */
function cleanStyle(raw: string, inh: Inherited): { style?: string; next: Inherited } {
  const decls = declarations(raw, false);
  const colors = decls.filter(([p]) => p === "color").map(([, v]) => parseColor(v)).filter((c): c is Rgba => !!c);
  const textColour = colors.at(-1) ?? inh.fg;
  const bgs = decls.filter(([p]) => p === "background-color").map(([, v]) => opaqueBackground(v));
  const bgCandidate = bgs.at(-1);
  const bgKept = bgCandidate !== undefined && contrast(textColour, bgCandidate) >= MIN_CONTRAST ? bgCandidate : undefined;
  const bg = bgKept ?? inh.bg;
  let { fg, left, top } = inh;
  const kept: string[] = [];
  for (const [prop, value] of decls) {
    if (prop === "font-size" && !readableFontSize(value)) continue;
    if (prop === "background-color" && (!bgKept || !opaqueBackground(value))) continue;
    if (prop === "color") {
      const c = parseColor(value);
      if (!c || contrast(c, bg) < MIN_CONTRAST) continue;
      fg = c;
    }
    if (prop in SIZE_LIMITS && !sizeOk(prop, value)) continue;
    if (prop === "vertical-align" && !VERTICAL_ALIGN.has(value.toLowerCase())) continue;
    if (BOX_PROP.test(prop)) {
      const values = boxValues(value);
      if (!values) continue;
      const [dl, dt] = boxOffset(prop, values);
      if (left + dl > MAX_OFFSET_PX || top + dt > MAX_OFFSET_PX) continue;
      left += dl;
      top += dt;
    }
    kept.push(`${prop}: ${value}`);
  }
  return { style: kept.length ? kept.join("; ") : undefined, next: { bg, fg, left, top } };
}

/** Templating syntax in a URL: never per-recipient, so never allowed (defence in depth). */
const TEMPLATE_LIKE = /\{\{|\}\}|\{[^{}]*\|[^{}]*\}/;

/** Google hosts: lh<n>[-xx] (Drive/Photos), ci<n> only under /mail-sig/ (Gmail signature images). */
function googleImage(host: string, path: string): boolean {
  if (/^lh\d+(?:-[a-z0-9]+)?\.googleusercontent\.com$/.test(host)) return true;
  if (/^ci\d+\.googleusercontent\.com$/.test(host)) return path.startsWith("/mail-sig/");
  return host.endsWith(".ggpht.com");
}

/** The normalised src when it is an https URL allowed under the logo exception, else undefined. */
function cleanImageSrc(raw: string, companyDomain: string | undefined): string | undefined {
  const v = raw.replace(/[\t\n\r]/g, "").replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
  if (v.includes("#")) return undefined; // fragments carry the proxied target (#https://tracker/...)
  let decoded = v;
  try {
    decoded = decodeURIComponent(v);
  } catch {
    // keep the raw form
  }
  if (TEMPLATE_LIKE.test(v) || TEMPLATE_LIKE.test(decoded)) return undefined;
  let u: URL;
  try {
    u = new URL(v);
  } catch {
    return undefined;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port || u.hash) return undefined;
  const host = u.hostname.toLowerCase();
  const path = u.pathname.toLowerCase();
  if (path.includes("/proxy/") || path.includes("/meips/")) return undefined; // Google image proxies
  const company = companyDomain !== undefined && (host === companyDomain || host.endsWith(`.${companyDomain}`));
  if (!company && !googleImage(host, u.pathname)) return undefined;
  return u.href;
}

/** <img> attributes under the logo exception, in a fixed order; undefined drops the image. */
function cleanImage(n: T.Element, ctx: Ctx): CNode | undefined {
  const get = (name: string) => n.attrs.find((a) => a.name === name)?.value;
  const src = cleanImageSrc(get("src") ?? "", ctx.companyDomain);
  if (!src || ctx.images >= MAX_IMAGES) return undefined;
  ctx.images++;
  const attrs: [string, string][] = [["src", src]];
  for (const dim of ["width", "height"]) {
    const v = get(dim)?.trim();
    if (v && /^\d{1,3}$/.test(v) && imagePx(Number(v))) attrs.push([dim, String(Number(v))]);
  }
  const alt = collapse(get("alt") ?? "").trim().slice(0, 200);
  if (alt) attrs.push(["alt", alt]);
  const style = get("style");
  const clean = style === undefined ? undefined : cleanImageStyle(style);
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

/** `inh`: what the parent hands down; `depth`: kept elements above these nodes. */
function convert(nodes: T.ChildNode[], ctx: Ctx, inh: Inherited = ROOT, depth = 0): CNode[] {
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
    if (!ALLOWED_TAGS.has(tag) || depth >= MAX_DEPTH) {
      out.push(...convert(n.childNodes, ctx, inh, depth));
      continue;
    }
    const cleaned = style ? cleanStyle(style.value, inh) : { next: inh };
    const children = convert(n.childNodes, ctx, cleaned.next, depth + 1);
    const el: CNode = { kind: "el", tag, children, ...(style ? { style: cleaned.style } : {}) };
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
  const tree = convert(parseFragment(source ?? "").childNodes, { companyDomain: company.includes(".") ? company : undefined, images: 0 });
  const html = toHtml(tree);
  if (Buffer.byteLength(html, "utf8") > SIGNATURE_MAX_BYTES) return { ok: false, reason: "too_large" };
  const flagged: FlaggedLink[] = [];
  flagLinks(tree, flagged);
  return { ok: true, html, text: toText(tree), flagged };
}
