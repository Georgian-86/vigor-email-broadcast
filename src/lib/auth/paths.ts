const PUBLIC_PREFIXES = ["/auth", "/u", "/api/engine", "/_next"];
const PUBLIC_EXACT = ["/login", "/favicon.ico"];

/** Paths reachable without a session. */
export function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
