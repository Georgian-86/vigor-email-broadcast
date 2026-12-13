import { DOCX_MIME, type AttachmentMime } from "./limits";

/**
 * Streaming magic-byte check (Task 14). The declared type and the extension are never trusted:
 *  - PDF: starts with "%PDF-"; PNG: the 8-byte PNG signature; JPEG: FF D8 FF.
 *  - DOCX: a zip whose entries include "[Content_Types].xml" and something under "word/", and NO
 *    "vbaProject.bin" anywhere (macro-enabled .docm renamed .docx is refused).
 * Zip entry names are read from local file headers and central directory headers; both are stored
 * uncompressed, so a deflated archive is still checked. Memory use is a small carry-over buffer.
 */
export interface Sniffer {
  update(chunk: Uint8Array): void;
  /** The detected type, or null when the bytes are not an allowed type. */
  result(): AttachmentMime | null;
}

const PDF = Buffer.from("%PDF-");
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff]);
const ZIP_LOCAL = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const ZIP_CENTRAL = Buffer.from([0x50, 0x4b, 0x01, 0x02]);
const HEAD = 8;
/** Largest header + name we need to see whole: 46-byte central header + a name up to 1 KB. */
const CARRY = 46 + 1024;

export function createSniffer(): Sniffer {
  let head = Buffer.alloc(0);
  let carry = Buffer.alloc(0);
  let isZip: boolean | undefined;
  let contentTypes = false;
  let word = false;
  let vba = false;

  const note = (name: string) => {
    if (name === "[Content_Types].xml") contentTypes = true;
    if (name.startsWith("word/")) word = true;
    if (/(^|\/)vbaproject\.bin$/i.test(name)) vba = true;
  };

  const scan = (buf: Buffer) => {
    for (const [sig, lenAt, nameAt] of [
      [ZIP_LOCAL, 26, 30],
      [ZIP_CENTRAL, 28, 46],
    ] as const) {
      let i = buf.indexOf(sig);
      while (i !== -1) {
        if (i + nameAt <= buf.length) {
          const len = buf.readUInt16LE(i + lenAt);
          if (i + nameAt + len <= buf.length) note(buf.toString("latin1", i + nameAt, i + nameAt + len));
        }
        i = buf.indexOf(sig, i + 1);
      }
    }
  };

  return {
    update(chunk) {
      const c = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
      if (head.length < HEAD) head = Buffer.concat([head, c.subarray(0, HEAD - head.length)]);
      if (isZip === undefined && head.length >= ZIP_LOCAL.length) isZip = head.subarray(0, 4).equals(ZIP_LOCAL);
      if (isZip !== false) {
        const buf = carry.length ? Buffer.concat([carry, c]) : c;
        scan(buf);
        carry = Buffer.from(buf.subarray(Math.max(0, buf.length - CARRY)));
      }
    },
    result() {
      const starts = (sig: Buffer) => head.length >= sig.length && head.subarray(0, sig.length).equals(sig);
      if (starts(PDF)) return "application/pdf";
      if (starts(PNG)) return "image/png";
      if (starts(JPEG)) return "image/jpeg";
      if (starts(ZIP_LOCAL) && contentTypes && word && !vba) return DOCX_MIME;
      return null;
    },
  };
}

export function sniffBuffer(buf: Uint8Array): AttachmentMime | null {
  const s = createSniffer();
  s.update(buf);
  return s.result();
}
