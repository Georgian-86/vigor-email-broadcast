import { describe, expect, it } from "vitest";
import { hdFromUser, isAllowedUser } from "@/lib/auth/domain";

describe("isAllowedUser", () => {
  it("accepts matching email and hd", () => {
    expect(isAllowedUser({ email: "a@vigor.com", hd: "vigor.com" }, "vigor.com")).toBe(true);
  });
  it("rejects a missing hd", () => {
    expect(isAllowedUser({ email: "a@vigor.com" }, "vigor.com")).toBe(false);
  });
  it("rejects a lookalike domain", () => {
    expect(
      isAllowedUser({ email: "a@vigor.com.evil.io", hd: "vigor.com.evil.io" }, "vigor.com"),
    ).toBe(false);
  });
  it("rejects hd matching but email on another domain", () => {
    expect(isAllowedUser({ email: "a@gmail.com", hd: "vigor.com" }, "vigor.com")).toBe(false);
  });
  it("rejects a missing email", () => {
    expect(isAllowedUser({ hd: "vigor.com" }, "vigor.com")).toBe(false);
  });
  it("is case-insensitive", () => {
    expect(isAllowedUser({ email: "A@VIGOR.COM", hd: "VIGOR.COM" }, "vigor.com")).toBe(true);
  });
  it("rejects when no allowed domain is configured", () => {
    expect(isAllowedUser({ email: "a@vigor.com", hd: "vigor.com" }, "")).toBe(false);
  });
});

describe("hdFromUser", () => {
  it("reads user_metadata.custom_claims.hd first", () => {
    expect(
      hdFromUser({
        user_metadata: { custom_claims: { hd: "a.com" } },
        identities: [{ identity_data: { custom_claims: { hd: "b.com" } } }],
      }),
    ).toBe("a.com");
  });
  it("falls back to identities[0].identity_data.custom_claims.hd", () => {
    expect(hdFromUser({ identities: [{ identity_data: { custom_claims: { hd: "b.com" } } }] })).toBe(
      "b.com",
    );
  });
  it("returns undefined when absent", () => {
    expect(hdFromUser({ user_metadata: {} })).toBeUndefined();
  });
});
