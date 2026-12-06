/** The contact data a template can reference, as stored. */
export interface TemplateVarSource {
  email: string;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  domain: string | null;
  custom: Record<string, unknown> | null;
  /** campaign_contacts.vars */
  cc_vars: Record<string, unknown> | null;
}

/**
 * Contact columns, then contact.custom, then campaign_contacts.vars (most specific wins).
 * The tick, the scheduler's pre-send check and the editor preview all use this, so what the
 * rep previews is what is sent.
 */
export function templateVars(src: TemplateVarSource): Record<string, string | undefined> {
  const vars: Record<string, string | undefined> = {
    email: src.email,
    first_name: src.first_name ?? undefined,
    last_name: src.last_name ?? undefined,
    company: src.company ?? undefined,
    domain: src.domain ?? undefined,
  };
  for (const s of [src.custom, src.cc_vars]) {
    for (const [k, v] of Object.entries(s ?? {})) {
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") vars[k] = String(v);
    }
  }
  return vars;
}
