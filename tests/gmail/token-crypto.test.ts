import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { GmailConfigError } from "@/lib/gmail/client";
import { TokenDecryptError, decryptToken, encryptToken } from "@/lib/gmail/token-crypto";

const key = () => randomBytes(32).toString("base64");
const env = { GMAIL_TOKEN_ENC_KEY: key() };
const AAD = "mb-1:rep@vigor.test";
const PLAIN = "1//refresh-token-SECRET-value";

describe("token-crypto", () => {
  it("round-trips with same aad", () => {
    const e = encryptToken(PLAIN, AAD, env);
    expect(e).toMatch(/^v1\.[\w-]+\.[\w-]+\.[\w-]+$/);
    expect(decryptToken(e, AAD, env)).toBe(PLAIN);
  });

  it("fresh iv per call (two encryptions differ)", () => {
    expect(encryptToken(PLAIN, AAD, env)).not.toBe(encryptToken(PLAIN, AAD, env));
  });

  it("envelope uses a 12-byte iv and 16-byte tag", () => {
    const [, iv, , tag] = encryptToken(PLAIN, AAD, env).split(".");
    expect(Buffer.from(iv, "base64url")).toHaveLength(12);
    expect(Buffer.from(tag, "base64url")).toHaveLength(16);
  });

  it("wrong aad → TokenDecryptError", () => {
    const e = encryptToken(PLAIN, AAD, env);
    expect(() => decryptToken(e, "mb-2:rep@vigor.test", env)).toThrow(TokenDecryptError);
  });

  it("tampered ct/tag → TokenDecryptError", () => {
    const [v, iv, ct, tag] = encryptToken(PLAIN, AAD, env).split(".");
    const flip = (s: string) => {
      const b = Buffer.from(s, "base64url");
      b[0] ^= 1;
      return b.toString("base64url");
    };
    expect(() => decryptToken([v, iv, flip(ct), tag].join("."), AAD, env)).toThrow(TokenDecryptError);
    expect(() => decryptToken([v, iv, ct, flip(tag)].join("."), AAD, env)).toThrow(TokenDecryptError);
    expect(() => decryptToken([v, flip(iv), ct, tag].join("."), AAD, env)).toThrow(TokenDecryptError);
  });

  it("wrong key → TokenDecryptError", () => {
    const e = encryptToken(PLAIN, AAD, env);
    expect(() => decryptToken(e, AAD, { GMAIL_TOKEN_ENC_KEY: key() })).toThrow(TokenDecryptError);
  });

  it("unknown version prefix → TokenDecryptError", () => {
    const e = encryptToken(PLAIN, AAD, env);
    expect(() => decryptToken(e.replace(/^v1/, "v2"), AAD, env)).toThrow(TokenDecryptError);
  });

  it("malformed envelopes → TokenDecryptError", () => {
    for (const bad of ["", "v1", "v1.a.b", "v1.a.b.c.d", "garbage"]) {
      expect(() => decryptToken(bad, AAD, env)).toThrow(TokenDecryptError);
    }
  });

  it("key of 31 or 33 bytes, missing or non-base64 → GmailConfigError", () => {
    for (const n of [31, 33]) {
      const bad = { GMAIL_TOKEN_ENC_KEY: randomBytes(n).toString("base64") };
      expect(() => encryptToken(PLAIN, AAD, bad)).toThrow(GmailConfigError);
      expect(() => decryptToken("v1.a.b.c", AAD, bad)).toThrow(GmailConfigError);
    }
    expect(() => encryptToken(PLAIN, AAD, {})).toThrow("GMAIL_TOKEN_ENC_KEY must be base64 of 32 bytes");
    expect(() => encryptToken(PLAIN, AAD, { GMAIL_TOKEN_ENC_KEY: "not base64 !!" })).toThrow(GmailConfigError);
  });

  it("error messages never contain plaintext, envelope or key", () => {
    const e = encryptToken(PLAIN, AAD, env);
    const msgs: string[] = [];
    for (const fn of [
      () => decryptToken(e, "other", env),
      () => decryptToken(e.replace(/^v1/, "v9"), AAD, env),
      () => decryptToken(e, AAD, { GMAIL_TOKEN_ENC_KEY: key() }),
      () => decryptToken("v1.AAAA.BBBB." + PLAIN, AAD, env),
      () => encryptToken(PLAIN, AAD, { GMAIL_TOKEN_ENC_KEY: Buffer.from("short-SECRET").toString("base64") }),
    ]) {
      try {
        fn();
      } catch (err) {
        msgs.push((err as Error).message, String(err));
      }
    }
    expect(msgs.length).toBeGreaterThan(0);
    for (const m of msgs) {
      expect(m).not.toContain(PLAIN);
      expect(m).not.toContain(e);
      expect(m).not.toContain(env.GMAIL_TOKEN_ENC_KEY);
      expect(m).not.toContain("SECRET");
    }
  });
});
