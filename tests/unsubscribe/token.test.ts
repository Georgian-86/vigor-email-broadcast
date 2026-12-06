import { describe, expect, it } from "vitest";
import { makeUnsubToken, unsubscribeSecret, verifyUnsubToken } from "@/lib/unsubscribe/token";

const SECRET = "s".repeat(32);
const b64 = (s: string) => Buffer.from(s).toString("base64url");

describe("unsubscribe token", () => {
  it("round-trips the email", () => {
    expect(verifyUnsubToken(makeUnsubToken("jo@acme.test", SECRET), SECRET)).toBe("jo@acme.test");
  });

  it("lowercases the email in make and verify", () => {
    const token = makeUnsubToken("Jo.Smith@Acme.TEST", SECRET);
    expect(token).toBe(makeUnsubToken("jo.smith@acme.test", SECRET));
    expect(verifyUnsubToken(token, SECRET)).toBe("jo.smith@acme.test");
  });

  it("has the v1.<payload>.<mac> shape and is URL-safe", () => {
    const token = makeUnsubToken("jo@acme.test", SECRET);
    const parts = token.split(".");
    expect(parts).toHaveLength(3);
    expect(parts[0]).toBe("v1");
    expect(token).toMatch(/^[A-Za-z0-9_.-]+$/);
  });

  it("rejects a tampered payload or mac", () => {
    const [v, payload, mac] = makeUnsubToken("jo@acme.test", SECRET).split(".");
    expect(verifyUnsubToken(`${v}.${b64("evil@acme.test")}.${mac}`, SECRET)).toBeNull();
    const flipped = (mac[0] === "A" ? "B" : "A") + mac.slice(1);
    expect(verifyUnsubToken(`${v}.${payload}.${flipped}`, SECRET)).toBeNull();
  });

  it("rejects a token made with another secret", () => {
    expect(verifyUnsubToken(makeUnsubToken("jo@acme.test", "o".repeat(32)), SECRET)).toBeNull();
  });

  it.each([
    ["empty", ""],
    ["one part", "v1"],
    ["two parts", "v1.abc"],
    ["four parts", "v1.a.b.c"],
    ["bad base64", "v1.!!!.???"],
    ["wrong version", `v2.${b64("jo@acme.test")}.${b64("x")}`],
    ["empty mac", `v1.${b64("jo@acme.test")}.`],
    ["short mac", `v1.${b64("jo@acme.test")}.${b64("x")}`],
  ])("returns null for malformed input: %s", (_name, token) => {
    expect(verifyUnsubToken(token, SECRET)).toBeNull();
  });

  it("returns null (does not throw) for a non-string", () => {
    expect(verifyUnsubToken(undefined as unknown as string, SECRET)).toBeNull();
  });
});

describe("unsubscribeSecret", () => {
  it("returns the secret when it is at least 32 characters", () => {
    expect(unsubscribeSecret({ UNSUBSCRIBE_SECRET: SECRET })).toBe(SECRET);
  });
  it("throws a config error when missing or short", () => {
    expect(() => unsubscribeSecret({})).toThrow(/UNSUBSCRIBE_SECRET/);
    expect(() => unsubscribeSecret({ UNSUBSCRIBE_SECRET: "short" })).toThrow(/at least 32/);
  });
});
