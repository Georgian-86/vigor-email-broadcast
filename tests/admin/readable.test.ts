import { describe, expect, it } from "vitest";
import { readable } from "@/lib/admin/mailboxes";
import { GmailConfigError } from "@/lib/gmail/client";

describe("readable(GmailConfigError)", () => {
  it("names the DWD key for a service-account config error", () => {
    const msg = readable(new GmailConfigError("GOOGLE_SA_KEY_B64 is not set"));
    expect(msg).toContain("GOOGLE_SA_KEY_B64");
    expect(msg).not.toContain("GMAIL_TOKEN_ENC_KEY");
  });
  it("names the token key for an encryption-key error, not the service-account key", () => {
    const msg = readable(new GmailConfigError("GMAIL_TOKEN_ENC_KEY must be base64 of 32 bytes"));
    expect(msg).toContain("GMAIL_TOKEN_ENC_KEY");
    expect(msg).not.toContain("GOOGLE_SA_KEY_B64");
  });
  it("names the OAuth client settings for an OAuth client error", () => {
    const msg = readable(new GmailConfigError("GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET are not set"));
    expect(msg).toContain("GOOGLE_OAUTH_CLIENT_ID");
    expect(msg).toContain("GOOGLE_OAUTH_CLIENT_SECRET");
    expect(msg).not.toContain("GOOGLE_SA_KEY_B64");
  });
  it("falls back to a generic hint for other config errors", () => {
    const msg = readable(new GmailConfigError("some_other_config_problem"));
    expect(msg).toMatch(/not configured correctly/);
    expect(msg).not.toContain("GOOGLE_SA_KEY_B64");
  });
});
