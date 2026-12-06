/**
 * Ruling R14: a domain suppression covers the address's own domain and every parent domain,
 * so `acme.com` also covers `x@eu.acme.com`. It never matches by suffix text alone:
 * `notacme.com` is not under `acme.com`. Shared by the import preview and the send-time re-check.
 *
 * `email` must already be normalised (lower-case, single `@`).
 */
export function suppressionCandidates(email: string): {
  email: string;
  domains: string[];
} {
  const domain = email.slice(email.lastIndexOf("@") + 1);
  const labels = domain.split(".");
  // Stop before the bare TLD: a suppression on "com" must not be matchable.
  const domains = labels.slice(0, -1).map((_, i) => labels.slice(i).join("."));
  return { email, domains };
}
