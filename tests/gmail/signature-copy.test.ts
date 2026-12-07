import { describe, expect, it } from "vitest";
import { signatureResultCopy } from "@/lib/gmail/signature-copy";
import type { SignatureResult } from "@/lib/gmail/signature";

const ALL: SignatureResult[] = [
  "imported", "empty", "too_large", "not_found", "not_connected", "scope_missing", "auth", "config",
  "gmail_not_found", "gmail_forbidden", "gmail_error",
];

describe("signatureResultCopy", () => {
  it.each(ALL)("%s has plain copy", (r) => {
    const c = signatureResultCopy(r);
    expect(c.title.length).toBeGreaterThan(3);
    expect(c.title).not.toMatch(/_/);
  });
  it("imported is a success; failures are not", () => {
    expect(signatureResultCopy("imported").tone).toBe("success");
    expect(signatureResultCopy("too_large").tone).toBe("danger");
    expect(signatureResultCopy("too_large").body).toContain("10 KB");
    expect(signatureResultCopy("scope_missing").body).toMatch(/Reconnect/);
  });
});
