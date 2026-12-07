import { describe, expect, it } from "vitest";
import { reconnectReason } from "@/lib/gmail/my-gmail";

describe("reconnectReason", () => {
  it("explains the missing read permission", () => {
    expect(reconnectReason("read_scope_missing")).toMatch(/replies and bounces/);
    expect(reconnectReason("read_scope_missing")).toMatch(/all three permissions/);
  });
  it("explains the missing drafts permission", () => {
    expect(reconnectReason("insufficient_scope")).toMatch(/Manage drafts/);
  });
  it("explains a Gmail refusal", () => {
    expect(reconnectReason("gmail_403")).toMatch(/Gmail refused/);
  });
  it("falls back to the generic text for other codes", () => {
    expect(reconnectReason("invalid_grant")).toMatch(/Google stopped accepting/);
    expect(reconnectReason(null)).toMatch(/Google stopped accepting/);
  });
});
