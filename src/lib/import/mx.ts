import { promises as dns } from "node:dns";

export type Resolver = (domain: string) => Promise<unknown[]>;

const defaultAddrResolver: Resolver = async (d) => {
  try {
    return await dns.resolve4(d);
  } catch (e) {
    if (isNoRecords(e)) return dns.resolve6(d);
    throw e;
  }
};

function isNoRecords(e: unknown): boolean {
  const code = (e as { code?: string })?.code;
  return code === "ENOTFOUND" || code === "ENODATA";
}

class Timeout extends Error {}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: ReturnType<typeof setTimeout>;
  const timer = new Promise<never>((_, rej) => {
    t = setTimeout(() => rej(new Timeout("dns timeout")), ms);
  });
  return Promise.race([p, timer]).finally(() => clearTimeout(t));
}

/**
 * Domain -> "can receive mail". A domain with no MX but an A/AAAA record is
 * still deliverable (RFC 5321 implicit MX). Only definitive "no such
 * domain / no records" answers yield false. Timeouts and other transient DNS
 * errors yield true: unknown is not invalid, and we must not drop real
 * prospects because DNS was slow.
 */
export async function checkMx(
  domains: string[],
  resolver: Resolver = (d) => dns.resolveMx(d),
  addrResolver: Resolver = defaultAddrResolver,
  timeoutMs = 3000,
): Promise<Map<string, boolean>> {
  const unique = [...new Set(domains.map((d) => d.trim().toLowerCase()).filter(Boolean))];
  const result = new Map<string, boolean>();

  async function check(domain: string): Promise<boolean> {
    try {
      const mx = await withTimeout(resolver(domain), timeoutMs);
      if (mx.length > 0) return true;
    } catch (e) {
      if (!isNoRecords(e)) return true; // timeout / transient: unknown
    }
    try {
      const addrs = await withTimeout(addrResolver(domain), timeoutMs);
      return addrs.length > 0;
    } catch (e) {
      return !isNoRecords(e);
    }
  }

  let next = 0;
  const worker = async () => {
    while (next < unique.length) {
      const d = unique[next++];
      result.set(d, await check(d));
    }
  };
  await Promise.all(Array.from({ length: Math.min(10, unique.length) }, worker));
  return result;
}
