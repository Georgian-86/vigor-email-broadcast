import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSheet, suggestMapping, ImportError } from "@/lib/import/parse";
import { normalizeEmail } from "@/lib/import/normalize";
import { classifyRow, ROLE_LOCAL_PARTS } from "@/lib/import/classify";
import { checkMx } from "@/lib/import/mx";

const fx = (n: string) => readFileSync(join(__dirname, "../fixtures", n));
const HEADERS = ["Email", "First Name", "Last Name", "Company"];
const ROWS = [
  { Email: "john@acme.com", "First Name": "John", "Last Name": "Smith", Company: "Acme" },
  { Email: "jane@globex.com", "First Name": "Jane", "Last Name": "Doe", Company: "Globex" },
  { Email: "info@initech.com", "First Name": "Bob", "Last Name": "Lumbergh", Company: "Initech" },
];

describe("parseSheet", () => {
  for (const f of ["basic.csv", "semicolon.csv", "bom.csv", "leading-blank.xlsx", "merged-header.xlsx"]) {
    it(`parses ${f} to the same 3 rows`, async () => {
      const r = await parseSheet(fx(f), f);
      expect(r.headers).toEqual(HEADERS);
      expect(r.rows).toEqual(ROWS);
    });
  }
  it("strips BOM from first header", async () => {
    expect((await parseSheet(fx("bom.csv"), "bom.csv")).headers[0]).toBe("Email");
  });
  it("rejects >5000 rows", async () => {
    const csv = "email\n" + Array.from({ length: 5001 }, (_, i) => `a${i}@x.com`).join("\n");
    await expect(parseSheet(Buffer.from(csv), "big.csv")).rejects.toMatchObject({ code: "too_many_rows" });
  });
  it("accepts exactly 5000 rows", async () => {
    const csv = "email\n" + Array.from({ length: 5000 }, (_, i) => `a${i}@x.com`).join("\n");
    expect((await parseSheet(Buffer.from(csv), "ok.csv")).rows).toHaveLength(5000);
  });
  it("rejects files over 3 MB", async () => {
    await expect(parseSheet(Buffer.alloc(3 * 1024 * 1024 + 1), "a.csv")).rejects.toMatchObject({ code: "too_large" });
  });
  it("rejects .pdf and .xls as unsupported_type", async () => {
    await expect(parseSheet(Buffer.from("x"), "a.pdf")).rejects.toBeInstanceOf(ImportError);
    await expect(parseSheet(Buffer.from("x"), "a.pdf")).rejects.toMatchObject({ code: "unsupported_type" });
    await expect(parseSheet(Buffer.from("x"), "a.xls")).rejects.toThrow(/Save the file as \.xlsx or \.csv/);
  });
  it("rejects empty file with no_header", async () => {
    await expect(parseSheet(Buffer.from("\n\n"), "a.csv")).rejects.toMatchObject({ code: "no_header" });
  });
});

describe("suggestMapping", () => {
  it("maps common header variants", () => {
    expect(suggestMapping(["E-mail", "first name", "Surname", "Organisation"])).toEqual({
      email: "E-mail", first_name: "first name", last_name: "Surname", company: "Organisation",
    });
    expect(suggestMapping(["Email Address", "Company Name"])).toEqual({ email: "Email Address", company: "Company Name" });
    expect(suggestMapping(["foo"])).toEqual({});
  });
});

describe("normalizeEmail", () => {
  it("normalises", () => {
    expect(normalizeEmail(" Mailto:John@ACME.com ")).toBe("john@acme.com");
    expect(normalizeEmail("John Smith <John@Acme.com>")).toBe("john@acme.com");
    expect(normalizeEmail("<john@acme.com>")).toBe("john@acme.com");
    expect(normalizeEmail("​john@acme.com ")).toBe("john@acme.com");
  });
  it("rejects invalid", () => {
    for (const bad of ["john@", "", "john@@acme.com", "a@b@acme.com", "jo hn@acme.com", "john@acme", "@acme.com", "john@acme .com"]) {
      expect(normalizeEmail(bad)).toBeNull();
    }
  });
});

describe("classifyRow", () => {
  it("classifies", () => {
    expect(classifyRow("john@acme.com")).toBe("ok");
    expect(classifyRow("info@acme.com")).toBe("role");
    expect(classifyRow("x@mailinator.com")).toBe("disposable");
    expect(classifyRow("nope")).toBe("invalid");
    expect(ROLE_LOCAL_PARTS).toContain("postmaster");
  });
});

describe("checkMx", () => {
  const nodata = async () => { throw Object.assign(new Error("nodata"), { code: "ENODATA" }); };
  it("flags domains with no MX and no address", async () => {
    const mx = async (d: string) => { if (d === "nomx.test") throw Object.assign(new Error("x"), { code: "ENOTFOUND" }); return [{}]; };
    const m = await checkMx(["acme.com", "nomx.test"], mx, nodata);
    expect(m.get("acme.com")).toBe(true);
    expect(m.get("nomx.test")).toBe(false);
  });
  it("falls back to A/AAAA when MX is empty", async () => {
    const m = await checkMx(["a.test"], async () => [], async () => ["1.2.3.4"]);
    expect(m.get("a.test")).toBe(true);
  });
  it("treats timeouts as unknown (true)", async () => {
    const m = await checkMx(["slow.test"], () => new Promise(() => {}), nodata, 20);
    expect(m.get("slow.test")).toBe(true);
  });
  it("treats transient DNS errors (ETIMEOUT/ESERVFAIL) as true", async () => {
    const m = await checkMx(["t.test"], async () => { throw Object.assign(new Error("t"), { code: "ETIMEOUT" }); }, nodata);
    expect(m.get("t.test")).toBe(true);
  });
  it("dedupes domains and caches per call", async () => {
    let n = 0;
    const m = await checkMx(["A.com", "a.com"], async () => { n++; return [{}]; }, nodata);
    expect(n).toBe(1);
    expect(m.size).toBe(1);
  });
});

describe("xlsx resource guards", () => {
  const book = async (fill: (ws: import("exceljs").Worksheet) => void) => {
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    fill(wb.addWorksheet("S"));
    return Buffer.from(await wb.xlsx.writeBuffer());
  };
  it("ignores a far-away stray cell and parses quickly", async () => {
    const buf = await book((ws) => {
      ws.addRow(["email"]);
      ws.addRow(["a@x.com"]);
      ws.addRow(["b@x.com"]);
      ws.getCell("Z60000").value = "stray";
    });
    const t = Date.now();
    const r = await parseSheet(buf, "s.xlsx");
    expect(Date.now() - t).toBeLessThan(1000);
    expect(r.headers).toEqual(["email"]);
    expect(r.rows).toEqual([{ email: "a@x.com" }, { email: "b@x.com" }]);
  });
  it("rejects 5001 non-empty data rows", async () => {
    const buf = await book((ws) => {
      ws.addRow(["email"]);
      for (let i = 0; i < 5001; i++) ws.addRow([`a${i}@x.com`]);
    });
    await expect(parseSheet(buf, "s.xlsx")).rejects.toMatchObject({ code: "too_many_rows" });
  });
  it("rejects a zip bomb by declared uncompressed size", async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    zip.file("xl/big.xml", Buffer.alloc(60 * 1024 * 1024));
    const buf = Buffer.from(await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
    expect(buf.length).toBeLessThan(3 * 1024 * 1024);
    await expect(parseSheet(buf, "s.xlsx")).rejects.toMatchObject({ code: "too_large" });
  });
});
