import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { devAuthEmail } from "@/lib/auth/dev";

/** POST only: clears the Supabase session cookies and sends the user to the login page. */
export async function POST(request: NextRequest) {
  const base = process.env.APP_BASE_URL ?? request.nextUrl.origin;
  // Refuse cross-site form posts so a third-party page cannot log a rep out.
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin && origin !== new URL(base).origin) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  if (!devAuthEmail()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  // 303 turns the POST into a GET of /login.
  return NextResponse.redirect(new URL("/login", base), 303);
}
