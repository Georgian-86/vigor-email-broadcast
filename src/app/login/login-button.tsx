"use client";

import { createBrowserClient } from "@supabase/ssr";

export function LoginButton({ allowedDomain, appBaseUrl }: { allowedDomain: string; appBaseUrl: string }) {
  async function signIn() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${appBaseUrl}/auth/callback`,
        queryParams: { hd: allowedDomain, prompt: "select_account" },
      },
    });
  }
  return (
    <button
      type="button"
      onClick={signIn}
      className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
    >
      Sign in with Google
    </button>
  );
}
