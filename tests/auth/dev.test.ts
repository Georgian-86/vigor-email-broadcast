import { describe, expect, it } from "vitest";
import { assertNoDevAuthInProduction, devAuthEmail } from "@/lib/auth/dev";
import { isPublicPath } from "@/lib/auth/paths";

describe("assertNoDevAuthInProduction", () => {
  it("throws when AUTH_DEV_USER_EMAIL is set in production", () => {
    expect(() =>
      assertNoDevAuthInProduction({ NODE_ENV: "production", AUTH_DEV_USER_EMAIL: "dev@vigor.com" }),
    ).toThrow(/AUTH_DEV_USER_EMAIL/);
  });
  it("does not throw in production when unset or empty", () => {
    expect(() => assertNoDevAuthInProduction({ NODE_ENV: "production" })).not.toThrow();
    expect(() =>
      assertNoDevAuthInProduction({ NODE_ENV: "production", AUTH_DEV_USER_EMAIL: "" }),
    ).not.toThrow();
  });
  it("does not throw outside production", () => {
    expect(() =>
      assertNoDevAuthInProduction({ NODE_ENV: "development", AUTH_DEV_USER_EMAIL: "dev@vigor.com" }),
    ).not.toThrow();
  });
});

describe("devAuthEmail", () => {
  it("returns the email outside production", () => {
    expect(devAuthEmail({ NODE_ENV: "test", AUTH_DEV_USER_EMAIL: "Dev@Vigor.com " })).toBe("dev@vigor.com");
  });
  it("is null when unset", () => {
    expect(devAuthEmail({ NODE_ENV: "test" })).toBeNull();
  });
  it("is null in production", () => {
    expect(devAuthEmail({ NODE_ENV: "production", AUTH_DEV_USER_EMAIL: "dev@vigor.com" })).toBeNull();
  });
});

describe("isPublicPath", () => {
  it.each(["/login", "/auth/callback", "/u/abc.def", "/api/engine/tick", "/_next/static/x.js", "/favicon.ico"])(
    "%s is public",
    (p) => expect(isPublicPath(p)).toBe(true),
  );
  it.each(["/", "/campaigns", "/api/other", "/login-evil", "/authx", "/user"])("%s is protected", (p) =>
    expect(isPublicPath(p)).toBe(false),
  );
});
