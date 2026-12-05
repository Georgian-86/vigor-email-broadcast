"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

export function LoginButton({ allowedDomain, appBaseUrl }: { allowedDomain: string; appBaseUrl: string }) {
  const [loading, setLoading] = useState(false);

  async function signIn() {
    setLoading(true);
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${appBaseUrl}/auth/callback`,
        queryParams: { hd: allowedDomain, prompt: "select_account" },
      },
    });
    // On success the browser navigates away; only a failure returns here.
    if (error) setLoading(false);
  }

  return (
    <Button variant="primary" className="w-full" icon={<LogIn {...ICON} />} loading={loading} onClick={signIn}>
      Sign in with Google
    </Button>
  );
}
