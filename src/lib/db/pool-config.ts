import type { PoolConfig } from "pg";

type Env = Record<string, string | undefined>;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
// pg lets connection-string params override `ssl`; strip them so this module is the only TLS policy.
const SSL_PARAMS = ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey", "sslpassword", "uselibpqcompat"];

/**
 * Pool config for DATABASE_URL (final review I1).
 * - localhost / 127.0.0.1 / ::1: no TLS.
 * - other hosts: TLS. With DATABASE_CA_CERT the server certificate is verified.
 *   Without it, production (VERCEL_ENV=production) refuses to start; elsewhere the connection
 *   is encrypted but the certificate is not verified.
 */
export function buildPoolConfig(env: Env = process.env): PoolConfig {
  const raw = env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("DATABASE_URL is not a valid URL");
  }
  if (LOCAL_HOSTS.has(url.hostname)) return { connectionString: raw };

  for (const p of SSL_PARAMS) url.searchParams.delete(p);
  const connectionString = url.toString();
  const ca = env.DATABASE_CA_CERT?.replace(/\\n/g, "\n").trim();
  if (ca) return { connectionString, ssl: { ca, rejectUnauthorized: true } };
  if (env.VERCEL_ENV === "production") {
    throw new Error(
      "DATABASE_CA_CERT is not set: production requires a verified TLS connection to the database " +
        "(Supabase Dashboard -> Database -> SSL -> download certificate)",
    );
  }
  return { connectionString, ssl: { rejectUnauthorized: false } };
}
