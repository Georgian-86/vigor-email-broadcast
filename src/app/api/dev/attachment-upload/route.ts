import { ATTACHMENT_LIMITS } from "@/lib/attachments/limits";
import { localStoreAccept, localStoreDir } from "@/lib/attachments/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Development and e2e only: the stand-in for Supabase Storage's signed upload URL when
 * ATTACHMENT_STORE_DIR is set (local store). 404 everywhere else, and always in production.
 * Accepts one PUT per one-time token issued by createAttachmentUpload.
 */
export async function PUT(req: Request): Promise<Response> {
  let dir: string | null;
  try {
    dir = localStoreDir();
  } catch {
    dir = null;
  }
  if (!dir || process.env.VERCEL_ENV === "production") return new Response(null, { status: 404 });
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const body = Buffer.from(await req.arrayBuffer());
  if (body.length > ATTACHMENT_LIMITS.maxFileBytes) return new Response(null, { status: 413 });
  const ok = await localStoreAccept(dir, token, body);
  return new Response(null, { status: ok ? 200 : 403 });
}
