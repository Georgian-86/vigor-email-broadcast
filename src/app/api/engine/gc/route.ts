import { collectAttachmentGarbage } from "@/lib/attachments/gc";
import { storeFromEnv } from "@/lib/attachments/store";
import { cronAuthorised } from "@/lib/engine/cron-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

/**
 * Daily attachment GC (Task 14), called by pg_cron (migration 0012, job `attachments-gc`) with the
 * same bearer secret as the tick. Returns counts only.
 */
export async function POST(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) return json({ error: "not_configured" }, 500);
  if (!cronAuthorised(req.headers.get("authorization"), secret)) return json({ error: "unauthorized" }, 401);
  try {
    const result = await collectAttachmentGarbage(storeFromEnv());
    console.info("attachments.gc", result);
    return json(result, 200);
  } catch (err) {
    const e = err as { name?: unknown; code?: unknown };
    console.error("attachments.gc_failed", { name: e?.name, code: e?.code });
    return json({ error: "gc_failed" }, 500);
  }
}
