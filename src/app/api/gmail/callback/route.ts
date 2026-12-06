import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/auth/require";
import { COOKIE_NAME, completeConnect, type ConnectResult } from "@/lib/gmail/connect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clear = (res: NextResponse) => {
  // Single-use on every outcome.
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
};

/** Google redirects here. The result is a fixed word in `/?gmail=`; no token, code or email in any URL or log. */
export async function GET(request: NextRequest) {
  const base = process.env.APP_BASE_URL;
  // Fail closed: the redirect target is never derived from the request.
  if (!base) return clear(new NextResponse("Not configured", { status: 500 }));
  const done = (to: string) => clear(NextResponse.redirect(new URL(to, base), 303));

  let result: ConnectResult;
  try {
    const user = await currentUser();
    if (!user) return done("/login");
    const q = request.nextUrl.searchParams;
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
