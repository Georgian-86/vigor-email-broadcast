import { NextResponse } from "next/server";
import { withService } from "@/lib/db/server";

interface SignOutClient {
  auth: { signOut(): Promise<{ error: { message: string } | null }> };
}

async function deleteProfile(userId: string): Promise<void> {
  await withService((c) => c.query("delete from profiles where id = $1", [userId]));
}

/**
 * Handles a sign-in rejected by the domain check: ends the session, removes the
 * profile that handle_new_user created, and redirects to /login?error=domain.
 */
export async function rejectSignIn(opts: {
  supabase: SignOutClient;
  userId?: string;
  baseUrl: string;
  removeProfile?: (userId: string) => Promise<void>;
}): Promise<NextResponse> {
  const { error } = await opts.supabase.auth.signOut();
  if (error) console.error("signOut failed for rejected sign-in:", error.message);
  if (opts.userId) {
    try {
      await (opts.removeProfile ?? deleteProfile)(opts.userId);
    } catch (e) {
      console.error("failed to remove profile of rejected sign-in:", e);
    }
  }
  return NextResponse.redirect(new URL("/login?error=domain", opts.baseUrl));
}
