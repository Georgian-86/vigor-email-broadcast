import { withService } from "@/lib/db/server";
import { cronAuthorised as authorised, cronJson as json } from "@/lib/engine/cron-auth";
import { runTick } from "@/lib/engine/tick";
import { supabaseStore } from "@/lib/attachments/store";
import { senderFromEnv } from "@/lib/gmail/client";
import { loadAuths } from "@/lib/gmail/oauth-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Called every minute by pg_cron (migration 0004_cron.sql). Returns the PII-free TickResult. */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return json({ error: "not_configured" }, 500);
  if (!authorised(req.headers.get("authorization"), secret)) return json({ error: "unauthorized" }, 401);

  try {
    // Only mailboxes registered by an admin, on our own domain, may be impersonated.
    const domain = process.env.ALLOWED_DOMAIN?.trim().toLowerCase();
    const { allowed, auths } = await withService(async (c) => {
      const auths = await loadAuths(c);
      const allowed = new Set([...auths.keys()].filter((e) => domain && e.endsWith(`@${domain}`)));
      return { allowed, auths };
    });
    const result = await runTick({
      senderFor: (email) => senderFromEnv(email, allowed, process.env, auths.get(email)),
      authFor: (email) => auths.get(email),
      now: () => new Date(),
      rng: Math.random,
      attachments: supabaseStore(),
    });
    return json(result, 200);
  } catch (err) {
    // Name and code only: driver and config messages can embed row values.
    const e = err as { name?: unknown; code?: unknown };
    console.error("engine.tick_failed", { name: e?.name, code: e?.code });
    return json({ error: "tick_failed" }, 500);
  }
}
