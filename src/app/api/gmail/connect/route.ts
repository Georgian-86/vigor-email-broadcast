import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import { GmailConfigError } from "@/lib/gmail/client";
import { COOKIE_MAX_AGE_S, COOKIE_NAME, encodeCookie, sameOriginPost, type ConnectResult } from "@/lib/gmail/connect";
import { buildAuthUrl, pkcePair, randomState } from "@/lib/gmail/oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const back = (base: string, result: ConnectResult) =>
  NextResponse.redirect(new URL(`/?gmail=${result}`, base), 303);

/**
 * POST only (CSRF: SameSite=Lax session cookie + Origin must be our own). Starts Google consent for
 * the signed-in user's own, admin-registered mailbox. The redirect URI comes from APP_BASE_URL.
 */
export async function POST(request: NextRequest) {
  const base = process.env.APP_BASE_URL;
  if (!base) return new NextResponse("Not configured", { status: 500 });
  if (!sameOriginPost(request.headers.get("origin"))) return new NextResponse("Forbidden", { status: 403 });

  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL("/login", base), 303);

  const owned = await withService(async (c) =>
    (await c.query("select 1 from mailboxes where email = $1 and owner_id = $2 and auth_mode = 'oauth'", [user.email.trim().toLowerCase(), user.id])).rowCount,
  );
  if (!owned) return back(base, "no_mailbox");

  const state = randomState();
  const { verifier, challenge } = pkcePair();
  let url: string;
  try {
    url = buildAuthUrl({ state, codeChallenge: challenge, loginHint: user.email });
  } catch (err) {
    if (err instanceof GmailConfigError) return back(base, "config");
    throw err;
  }
  const res = NextResponse.redirect(url, 303);
  res.cookies.set(COOKIE_NAME, encodeCookie({ state, code_verifier: verifier, uid: user.id, iat: Date.now() }), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_S,
  });
  return res;
}
