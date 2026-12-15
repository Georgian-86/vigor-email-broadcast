import { describe, it, expect } from "vitest";
import { isVerifiedMessageId, isWellFormedMessageId } from "@/lib/gmail/message-id";

const ROW = "0b7c3a52-1f9e-4d1a-9c55-6f3a2e8d4b10";

describe("isWellFormedMessageId", () => {
  it.each([
    "<CADx9f+Abc=dEf_123@mail.gmail.com>",
    "<abc.def@example.com>",
    `<${"a".repeat(980)}@example.com>`,
  ])("%s is well formed", (v) => {
    expect(isWellFormedMessageId(v)).toBe(true);
  });

  it.each([
    "",
    "abc@example.com",
    "<abc@example.com",
    "abc@example.com>",
    "<abc>",
    "<@example.com>",
    "<abc@>",
    "<a@b@example.com>",
    "<a b@example.com>",
    "<ab@example.com>\r\nBcc: x@example.com",
    "<ab\n@example.com>",
    "<ab\t@example.com>",
    " <ab@example.com>",
    "<a<b@example.com>",
    `<${"a".repeat(990)}@example.com>`,
  ])("%j is not", (v) => {
    expect(isWellFormedMessageId(v)).toBe(false);
  });

  it("null and undefined are not", () => {
    expect(isWellFormedMessageId(null)).toBe(false);
    expect(isWellFormedMessageId(undefined)).toBe(false);
  });
});

describe("isVerifiedMessageId", () => {
  it("a Gmail-assigned id is verified", () => {
    expect(isVerifiedMessageId("<CAD-abc123@mail.gmail.com>", ROW)).toBe(true);
  });

  it("any id that is not ours and well formed is verified (no hard-coded Gmail domain)", () => {
    expect(isVerifiedMessageId("<123.456@smtp.example.com>", ROW)).toBe(true);
  });

  it("our own generated id (<row id@domain>) is unverified, whatever the domain or case", () => {
    expect(isVerifiedMessageId(`<${ROW}@vigorlaunchpad.com>`, ROW)).toBe(false);
    expect(isVerifiedMessageId(`<${ROW.toUpperCase()}@other.example.com>`, ROW)).toBe(false);
    expect(isVerifiedMessageId(`<${ROW}@vigorlaunchpad.com>`, ROW.toUpperCase())).toBe(false);
  });

  it("another row's generated id is not this row's (only the row's own id counts as ours)", () => {
    expect(isVerifiedMessageId("<11111111-2222-3333-4444-555555555555@vigorlaunchpad.com>", ROW)).toBe(true);
  });

  it("missing or malformed ids are unverified", () => {
    expect(isVerifiedMessageId(null, ROW)).toBe(false);
    expect(isVerifiedMessageId("", ROW)).toBe(false);
    expect(isVerifiedMessageId("CAD-abc@mail.gmail.com", ROW)).toBe(false);
    expect(isVerifiedMessageId("<CAD abc@mail.gmail.com>", ROW)).toBe(false);
    expect(isVerifiedMessageId("<CAD-abc@mail.gmail.com>\r\nX: y", ROW)).toBe(false);
  });
});
