import { describe, expect, it } from "vitest";
import { checkMx } from "@/lib/import/mx";

describe("checkMx overall deadline", () => {
  it("returns on time with late domains treated as deliverable", async () => {
    const domains = Array.from({ length: 200 }, (_, i) => `d${i}.test`);
    // Every lookup hangs far past the deadline; per-lookup timeout alone would need ~60 s.
    const hang = () => new Promise<never>(() => undefined);
    const t0 = Date.now();
    const res = await checkMx(domains, hang, hang, 3000, 100);
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(res.size).toBe(200);
    expect([...res.values()].every((v) => v === true)).toBe(true);
  });

  it("keeps definitive answers that arrived before the deadline", async () => {
    const resolver = async (d: string) => {
      if (d === "dead.test")
        throw Object.assign(new Error("nx"), { code: "ENOTFOUND" });
      if (d === "slow.test") return new Promise<never>(() => undefined);
      return [{}];
    };
    const addr = async (d: string) => {
      throw Object.assign(new Error("nx"), { code: "ENOTFOUND", d });
    };
    const res = await checkMx(
      ["dead.test", "ok.test", "slow.test"],
      resolver,
      addr,
      3000,
      100,
    );
    expect(res.get("dead.test")).toBe(false);
    expect(res.get("ok.test")).toBe(true);
    expect(res.get("slow.test")).toBe(true);
  });
});
