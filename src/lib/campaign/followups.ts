import { auditWith } from "@/lib/audit";
import { leaveUserRole, withUser } from "@/lib/db/server";
import { CampaignError } from "./schedule";

/**
 * Follow-up steps (owner request 2026-12-13; followups-advice.md Task A). Step 0 is the first touch;
 * follow-ups are steps 1..n (n <= 4), each with its own template and a delay in whole days counted
 * from the first touch's actual send. The database materialises each next follow-up when it is due
 * (enqueue_due_followups, migration 0013); the engine sends it in the first touch's thread after a
 * reply check. Editing is allowed while the campaign is live.
 */

export const MAX_FOLLOWUPS = 4;
export const FOLLOWUP_MIN_DELAY_DAYS = 1;
export const FOLLOWUP_MAX_DELAY_DAYS = 30;
/** The wizard's defaults when the rep turns follow-ups on (PRD Q7, closed). */
export const DEFAULT_FOLLOWUP_DAYS: readonly number[] = [1, 3, 7, 9];

export interface FollowupStepInput {
  delayDays: number;
  templateId: string;
}
export interface FollowupStep extends FollowupStepInput {
  /** 1..n, contiguous, in the order given. */
  stepNo: number;
}
export type FollowupValidation = { ok: true; steps: FollowupStep[] } | { ok: false; reason: string };

