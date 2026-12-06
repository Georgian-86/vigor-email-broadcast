import { auditWith } from "@/lib/audit";
import { withUser } from "@/lib/db/server";
import { validateTemplate, type TemplateFieldErrors, type TemplateInput } from "./validate";

export class TemplateValidationError extends Error {
  constructor(readonly errors: TemplateFieldErrors) {
    super("Template is not valid");
    this.name = "TemplateValidationError";
  }
}

export class TemplateNotFound extends Error {
  readonly code = "not_found";
  constructor() {
    super("Template not found. It may have been removed, or it belongs to someone else.");
    this.name = "TemplateNotFound";
  }
}

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/**
 * Creates (no id) or updates the actor's template under RLS, after the same R25/R26 checks the
 * editor shows live. Audit payload carries ids only.
 */
export async function saveTemplate(userId: string, input: TemplateInput & { id?: string }): Promise<{ id: string }> {
  const v = validateTemplate(input);
  if (!v.ok) throw new TemplateValidationError(v.errors);
  const t = v.value;
  return withUser(userId, async (c) => {
    let id: string;
    if (input.id) {
      if (!UUID.test(input.id)) throw new TemplateNotFound();
      const res = await c.query<{ id: string }>(
        "update templates set name = $2, subject = $3, body_text = $4, body_html = $5 where id = $1 returning id",
        [input.id, t.name, t.subject, t.body_text, t.body_html],
      );
      if (!res.rows[0]) throw new TemplateNotFound();
      id = res.rows[0].id;
    } else {
      const res = await c.query<{ id: string }>(
        "insert into templates (owner_id, name, subject, body_text, body_html) values ($1, $2, $3, $4, $5) returning id",
        [userId, t.name, t.subject, t.body_text, t.body_html],
      );
      id = res.rows[0].id;
    }
    await auditWith(c, "template.saved", "template", id, { created: !input.id }, userId);
    return { id };
  });
}
