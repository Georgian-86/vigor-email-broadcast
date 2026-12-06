import { NextResponse, type NextRequest } from "next/server";
import { currentUser, ForbiddenError } from "@/lib/auth/require";
import { sameOriginPost, type ConnectResult } from "@/lib/gmail/connect";
import { disconnectMailbox } from "@/lib/gmail/oauth-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** POST form field `mailboxId`. Owner or admin; revoke is best-effort, the stored token is always deleted. */
export async function POST(request: NextRequest) {
  const base = process.env.APP_BASE_URL;
  if (!base) return new NextResponse("Not configured", { status: 500 });
  if (!sameOriginPost(request.headers.get("origin"))) return new NextResponse("Forbidden", { status: 403 });
  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL("/login", base), 303);

  const form = await request.formData().catch(() => null);
  const id = form?.get("mailboxId");
  let result: ConnectResult = "forbidden";
  if (typeof id === "string" && UUID.test(id)) {
    try {
      result = (await disconnectMailbox(user, id)) ? "disconnected" : "no_mailbox";
    } catch (err) {
      if (!(err instanceof ForbiddenError)) {
        console.error("gmail.disconnect_failed", { name: err instanceof Error ? err.name : "error" });
        result = "config";
      }
    }
  }
  return NextResponse.redirect(new URL(`/?gmail=${result}`, base), 303);
}
