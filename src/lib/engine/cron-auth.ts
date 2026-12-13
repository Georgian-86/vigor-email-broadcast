import { createHash, timingSafeEqual } from "node:crypto";

const digest = (s: string) => createHash("sha256").update(s, "utf8").digest();

/** Constant-time bearer check: comparing fixed-length digests hides the secret's length too. */
export function cronAuthorised(header: string | null, secret: string): boolean {
  const m = /^Bearer (.+)$/.exec(header ?? "");
  return m !== null && timingSafeEqual(digest(m[1]), digest(secret));
}
