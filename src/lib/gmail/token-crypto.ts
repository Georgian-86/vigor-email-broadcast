import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { GmailConfigError } from "./client";

type Env = Record<string, string | undefined>;

const VERSION = "v1";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_ERROR = "GMAIL_TOKEN_ENC_KEY must be base64 of 32 bytes";

/** Decryption failed (bad key, AAD, tampering or format). Fixed message: never echoes input. */
export class TokenDecryptError extends Error {
  constructor() {
    super("token decryption failed");
    this.name = "TokenDecryptError";
  }
}

function loadKey(env: Env): Buffer {
  const b64 = env.GMAIL_TOKEN_ENC_KEY;
  // Fixed message: never echo the key material.
  if (!b64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) throw new GmailConfigError(KEY_ERROR);
  const key = Buffer.from(b64, "base64");
  if (key.length !== 32) throw new GmailConfigError(KEY_ERROR);
  return key;
}

/** The one AAD for a mailbox's stored token; encrypt (connect) and decrypt (send, disconnect) share it. */
export function tokenAad(mailboxId: string, email: string): string {
  return `${mailboxId}:${email.trim().toLowerCase()}`;
}

/**
 * AES-256-GCM. Envelope: `v1.<iv>.<ciphertext>.<tag>` (base64url). `aad` binds the ciphertext to
 * its row (mailbox_id + ":" + email), so it cannot be moved to another mailbox.
 */
export function encryptToken(plain: string, aad: string, env: Env = process.env): string {
  const key = loadKey(env);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv, ct, tag].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decryptToken(envelope: string, aad: string, env: Env = process.env): string {
  const key = loadKey(env);
  const parts = typeof envelope === "string" ? envelope.split(".") : [];
  if (parts.length !== 4 || parts[0] !== VERSION) throw new TokenDecryptError();
  try {
    const iv = Buffer.from(parts[1], "base64url");
    const ct = Buffer.from(parts[2], "base64url");
    const tag = Buffer.from(parts[3], "base64url");
    if (iv.length !== IV_BYTES || tag.length !== TAG_BYTES) throw new TokenDecryptError();
    const decipher = createDecipheriv("aes-256-gcm", key, iv, { authTagLength: TAG_BYTES });
    decipher.setAAD(Buffer.from(aad, "utf8"));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
  } catch {
    throw new TokenDecryptError();
  }
}
