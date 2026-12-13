import { auditWith } from "@/lib/audit";
import type { PoolClient } from "pg";
import { withUser } from "@/lib/db/server";
import { TEMPLATE_LIMITS, validateTemplate, type TemplateFieldErrors, type TemplateInput } from "./validate";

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

/** R28: a template used by a scheduled, running or paused campaign cannot change. */
export class TemplateLocked extends Error {
  readonly code = "locked";
  constructor(readonly liveCampaigns: number) {
    super(lockedCopy(liveCampaigns));
    this.name = "TemplateLocked";
  }
}

export const lockedCopy = (n: number) =>
  `Used by ${n} live ${n === 1 ? "campaign" : "campaigns"}. Duplicate it to make changes.`;
/** The same refusal when the count is unknown (the 0012 trigger's template_locked; review M7). */
export const LOCKED_BY_LIVE_CAMPAIGN_COPY = "Used by a live campaign. Duplicate it to make changes.";

/** Live campaigns using a template, as far as the actor can see (owners see their own; admins all). */
export async function liveCampaignCount(c: PoolClient, templateId: string): Promise<number> {
  const { rows } = await c.query<{ n: number }>(
    `select count(distinct ca.id)::int as n
       from campaign_steps s join campaigns ca on ca.id = s.campaign_id
      where s.template_id = $1 and ca.status in ('scheduled', 'running', 'paused')`,
    [templateId],
  );
  return rows[0].n;
}

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/**
 * Creates (no id) or updates the actor's template under RLS, after the same R25/R27 checks the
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
      // Lock first so a concurrent scheduleCampaign (which reads it `for share`) is ordered with us.
      const found = await c.query("select id from templates where id = $1 for update", [input.id]);
      if (!found.rows[0]) throw new TemplateNotFound();
      const live = await liveCampaignCount(c, input.id);
      if (live > 0) throw new TemplateLocked(live);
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

/** Copies a template the actor can see into the actor's own templates (R28's way to edit a locked one). */
export async function duplicateTemplate(userId: string, id: string): Promise<{ id: string }> {
  if (!UUID.test(id)) throw new TemplateNotFound();
  return withUser(userId, async (c) => {
    const src = await c.query<{ name: string; subject: string; body_text: string; body_html: string | null }>(
      "select name, subject, body_text, body_html from templates where id = $1",
      [id],
    );
    const t = src.rows[0];
    if (!t) throw new TemplateNotFound();
    const name = `${t.name} (copy)`.slice(0, TEMPLATE_LIMITS.name);
    const res = await c.query<{ id: string }>(
      "insert into templates (owner_id, name, subject, body_text, body_html) values ($1, $2, $3, $4, $5) returning id",
      [userId, name, t.subject, t.body_text, t.body_html],
    );
    const copy = res.rows[0].id;
    // Task 14: attachments belong to the template, so the copy carries them (same stored files).
    await c.query(
      `insert into template_attachments (template_id, blob_sha256, filename, position)
       select $1, blob_sha256, filename, position from template_attachments where template_id = $2
        order by position, created_at`,
      [copy, id],
    );
    await auditWith(c, "template.saved", "template", copy, { created: true, duplicated_from: id }, userId);
    return { id: copy };
  });
}
