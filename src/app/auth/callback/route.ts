import { NextResponse, type NextRequest } from "next/server";
import { hdFromUser, isAllowedUser } from "@/lib/auth/domain";
import { rejectSignIn } from "@/lib/auth/reject";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const base = process.env.APP_BASE_URL ?? request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/login?error=auth", base));

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/login?error=auth", base));

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const allowed =
    !!user &&
    isAllowedUser({ email: user.email, hd: hdFromUser(user) }, process.env.ALLOWED_DOMAIN ?? "");
  if (!allowed) {
    return rejectSignIn({ supabase, userId: user?.id, baseUrl: base });
  }
  return NextResponse.redirect(new URL("/", base));
}
