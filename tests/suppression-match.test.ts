import { describe, expect, it } from "vitest";
import { suppressionCandidates } from "@/lib/suppression/match";

describe("suppressionCandidates", () => {
  it("lists the domain and every parent domain, never the bare TLD", () => {
    expect(suppressionCandidates("x@eu.west.acme.com")).toEqual({
      email: "x@eu.west.acme.com",
      domains: ["eu.west.acme.com", "west.acme.com", "acme.com"],
    });
  });
  it("does not list a lookalike suffix", () => {
    expect(suppressionCandidates("x@notacme.com").domains).not.toContain(
      "acme.com",
    );
  });
  it("handles a plain domain", () => {
    expect(suppressionCandidates("x@acme.com").domains).toEqual(["acme.com"]);
  });
});
