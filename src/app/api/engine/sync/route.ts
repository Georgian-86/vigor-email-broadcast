import { withService } from "@/lib/db/server";
import { cronAuthorised, cronJson as json } from "@/lib/engine/cron-auth";
import { MailboxNotConnected } from "@/lib/gmail/client";
import { readerFor } from "@/lib/gmail/reader";
import { loadAuths } from "@/lib/gmail/oauth-store";
import { runSync } from "@/lib/sync/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Reply & bounce sync, every 10 minutes from pg_cron (migration 0010). Production only (Phase 2
 * plan S11): previews share data but must never read real mailboxes. Independent of
 * SENDING_ENABLED: the kill switch stops outbound mail, while inbound processing only stops
 * outreach. Returns a PII-free SyncResult.
 */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return json({ error: "not_configured" }, 500);
  if (!cronAuthorised(req.headers.get("authorization"), secret)) return json({ error: "unauthorized" }, 401);
  if (process.env.VERCEL_ENV !== "production") return json({ skipped: "not_production" }, 200);

  try {
    const domain = process.env.ALLOWED_DOMAIN?.trim().toLowerCase();
    const { allowed, auths } = await withService(async (c) => {
      const auths = await loadAuths(c);
      const allowed = new Set([...auths.keys()].filter((e) => domain && e.endsWith(`@${domain}`)));
      return { allowed, auths };
    });
    const result = await runSync({
      readerFor: (email) => {
        const auth = auths.get(email);
        if (!auth) throw new MailboxNotConnected();
        return readerFor(email, allowed, auth, process.env);
      },
      now: () => new Date(),
    });
    return json(result, 200);
  } catch (err) {
    const e = err as { name?: unknown; code?: unknown };
    console.error("engine.sync_failed", { name: e?.name, code: e?.code });
    return json({ error: "sync_failed" }, 500);
  }
}
