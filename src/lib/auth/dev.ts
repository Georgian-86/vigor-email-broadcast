type Env = Record<string, string | undefined>;

/** The dev/test auth bypass must never be reachable in production. */
export function assertNoDevAuthInProduction(env: Env = process.env): void {
  if (env.NODE_ENV === "production" && env.AUTH_DEV_USER_EMAIL) {
    throw new Error("AUTH_DEV_USER_EMAIL must not be set in production");
  }
}

/** Normalised bypass email, or null when the bypass is inactive (unset, or production). */
export function devAuthEmail(env: Env = process.env): string | null {
  if (env.NODE_ENV === "production") return null;
  const email = env.AUTH_DEV_USER_EMAIL?.trim().toLowerCase();
  return email || null;
}
