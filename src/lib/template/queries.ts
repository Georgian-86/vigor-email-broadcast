import { withUser } from "@/lib/db/server";
import { cleanSignature, mailboxDomain } from "@/lib/gmail/signature-policy";
import type { Template } from "@/lib/db/types";
import { liveCampaignCount } from "./save";
import type { TemplateVarSource } from "./vars";

export type TemplateListRow = Pick<Template, "id" | "name" | "subject" | "created_at"> & {
  has_html: boolean;
  campaigns: number;
};

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;

/** The actor's own templates, newest first (admins see their own here too). */
export function listTemplates(userId: string): Promise<TemplateListRow[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<TemplateListRow>(
      `select t.id, t.name, t.subject, t.created_at, t.body_html is not null as has_html,
              (select count(distinct s.campaign_id)::int from campaign_steps s where s.template_id = t.id) as campaigns
         from templates t where t.owner_id = $1
        order by t.created_at desc`,
      [userId],
    );
    return rows;
  });
}

/** A template the actor can see, with how many live campaigns use it (R28: those lock it). */
export function getTemplate(userId: string, id: string): Promise<(Template & { live_campaigns: number }) | null> {
  if (!UUID.test(id)) return Promise.resolve(null);
  return withUser(userId, async (c) => {
    const { rows } = await c.query<Template>("select * from templates where id = $1", [id]);
    if (!rows[0]) return null;
    return { ...rows[0], live_campaigns: await liveCampaignCount(c, id) };
  });
}

export type PreviewContact = TemplateVarSource & { id: string };

/**
 * Up to `n` random team contacts for the live preview (contacts are team-wide readable).
 * Rows with a name and company first, so the preview shows realistic values when they exist.
 */
export function previewContacts(userId: string, n = 3): Promise<PreviewContact[]> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<PreviewContact>(
      `select id, email, first_name, last_name, company, domain, custom, null::jsonb as cc_vars
         from contacts
        order by (first_name is not null and company is not null) desc, random()
        limit $1`,
      [n],
    );
    return rows;
  });
}

/** The sending mailbox's enabled Gmail signature, as buildMime places it (cleaned; never rendered). */
export type PreviewSignature = { text: string; html: string };
export type Sender = { name: string; email: string; signature: PreviewSignature | null };

type SignatureCols = { signature_enabled: boolean | null; signature_text: string | null; signature_html: string | null };

/** Mirrors the tick: only an enabled signature with text, html cleaned again. */
function previewSignature(r: SignatureCols | undefined, mailboxEmail: string | null | undefined): PreviewSignature | null {
  if (!r?.signature_enabled || !r.signature_text?.trim()) return null;
  const clean = cleanSignature(r.signature_html ?? "", { companyDomain: mailboxDomain(mailboxEmail) });
  return { text: r.signature_text, html: clean.ok ? clean.html : "" };
}

/** Preview sender: the user's first mailbox (or their profile email), with its enabled signature. */
export function senderFor(userId: string): Promise<Sender> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<{ full_name: string | null; email: string; mailbox: string | null } & SignatureCols>(
      `select p.full_name, p.email, m.email as mailbox, m.signature_enabled, m.signature_text, m.signature_html
         from profiles p
         left join lateral (
           select email, signature_enabled, signature_text, signature_html from mailboxes
            where owner_id = p.id order by created_at limit 1) m on true
        where p.id = $1`,
      [userId],
    );
    const r = rows[0];
    return {
      name: r?.full_name?.trim() || r?.email || "",
      email: r?.mailbox ?? r?.email ?? "",
      signature: previewSignature(r, r?.mailbox),
    };
  });
}

/** A campaign mailbox's enabled signature (RLS: the owner's own, or any for an admin). */
export function mailboxSignature(userId: string, mailboxId: string): Promise<PreviewSignature | null> {
  return withUser(userId, async (c) => {
    const { rows } = await c.query<SignatureCols & { email: string }>(
      "select email, signature_enabled, signature_text, signature_html from mailboxes where id = $1",
      [mailboxId],
    );
    return previewSignature(rows[0], rows[0]?.email);
  });
}
