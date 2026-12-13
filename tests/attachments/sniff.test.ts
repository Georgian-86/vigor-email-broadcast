import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { DOCX_MIME } from "@/lib/attachments/limits";
import { createSniffer, sniffBuffer } from "@/lib/attachments/sniff";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46]);
const PDF = Buffer.from("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n%%EOF\n");
const EXE = Buffer.concat([Buffer.from("MZ"), Buffer.alloc(200, 0x90)]);

async function zip(
  files: Record<string, string | Buffer>,
  compression: "STORE" | "DEFLATE" = "DEFLATE",
  comment?: string,
): Promise<Buffer> {
  const z = new JSZip();
  for (const [name, body] of Object.entries(files)) z.file(name, body);
  return z.generateAsync({ type: "nodebuffer", compression, ...(comment ? { comment } : {}) });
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

  describe("DOCX reads the central directory (review M3)", () => {
    it("refuses an outer zip that only stores a docx (plus an .exe) inside it", async () => {
      const inner = await zip(DOCX_FILES, "STORE");
      expect(sniffBuffer(await zip({ "inner.docx": inner, "evil.exe": EXE }, "STORE"))).toBeNull();
      // Even when the outer zip has its own [Content_Types].xml and a word/ folder.
      const outer = await zip({ "[Content_Types].xml": "<Types/>", "word/readme.txt": "x", "inner.docx": inner }, "STORE");
      expect(sniffBuffer(outer)).toBeNull();
    });

    it("requires word/document.xml, not just any word/ entry", async () => {
      expect(sniffBuffer(await zip({ "[Content_Types].xml": "<Types/>", "word/styles.xml": "<w/>" }))).toBeNull();
    });

    it("accepts a zip comment, and refuses trailing or truncated bytes", async () => {
      const docx = await zip(DOCX_FILES, "DEFLATE", "made by Word");
      expect(sniffBuffer(docx)).toBe(DOCX_MIME);
      expect(sniffBuffer(Buffer.concat([await zip(DOCX_FILES), Buffer.from("trailing junk")]))).toBeNull();
      const whole = await zip(DOCX_FILES);
      expect(sniffBuffer(whole.subarray(0, whole.length - 5))).toBeNull();
    });

    it("refuses a local entry the central directory does not list", async () => {
      const docx = await zip(DOCX_FILES, "STORE");
      // Rename word/document.xml in the local header only: the central directory no longer matches.
      const i = docx.indexOf("word/document.xml");
      const patched = Buffer.from(docx);
      patched.write("word/documenX.xml", i, "latin1");
      expect(docx.indexOf("word/document.xml", i + 1)).toBeGreaterThan(i); // the central copy is unchanged
      expect(sniffBuffer(patched)).toBeNull();
    });

    it("still finds the central directory when it arrives in tiny chunks", async () => {
      const docx = await zip({ ...DOCX_FILES, "word/media/image1.png": Buffer.alloc(200_000, 3) });
      for (const size of [1, 7, 4096]) expect(sniffChunked(docx, size)).toBe(DOCX_MIME);
    });
  });
});
