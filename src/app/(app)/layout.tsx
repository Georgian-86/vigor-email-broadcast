import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/lib/auth/require";
import { repQuota } from "@/lib/quota";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const quota = await repQuota(user.id);
  return (
    <AppShell user={user} quota={quota}>
      {children}
    </AppShell>
  );
}
