import { describe, expect, it } from "vitest";
import {
  MAX_COPY_ADDRESSES,
  copiesForSend,
  copyProblemText,
  parseCopyRecipients,
  splitAddressInput,
} from "@/lib/campaign/copy-recipients";
import { copyErrors, copyValue } from "@/components/campaigns/copy-fields";

describe("CC and BCC parsing", () => {
  it("splits on commas, semicolons, spaces and new lines", () => {
    expect(splitAddressInput(" a@x.com, b@x.com;c@x.com\nd@x.com  e@x.com ")).toEqual([
      "a@x.com",
      "b@x.com",
      "c@x.com",
      "d@x.com",
      "e@x.com",
    ]);
    expect(splitAddressInput("")).toEqual([]);
  });

  it("lower-cases, trims and de-duplicates in the order typed; empty is fine", () => {
    const r = parseCopyRecipients({ cc: "Sam@Vigor.com, sam@vigor.com , lee@vigor.com", bcc: "" });
    expect(r).toEqual({ ok: true, value: { cc: ["sam@vigor.com", "lee@vigor.com"], bcc: [] } });
    expect(parseCopyRecipients({ cc: "", bcc: "  " })).toEqual({ ok: true, value: { cc: [], bcc: [] } });
  });

  it("accepts arrays (the saved lists)", () => {
    expect(parseCopyRecipients({ cc: ["a@vigor.com"], bcc: ["crm@logs.example.com"] })).toEqual({
      ok: true,
      value: { cc: ["a@vigor.com"], bcc: ["crm@logs.example.com"] },
    });
  });

  it("refuses anything that is not one bare address", () => {
    for (const bad of ["sam", "sam@", "@vigor.com", "Sam <sam@vigor.com>", "a@b@c.com", "sam@vigor"]) {
      const r = parseCopyRecipients({ cc: bad, bcc: "" });
      expect(r.ok, bad).toBe(false);
    }
  });

  it(`allows at most ${MAX_COPY_ADDRESSES} per field`, () => {
    const list = (n: number) => Array.from({ length: n }, (_, i) => `p${i}@vigor.com`).join(",");
    expect(parseCopyRecipients({ cc: list(5), bcc: list(5) }).ok).toBe(false); // same 5 in both
    expect(parseCopyRecipients({ cc: list(5), bcc: "x@vigor.com" }).ok).toBe(true);
    const r = parseCopyRecipients({ cc: list(6), bcc: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems).toContainEqual({ field: "cc", kind: "too_many" });
  });

  it("refuses the sending mailbox and an address in both fields", () => {
    const r = parseCopyRecipients({ cc: "rep@vigor.com, a@vigor.com", bcc: "A@vigor.com" }, "Rep@Vigor.com");
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.problems).toContainEqual({ field: "cc", kind: "sender", value: "rep@vigor.com" });
    expect(r.problems).toContainEqual({ field: "bcc", kind: "in_both", value: "a@vigor.com" });
  });

  it("says each problem in plain words", () => {
    expect(copyProblemText({ field: "cc", kind: "invalid", value: "sam" })).toBe(
      'CC: "sam" is not an email address. Type addresses only, separated by commas.',
    );
    expect(copyProblemText({ field: "bcc", kind: "too_many" })).toBe("BCC: add at most 5 addresses.");
    expect(copyProblemText({ field: "bcc", kind: "in_both", value: "a@x.com" })).toBe(
      "a@x.com is in both CC and BCC. Keep it in one of them.",
    );
  });

  it("form helpers: per-field errors and the typed value", () => {
    expect(copyErrors({ cc: "a@vigor.com", bcc: "" })).toEqual({});
    expect(Object.keys(copyErrors({ cc: "nope", bcc: "x" }))).toEqual(["cc", "bcc"]);
    expect(copyValue({ cc: ["a@x.com", "b@x.com"], bcc: [] })).toEqual({ cc: "a@x.com, b@x.com", bcc: "" });
  });
});

describe("copiesForSend", () => {
  const saved = { cc: ["lead@acme.com", "sam@vigor.com"], bcc: ["crm@logs.example.com", "old@gone.example"] };

  it("never copies the contact on their own email, and that is not counted as dropped", () => {
    const r = copiesForSend(saved, "Lead@Acme.com", () => false);
    expect(r).toEqual({ cc: ["sam@vigor.com"], bcc: ["crm@logs.example.com", "old@gone.example"], dropped: 0 });
  });

  it("leaves out suppressed addresses and counts them", () => {
    const r = copiesForSend(saved, "someone@else.com", (a) => a.endsWith("gone.example"));
    expect(r).toEqual({ cc: ["lead@acme.com", "sam@vigor.com"], bcc: ["crm@logs.example.com"], dropped: 1 });
  });
});
