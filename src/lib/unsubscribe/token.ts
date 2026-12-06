import { createHmac, timingSafeEqual } from "node:crypto";

type Env = Record<string, string | undefined>;

const VERSION = "v1";
const MIN_SECRET_LENGTH = 32;

export class UnsubscribeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsubscribeConfigError";
  }
}

/** Reads UNSUBSCRIBE_SECRET lazily so importing this module never needs the env. */
export function unsubscribeSecret(env: Env = process.env): string {
  const secret = env.UNSUBSCRIBE_SECRET;
  if (!secret) throw new UnsubscribeConfigError("UNSUBSCRIBE_SECRET is not set");
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new UnsubscribeConfigError(`UNSUBSCRIBE_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  }
  return secret;
}

function mac(secret: string, payload: string): Buffer {
  return createHmac("sha256", secret).update(`${VERSION}.${payload}`).digest();
}

/** `v1.<base64url(lowercased email)>.<base64url(HMAC-SHA256)>`. Tokens never expire. */
export function makeUnsubToken(email: string, secret: string): string {
  const payload = Buffer.from(email.trim().toLowerCase()).toString("base64url");
  return `${VERSION}.${payload}.${mac(secret, payload).toString("base64url")}`;
}

/** Returns the (lowercased) email for a valid token, else null. Never throws on bad input. */
export function verifyUnsubToken(token: string, secret: string): string | null {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== VERSION) return null;
  const [, payload, given] = parts;
  if (!payload || !given) return null;
  const expected = mac(secret, payload);
  const actual = Buffer.from(given, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  const email = Buffer.from(payload, "base64url").toString("utf8");
  return email && email === email.toLowerCase() ? email : null;
}
