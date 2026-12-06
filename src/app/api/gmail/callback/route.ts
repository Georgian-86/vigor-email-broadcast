import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/auth/require";
import { COOKIE_NAME, completeConnect, type ConnectResult } from "@/lib/gmail/connect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Google redirects here. The result is a fixed word in `/?gmail=`; no token, code or email in any URL or log. */
export async function GET(request: NextRequest) {
  const base = process.env.APP_BASE_URL ?? request.nextUrl.origin;
  const done = (to: string) => {
    const res = NextResponse.redirect(new URL(to, base), 303);
    // Single-use on every outcome.
    res.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
    return res;
  };

  const user = await currentUser();
  if (!user) return done("/login");

  const q = request.nextUrl.searchParams;
  let result: ConnectResult;
  try {
    result = await completeConnect(user, {
      code: q.get("code"),
      state: q.get("state"),
      error: q.get("error"),
      cookie: request.cookies.get(COOKIE_NAME)?.value,
    });
  } catch (err) {
    console.error("gmail.connect_failed", { name: err instanceof Error ? err.name : "error" });
    result = "config";
  }
  return done(`/?gmail=${result}`);
}
