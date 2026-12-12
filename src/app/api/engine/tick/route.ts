import { createHash, timingSafeEqual } from "node:crypto";
import { withService } from "@/lib/db/server";
import { assertTickConfig, hasDueWork, runTick } from "@/lib/engine/tick";
import { senderFromEnv } from "@/lib/gmail/client";
import { loadAuths } from "@/lib/gmail/oauth-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const digest = (s: string) => createHash("sha256").update(s, "utf8").digest();

/** Constant-time bearer check: comparing fixed-length digests hides the secret's length too. */
function authorised(header: string | null, secret: string): boolean {
  const m = /^Bearer (.+)$/.exec(header ?? "");
  return m !== null && timingSafeEqual(digest(m[1]), digest(secret));
}

/**
 * Called every 5 s by pg_cron (migrations 0004, 0010). Returns `{ idle: true }` after one cheap query
 * when nothing is due, otherwise the PII-free TickResult.
 */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return json({ error: "not_configured" }, 500);
  if (!authorised(req.headers.get("authorization"), secret)) return json({ error: "unauthorized" }, 401);

  try {
    // Review R1: config and the dry-run-in-production refusal are checked on every tick, idle or not,
    // so a bad deploy or the kill switch shows up at once. Pure env checks: no DB or network cost.
    const config = assertTickConfig(process.env);
    if (!config.ok) {
      console.error("engine.config_error", { reason: config.reason });
      return json({ aborted: "config" }, 200);
    }
    // Only mailboxes registered by an admin, on our own domain, may be impersonated.
    const domain = process.env.ALLOWED_DOMAIN?.trim().toLowerCase();
    // Cheap early exit before any token, lock or Gmail work (review I1).
    if (!(await hasDueWork(domain ?? ""))) return json({ idle: true }, 200);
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
    });
    return json(result, 200);
  } catch (err) {
    // Name and code only: driver and config messages can embed row values.
    const e = err as { name?: unknown; code?: unknown };
    console.error("engine.tick_failed", { name: e?.name, code: e?.code });
    return json({ error: "tick_failed" }, 500);
  }
}
