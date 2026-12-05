import * as React from "react";
import type { AuthUser } from "@/lib/auth/require";
import { getTheme } from "@/lib/theme-server";
import type { Quota } from "./quota-card";
import { Sidebar } from "./sidebar";

export interface AppShellProps {
  user: AuthUser;
  quota: Quota;
  children: React.ReactNode;
}

/** Sidebar + main column (max 1200px, left-aligned in the remaining space). */
export async function AppShell({ user, quota, children }: AppShellProps) {
  const theme = await getTheme();
  return (
    <div className="min-h-dvh bg-bg">
      <a
        href="#main"
        className="focus-ring sr-only z-50 rounded-md bg-surface-3 px-3 py-2 text-sm text-text focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Sidebar user={user} quota={quota} theme={theme} />
      <main id="main" className="md:pl-14 lg:pl-58">
        <div className="flex max-w-300 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">{children}</div>
      </main>
    </div>
  );
}
