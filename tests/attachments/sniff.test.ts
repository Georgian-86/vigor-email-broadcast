import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { DOCX_MIME } from "@/lib/attachments/limits";
import { createSniffer, sniffBuffer } from "@/lib/attachments/sniff";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46]);
const PDF = Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF\n");
const EXE = Buffer.concat([Buffer.from("MZ"), Buffer.alloc(200, 0x90)]);

async function zip(files: Record<string, string>, compression: "STORE" | "DEFLATE" = "DEFLATE"): Promise<Buffer> {
  const z = new JSZip();
  for (const [name, body] of Object.entries(files)) z.file(name, body);
  return z.generateAsync({ type: "nodebuffer", compression });
}

const DOCX_FILES = {
  "[Content_Types].xml": '<?xml version="1.0"?><Types/>',
  "_rels/.rels": "<Relationships/>",
  "word/document.xml": "<w:document/>".repeat(200),
};

/** Feeds the buffer in small chunks so signatures and names straddle chunk edges. */
function sniffChunked(buf: Buffer, size: number) {
  const s = createSniffer();
  for (let i = 0; i < buf.length; i += size) s.update(buf.subarray(i, i + size));
  return s.result();
}

describe("magic-byte sniff", () => {
  it("recognises pdf, png and jpeg by their first bytes", () => {
    expect(sniffBuffer(PDF)).toBe("application/pdf");
    expect(sniffBuffer(PNG)).toBe("image/png");
    expect(sniffBuffer(JPEG)).toBe("image/jpeg");
  });

  it("recognises a docx (zip with [Content_Types].xml and word/)", async () => {
    expect(sniffBuffer(await zip(DOCX_FILES))).toBe(DOCX_MIME);
    expect(sniffBuffer(await zip(DOCX_FILES, "STORE"))).toBe(DOCX_MIME);
  });

  it("works when the stream arrives in tiny chunks", async () => {
    const docx = await zip(DOCX_FILES);
    for (const size of [1, 3, 7, 64]) {
      expect(sniffChunked(docx, size)).toBe(DOCX_MIME);
      expect(sniffChunked(PDF, size)).toBe("application/pdf");
      expect(sniffChunked(PNG, size)).toBe("image/png");
    }
  });

  it("rejects a macro-enabled document (vbaProject.bin), whatever it is called", async () => {
    const docm = await zip({ ...DOCX_FILES, "word/vbaProject.bin": "VBA" });
    expect(sniffBuffer(docm)).toBeNull();
    expect(sniffChunked(docm, 5)).toBeNull();
    expect(sniffBuffer(await zip({ ...DOCX_FILES, "customUI/VBAPROJECT.BIN": "x" }))).toBeNull();
  });

  it("rejects an executable renamed .pdf and other unknown bytes", () => {
    expect(sniffBuffer(EXE)).toBeNull();
    expect(sniffBuffer(Buffer.from("hello"))).toBeNull();
    expect(sniffBuffer(Buffer.alloc(0))).toBeNull();
    expect(sniffBuffer(Buffer.from(" %PDF-1.4"))).toBeNull();
  });

  it("rejects a zip without word/ or without [Content_Types].xml", async () => {
    expect(sniffBuffer(await zip({ "[Content_Types].xml": "<Types/>", "xl/workbook.xml": "<w/>" }))).toBeNull();
    expect(sniffBuffer(await zip({ "word/document.xml": "<w/>" }))).toBeNull();
    expect(sniffBuffer(await zip({ "readme.txt": "hi" }))).toBeNull();
  });
});
