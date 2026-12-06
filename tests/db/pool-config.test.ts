import { describe, expect, it } from "vitest";
import { buildPoolConfig } from "@/lib/db/pool-config";

const REMOTE = "postgresql://postgres.ref:pw@aws-0-ap-south-1.pooler.supabase.com:6543/postgres";
const CA = "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----";

describe("buildPoolConfig", () => {
  it("requires DATABASE_URL", () => {
    expect(() => buildPoolConfig({})).toThrow(/DATABASE_URL is not set/);
  });

  it.each(["localhost", "127.0.0.1", "[::1]"])("uses no TLS for local host %s", (host) => {
    const cfg = buildPoolConfig({ DATABASE_URL: `postgresql://postgres:postgres@${host}:5432/vigor`, VERCEL_ENV: "production" });
    expect(cfg.ssl).toBeUndefined();
    expect(cfg.connectionString).toBe(`postgresql://postgres:postgres@${host}:5432/vigor`);
  });

  it("verifies the server certificate when DATABASE_CA_CERT is set", () => {
    const cfg = buildPoolConfig({ DATABASE_URL: REMOTE, DATABASE_CA_CERT: CA, VERCEL_ENV: "production" });
    expect(cfg.ssl).toEqual({ ca: CA, rejectUnauthorized: true });
  });

  it("accepts a CA pasted with literal \\n escapes", () => {
    const cfg = buildPoolConfig({ DATABASE_URL: REMOTE, DATABASE_CA_CERT: CA.replace(/\n/g, "\\n") });
    expect(cfg.ssl).toEqual({ ca: CA, rejectUnauthorized: true });
  });

  it("fails closed in production without a CA", () => {
    expect(() => buildPoolConfig({ DATABASE_URL: REMOTE, VERCEL_ENV: "production" })).toThrow(/DATABASE_CA_CERT/);
    expect(() => buildPoolConfig({ DATABASE_URL: REMOTE, VERCEL_ENV: "production", DATABASE_CA_CERT: "  " })).toThrow(
      /DATABASE_CA_CERT/,
    );
  });

  it.each([undefined, "preview", "development"])("encrypts without verification for remote hosts in %s", (env) => {
    const cfg = buildPoolConfig({ DATABASE_URL: REMOTE, VERCEL_ENV: env });
    expect(cfg.ssl).toEqual({ rejectUnauthorized: false });
  });

  it("strips sslmode-style URL params so they cannot override the TLS policy", () => {
    const cfg = buildPoolConfig({
      DATABASE_URL: `${REMOTE}?sslmode=disable&application_name=vigor&sslrootcert=/x`,
      DATABASE_CA_CERT: CA,
    });
    expect(cfg.connectionString).toBe(`${REMOTE}?application_name=vigor`);
    expect(cfg.ssl).toEqual({ ca: CA, rejectUnauthorized: true });
  });
});
