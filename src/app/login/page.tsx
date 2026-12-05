import Image from "next/image";
import { Callout } from "@/components/ui/callout";
import { LoginButton } from "./login-button";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  domain: "Use your Vigor Google account",
  auth: "Sign-in failed. Please try again.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const message = error ? ERRORS[error] : undefined;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg px-4 py-12">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex rounded-md light:bg-brand-tile light:px-2 light:py-1">
            <Image src="/brand/vigor-logo-dark.png" alt="Vigor Launchpad" width={92} height={50} priority />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-xl text-text">Sign in to Vigor Outreach</h1>
            <p className="text-sm text-muted">Continue with your Vigor Google Workspace account.</p>
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface-1 p-6 shadow-overlay">
          {message && (
            <Callout tone="danger" title={message}>
              {error === "domain" ? "Personal and client accounts can't sign in." : undefined}
            </Callout>
          )}
          <LoginButton
            allowedDomain={process.env.ALLOWED_DOMAIN ?? ""}
            appBaseUrl={process.env.APP_BASE_URL ?? "http://localhost:3000"}
          />
          <p className="text-xs font-normal text-faint">
            Access is limited to the Vigor team. Ask an admin if you can&rsquo;t get in.
          </p>
        </div>
      </div>
    </main>
  );
}