const UUID = /^[\da-f]{8}(?:\x2d[\da-f]{4}){3}\x2d[\da-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

/**
 * Shape checks only (no database): at most 4 steps, whole days 1..30, each later than the one
 * before (strictly increasing), template ids well formed. Steps are numbered 1..n in input order,
 * so they are contiguous by construction.
 */
export function validateFollowupSteps(input: unknown): FollowupValidation {
  if (!Array.isArray(input)) return { ok: false, reason: "Follow-ups must be a list." };
  if (input.length > MAX_FOLLOWUPS) return { ok: false, reason: `Add at most ${MAX_FOLLOWUPS} follow-ups.` };
  const steps: FollowupStep[] = [];
  for (const [i, raw] of input.entries()) {
    const s = raw as Partial<FollowupStepInput> | null;
    const days = s?.delayDays;
    if (
      typeof days !== "number" ||
      !Number.isInteger(days) ||
      days < FOLLOWUP_MIN_DELAY_DAYS ||
      days > FOLLOWUP_MAX_DELAY_DAYS
    ) {
      return {
        ok: false,
        reason: `Follow-up days must be whole numbers from ${FOLLOWUP_MIN_DELAY_DAYS} to ${FOLLOWUP_MAX_DELAY_DAYS}.`,
      };
    }
    if (!isId(s?.templateId)) return { ok: false, reason: "Choose a template for every follow-up." };
    if (i > 0 && days <= steps[i - 1].delayDays) {
      return { ok: false, reason: "Each follow-up must come later than the one before it." };
    }
    steps.push({ stepNo: i + 1, delayDays: days, templateId: s.templateId });
  }
  return { ok: true, steps };
}

/**
 * Replaces a campaign's follow-up steps (1..n) with `input`, in one transaction under the campaign
 * row lock. Works on draft and live (scheduled, running, paused) send-mode campaigns; refuses
 * draft-mode (`followups_draft_mode`) and cancelled ones (`not_editable`; completed is not final,
 * adding contacts reopens it). Templates
 * must be the campaign owner's (`template_not_owned`; invisible ones are `no_template`) and carry
 * no attachments (`followup_attachments`). Templates are read `for share`, so adding a step locks
 * its template (R28) against a concurrent saveTemplate. Step 0 is never touched.
 * The campaign row lock also orders this against enqueue_due_followups, which share-locks the
 * campaigns it materialises for (skipping one being edited): it never inserts a step this call has
 * removed or re-timed, and rows it inserted first are seen and cancelled or re-timed here.
 *
 * Messages already queued for a follow-up whose step is gone are cancelled (`step_removed`), never
 * failed. Queued follow-ups whose step's delay changed are re-timed with the materialiser's rule
 * (max(step 0 sent_at + days * 24 h, previous step sent_at + 24 h)); claimed or sent ones are left
 * alone. Steps not yet materialised simply follow the new settings.
 */
export async function setFollowupSteps(
  userId: string,
  campaignId: string,
  input: FollowupStepInput[],
): Promise<{ steps: number; cancelled: number }> {
  const v = validateFollowupSteps(input);
  if (!v.ok) throw new CampaignError("followups_invalid", v.reason);
  if (!isId(campaignId)) throw new CampaignError("not_found");
  const steps = v.steps;
  try {
    return await withUser(userId, async (c) => {
      // RLS: a rep sees only their own campaigns, admins all. Invisible = not found.
      const { rows } = await c.query<{ id: string; owner_id: string; status: string; mode: string }>(
        "select id, owner_id, status, mode from campaigns where id = $1 for update",
        [campaignId],
      );
      const camp = rows[0];
      if (!camp) throw new CampaignError("not_found");
      if (camp.status === "cancelled") throw new CampaignError("not_editable");
      if (camp.mode !== "send") throw new CampaignError("followups_draft_mode");

      const ids = [...new Set(steps.map((s) => s.templateId))];
      if (ids.length) {
        // templates RLS: only templates the actor can see count.
        const t = await c.query<{ id: string; owner_id: string }>(
          "select id, owner_id from templates where id = any($1::uuid[]) for share",
          [ids],
        );
        const owners = new Map(t.rows.map((r) => [r.id, r.owner_id]));
        for (const id of ids) {
          if (!owners.has(id)) throw new CampaignError("no_template");
          // R28: an admin editing a rep's campaign cannot attach the admin's (or a third rep's) template.
          if (owners.get(id) !== camp.owner_id) throw new CampaignError("template_not_owned");
        }
        const files = await c.query("select 1 from template_attachments where template_id = any($1::uuid[]) limit 1", [ids]);
        if (files.rowCount) throw new CampaignError("followup_attachments");
      }

      const before = new Map(
        (
          await c.query<{ step_no: number; delay_days: number }>(
            "select step_no, delay_days from campaign_steps where campaign_id = $1 and step_no > 0",
            [camp.id],
          )
        ).rows.map((r) => [r.step_no, r.delay_days]),
      );
      await c.query("delete from campaign_steps where campaign_id = $1 and step_no > 0", [camp.id]);
      if (steps.length) {
        await c.query(
          `insert into campaign_steps (campaign_id, step_no, template_id, delay_days)
           select $1, unnest($2::int[]), unnest($3::uuid[]), unnest($4::int[])`,
          [camp.id, steps.map((s) => s.stepNo), steps.map((s) => s.templateId), steps.map((s) => s.delayDays)],
        );
      }

      // Messages are engine-owned (no rep write policy); the campaign lock above authorised the actor.
      await leaveUserRole(c);
      const gone = await c.query<{ id: string }>(
        `update messages m set status = 'cancelled', error = 'step_removed'
           from campaign_contacts cc
          where cc.id = m.campaign_contact_id and cc.campaign_id = $1
            and m.status = 'queued' and m.step_no > $2
         returning m.id`,
        [camp.id, steps.length],
      );
      for (const r of gone.rows) await auditWith(c, "message.cancelled", "message", r.id, { error: "step_removed" }, userId);

      const changed = steps.filter((s) => before.has(s.stepNo) && before.get(s.stepNo) !== s.delayDays).map((s) => s.stepNo);
      if (changed.length) {
        await c.query(
          `update messages m
              set due_at = greatest(s0.sent_at + make_interval(hours => 24 * st.delay_days),
                                    prev.sent_at + interval '24 hours')
             from campaign_contacts cc, campaign_steps st, messages s0, messages prev
            where cc.id = m.campaign_contact_id and cc.campaign_id = $1
              and m.status = 'queued' and m.step_no = any($2::int[])
              and st.campaign_id = cc.campaign_id and st.step_no = m.step_no
              and s0.campaign_contact_id = m.campaign_contact_id and s0.step_no = 0 and s0.sent_at is not null
              and prev.campaign_contact_id = m.campaign_contact_id and prev.step_no = m.step_no - 1
              and prev.sent_at is not null`,
          [camp.id, changed],
        );
      }

      const result = { steps: steps.length, cancelled: gone.rowCount ?? 0 };
      await auditWith(c, "campaign.followups_set", "campaign", camp.id, result, userId);
      return result;
    });
  } catch (err) {
    // Defence in depth: the 0013 guard refuses the same, should the check above ever miss it.
    if ((err as { code?: string; message?: string }).code === "P0001" && (err as Error).message === "followup_attachments") {
      throw new CampaignError("followup_attachments");
    }
    throw err;
  }
}
