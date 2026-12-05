import { LoginButton } from "./login-button";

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
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">Vigor Outreach</h1>
      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
      <LoginButton
        allowedDomain={process.env.ALLOWED_DOMAIN ?? ""}
        appBaseUrl={process.env.APP_BASE_URL ?? "http://localhost:3000"}
      />
    </main>
  );
}
