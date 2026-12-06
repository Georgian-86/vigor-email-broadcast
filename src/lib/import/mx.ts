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
  /** Overall budget. Domains still unresolved when it passes count as deliverable. */
  deadlineMs = 10_000,
): Promise<Map<string, boolean>> {
  const unique = [
    ...new Set(domains.map((d) => d.trim().toLowerCase()).filter(Boolean)),
  ];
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
  let expired = false;
  const worker = async () => {
    while (!expired && next < unique.length) {
      const d = unique[next++];
      const ok = await check(d);
      if (!expired) result.set(d, ok);
    }
  };
  const pool = Promise.all(
    Array.from({ length: Math.min(10, unique.length) }, worker),
  );
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, deadlineMs);
  });
  await Promise.race([pool, deadline]);
  clearTimeout(timer);
  expired = true;
  // Unknown is not invalid: anything not answered in time is treated as able to receive mail.
  for (const d of unique) if (!result.has(d)) result.set(d, true);
  return result;
}
