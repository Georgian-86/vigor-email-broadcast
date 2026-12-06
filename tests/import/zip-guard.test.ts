import { afterEach, describe, expect, it, vi } from "vitest";
import JSZip from "jszip";
import ExcelJS from "exceljs";
import { parseSheet } from "@/lib/import/parse";

const MB = 1024 * 1024;

async function validXlsx(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("S");
  ws.addRow(["email"]);
  ws.addRow(["a@x.com"]);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

/** Rewrites every local and central-directory uncompressed-size field to `size` (a lying zip). */
function forgeUncompressedSizes(buf: Buffer, size: number): Buffer {
  const out = Buffer.from(buf);
  for (let i = 0; i + 4 <= out.length; i++) {
    const sig = out.readUInt32LE(i);
    if (sig === 0x04034b50) out.writeUInt32LE(size, i + 22); // local file header
    else if (sig === 0x02014b50) out.writeUInt32LE(size, i + 24); // central directory header
  }
  return out;
}

afterEach(() => vi.restoreAllMocks());

describe("xlsx zip-bomb guard (final review I3)", () => {
  it("still parses a normal workbook", async () => {
    expect((await parseSheet(await validXlsx(), "ok.xlsx")).rows).toEqual([{ email: "a@x.com" }]);
  });

  it("rejects an entry whose declared uncompressed size is missing", async () => {
    const real = JSZip.loadAsync.bind(JSZip);
    vi.spyOn(JSZip, "loadAsync").mockImplementation(async (...args: Parameters<typeof JSZip.loadAsync>) => {
      const zip = await real(...args);
      zip.forEach((_p, entry) => {
        delete (entry as unknown as { _data: { uncompressedSize?: number } })._data.uncompressedSize;
      });
      return zip;
    });
    await expect(parseSheet(await validXlsx(), "s.xlsx")).rejects.toMatchObject({ code: "too_large" });
  });

  it.each([-1, Number.NaN, "12"])("rejects a non-numeric or negative declared size (%s)", async (bad) => {
    const real = JSZip.loadAsync.bind(JSZip);
    vi.spyOn(JSZip, "loadAsync").mockImplementation(async (...args: Parameters<typeof JSZip.loadAsync>) => {
      const zip = await real(...args);
      zip.forEach((_p, entry) => {
        (entry as unknown as { _data: { uncompressedSize?: unknown } })._data.uncompressedSize = bad;
      });
      return zip;
    });
    await expect(parseSheet(await validXlsx(), "s.xlsx")).rejects.toMatchObject({ code: "too_large" });
  });

  it("rejects a zip whose entry lies about its size and inflates past the 50 MB budget", async () => {
    const zip = new JSZip();
    zip.file("xl/a.xml", Buffer.alloc(60 * MB));
    const honest = Buffer.from(await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
    const lying = forgeUncompressedSizes(honest, 1000); // declares 1 KB
    expect(lying.length).toBeLessThan(3 * MB);
    await expect(parseSheet(lying, "s.xlsx")).rejects.toMatchObject({
      code: "too_large",
      message: expect.stringMatching(/50 MB/),
    });
  });

});
