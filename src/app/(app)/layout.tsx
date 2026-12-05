import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/lib/auth/require";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  // Mailbox quota arrives with the sending engine (sent_today + dailyCap); until then, none.
  return (
    <AppShell user={user} quota={null}>
      {children}
    </AppShell>
  );
}
