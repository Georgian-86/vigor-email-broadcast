import { htmlPolicyViolations } from "./html-policy";

/**
 * Field caps (ruling R25). Spintax expansion is O(n²) on unbalanced braces, so stored fields stay
 * small; cold email rarely needs more than 2 KB. An uploaded file may be up to 200 KB, but what is
 * saved from it must still fit these caps.
 */
export const TEMPLATE_LIMITS = {
  name: 120,
  subject: 300,
  bodyBytes: 20 * 1024,
  uploadBytes: 200 * 1024,
} as const;

export type TemplateInput = {
  name: string;
  subject: string;
  body_text: string;
  body_html: string | null;
};
export type TemplateField = keyof TemplateInput;
export type TemplateFieldErrors = Partial<Record<TemplateField, string>>;

const encoder = new TextEncoder();
export const utf8Bytes = (s: string) => encoder.encode(s).length;

const kb = (bytes: number) => `${Math.ceil(bytes / 1024)} KB`;

/** Pure, shared by the editor (live) and the server (save and schedule). */
export function validateTemplate(
  input: TemplateInput,
): { ok: true; value: TemplateInput } | { ok: false; errors: TemplateFieldErrors } {
  const name = String(input.name ?? "").trim();
  const subject = String(input.subject ?? "").trim();
  const body_text = String(input.body_text ?? "");
  const html = input.body_html == null ? "" : String(input.body_html);
  const body_html = html.trim() ? html : null;
  const errors: TemplateFieldErrors = {};

  if (!name) errors.name = "Give the template a name so you can find it in the campaign wizard.";
  else if (name.length > TEMPLATE_LIMITS.name) errors.name = `Keep the name under ${TEMPLATE_LIMITS.name} characters.`;

  if (!subject) errors.subject = "Add a subject line.";
  else if (subject.length > TEMPLATE_LIMITS.subject)
    errors.subject = `The subject is ${subject.length} characters. Keep it to ${TEMPLATE_LIMITS.subject} characters or fewer.`;

  if (!body_text.trim())
    errors.body_text = "Write the plain-text version. Every email carries one, even when it also has HTML.";
  else if (utf8Bytes(body_text) > TEMPLATE_LIMITS.bodyBytes)
    errors.body_text = `The plain-text body is ${kb(utf8Bytes(body_text))}. Templates are capped at 20 KB; shorten it.`;

  if (body_html !== null) {
    if (utf8Bytes(body_html) > TEMPLATE_LIMITS.bodyBytes) {
      errors.body_html = `The HTML body is ${kb(utf8Bytes(body_html))}. Templates are capped at 20 KB; shorten it.`;
    } else {
      const v = htmlPolicyViolations(body_html);
      if (v.length) errors.body_html = v.map((x) => x.message).join(" ");
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, subject, body_text, body_html } };
}
