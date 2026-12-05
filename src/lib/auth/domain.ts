export interface DomainClaims {
  email?: string;
  hd?: string;
}

/** Allowed only if the Google `hd` claim equals the domain AND the email ends with `@domain` (case-insensitive). */
export function isAllowedUser(claims: DomainClaims, allowedDomain: string): boolean {
  const domain = allowedDomain.trim().toLowerCase();
  if (!domain) return false;
  const hd = claims.hd?.trim().toLowerCase();
  const email = claims.email?.trim().toLowerCase();
  if (!hd || !email) return false;
  return hd === domain && email.endsWith(`@${domain}`);
}

interface UserWithClaims {
  user_metadata?: { custom_claims?: { hd?: unknown } } | null;
  identities?: { identity_data?: { custom_claims?: { hd?: unknown } } | null }[] | null;
}

/** Locates the Google `hd` claim on a Supabase user. */
export function hdFromUser(user: UserWithClaims): string | undefined {
  const hd =
    user.user_metadata?.custom_claims?.hd ?? user.identities?.[0]?.identity_data?.custom_claims?.hd;
  return typeof hd === "string" ? hd : undefined;
}
