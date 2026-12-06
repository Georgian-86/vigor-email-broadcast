/**
 * No-tracking policy for rep-authored HTML (rulings R26 and R27). The tick sends template markup as
 * is (it only escapes substituted values), so the HTML part is limited to simple formatting: an
 * allow-list of tags, and `href` on links as the only attribute. Anything else is rejected, never
 * cleaned up, so what the rep saves is exactly what is sent.
 *
 * The source is read with parse5's WHATWG tokenizer, which decodes character references in
 * attribute values and lowercases tag and attribute names exactly as a mail client's parser would.
 * Working on tokens (not a built tree) means every tag the author wrote is seen, including ones a
 * tree builder would drop or move (`<html>`, `<body>`, stray tags inside tables).
 */
import { Tokenizer, type Token } from "parse5";

export type HtmlPolicyViolation = {
  code: "disallowed_tag" | "disallowed_attribute" | "unsafe_link" | "disallowed_markup";
  /** What was found, e.g. "<img>", "style=", "javascript:alert(1)". */
  match: string;
  message: string;
};

export const ALLOWED_TAGS: ReadonlySet<string> = new Set([
  "p", "br", "a", "b", "strong", "i", "em", "u", "ul", "ol", "li", "blockquote", "div", "span",
  "h1", "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tr", "td", "th", "hr",
]);

const ALLOWED_LINK = /^(?:https?:\/\/|mailto:)/;
// A "<" that did not open a tag but looks like an attempt to: "< img", "<{img|img}", "<{{tag}}".
const BROKEN_TAG = /<\s*[a-z{!?/]/i;
const CONDITIONAL = /\[\s*(?:if|endif)\b/i;

/** Browsers drop ASCII whitespace and control characters inside a URL scheme. */
const normaliseHref = (decoded: string) => decoded.replace(/[\x00-\x20\x7f]/g, "").toLowerCase();

const SIMPLE = "HTML is limited to simple formatting (paragraphs, bold, italics, lists, headings, tables and links).";

export function htmlPolicyViolations(html: string): HtmlPolicyViolation[] {
  const found = new Map<string, HtmlPolicyViolation>();
  const add = (v: HtmlPolicyViolation) => {
    const key = `${v.code}:${v.match}`;
    if (!found.has(key)) found.set(key, v);
  };
  // Raw source of text runs (not decoded: "&lt;img" is a literal and fine). Runs that a tag
  // separates are joined with a newline-free marker so "<" from one run never pairs with the next.
  let text = "";
  let lastEnd = -1;
  const addText = (c: Token.CharacterToken) => {
    const loc = c.location;
    if (!loc) return;
    if (loc.startOffset !== lastEnd) text += "\u0001";
    text += html.slice(loc.startOffset, loc.endOffset);
    lastEnd = loc.endOffset;
  };

  const tag = (t: Token.TagToken) => {
    const name = t.tagName;
    if (!ALLOWED_TAGS.has(name)) {
      add({
        code: "disallowed_tag",
        match: `<${name}>`,
        message: `Remove <${name}>. ${SIMPLE} Anything that loads images, styles or scripts can track opens.`,
      });
      return; // the whole tag goes, so its attributes need no separate line
    }
    for (const attr of t.attrs) {
      if (name === "a" && attr.name === "href") {
        const value = normaliseHref(attr.value);
        if (!ALLOWED_LINK.test(value)) {
          const shown = value.slice(0, 40) || "(empty)";
          add({
            code: "unsafe_link",
            match: shown,
            message: `The link "${shown}" must start with https://, http:// or mailto:. For a placeholder link, write the scheme first, for example https://{{website}}.`,
          });
        }
        continue;
      }
      add({
        code: "disallowed_attribute",
        match: `${attr.name}=`,
        message:
          attr.name === "style"
            ? `Remove style= attributes. Inline styles can load remote images, so they are not allowed. ${SIMPLE}`
            : `Remove ${attr.name}= from <${name}>. The only attribute allowed is href on a link.`,
      });
    }
  };

  const tokenizer = new Tokenizer(
    { sourceCodeLocationInfo: true },
    {
      onStartTag: tag,
      onEndTag: () => {},
      onDoctype: () =>
        add({ code: "disallowed_markup", match: "<!doctype>", message: `Remove the <!DOCTYPE> line. Paste only the body of the email. ${SIMPLE}` }),
      onComment: (c) => {
        if (CONDITIONAL.test(c.data) || c.data.includes("<")) {
          add({
            code: "disallowed_markup",
            match: "<!--[if]-->",
            message: "Remove conditional comments (<!--[if ...]>). They can hide markup that loads remote content.",
          });
        }
      },
      onCharacter: addText,
      onNullCharacter: addText,
      onWhitespaceCharacter: addText,
      onEof: () => {},
    },
  );
  tokenizer.write(html, true);

  const broken = BROKEN_TAG.exec(text);
  if (broken) {
    add({
      code: "disallowed_markup",
      match: broken[0],
      message: `"${broken[0]}" looks like a broken or generated tag. Write tags in full, without spaces or {placeholders}, or write &lt; for a literal "<".`,
    });
  }
  return [...found.values()];
}
