import { describe, expect, it } from "vitest";
import { gmailNotice } from "@/lib/gmail/result-copy";

const VOCAB = [
  "connected", "disconnected", "denied", "not_allowed_domain", "email_mismatch", "no_mailbox",
  "scope_missing", "no_refresh_token", "state", "config", "not_connected", "forbidden",
];

describe("gmailNotice", () => {
  it("has plain copy for every value the routes can redirect with", () => {
    for (const v of VOCAB) {
      const n = gmailNotice(v);
      expect(n, v).not.toBeNull();
      expect(n!.title.length).toBeGreaterThan(5);
      expect(`${n!.title} ${n!.body ?? ""}`).not.toMatch(/[!]|—|_/);
    }
  });
  it("names the mailbox on connect", () => {
    expect(gmailNotice("connected", "maya@vigor.test")?.body).toBe("You can now send from maya@vigor.test.");
  });
  it("gives the specific fixes", () => {
    expect(gmailNotice("email_mismatch")?.body).toContain("same account you use here");
    expect(gmailNotice("no_mailbox")?.body).toContain("Ask an admin to add your mailbox first");
    expect(gmailNotice("scope_missing")?.body).toContain("Send email on your behalf");
    expect(gmailNotice("scope_missing")?.body).toContain("Manage drafts and send emails");
    expect(gmailNotice("scope_missing")?.body).toContain("View your email messages and settings");
    expect(gmailNotice("state")?.title).toContain("expired");
    expect(gmailNotice("config")?.title).toContain("is not set up yet");
  });
  it("ignores anything outside the vocabulary and never echoes it", () => {
    for (const v of ["<script>alert(1)</script>", "", "Connected", undefined, ["connected"], 5, "__proto__"])
      expect(gmailNotice(v)).toBeNull();
  });
});
