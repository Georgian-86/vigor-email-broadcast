import { DOCX_MIME, type AttachmentMime } from "./limits";

/**
 * Streaming magic-byte check (Task 14). The declared type and the extension are never trusted:
 *  - PDF: starts with "%PDF-"; PNG: the 8-byte PNG signature; JPEG: FF D8 FF.
 *  - DOCX (review M3): a zip read through its central directory, found from the End Of Central
 *    Directory record at the very end of the file (comment allowed, nothing after it, no zip64). The
 *    directory must list "[Content_Types].xml" and "word/document.xml" and no "vbaProject.bin"
 *    anywhere (a macro-enabled .docm renamed .docx is refused). Every local file header seen in the
 *    stream must be one the directory lists, at the same offset and with the same name, and every
 *    listed entry must have its local header: a zip that merely STORES a docx (or anything else)
 *    inside it is refused.
 * Memory use: a small carry-over buffer plus the last 1 MiB of the file (the central directory must
 * fit in it; a larger directory is refused).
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
const ZIP_CENTRAL = 0x02014b50;
const ZIP_EOCD = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const HEAD = 8;
const MAX_NAME = 1024;
/** Largest local header + name we need to see whole: 30 bytes + a name up to 1 KB. */
const CARRY = 30 + MAX_NAME;
const TAIL = 1024 * 1024;

type Entry = { name: string; offset: number };

/** The central directory, or null when the tail is not a single well-formed classic zip ending. */
function centralDirectory(tail: Buffer, total: number): Entry[] | null {
  const tailStart = total - tail.length;
  // The EOCD is 22 bytes plus a comment of up to 65535 bytes, and must end exactly at the end.
  for (let i = tail.length - 22; i >= Math.max(0, tail.length - 22 - 0xffff); i--) {
    if (tail[i] !== 0x50 || !tail.subarray(i, i + 4).equals(ZIP_EOCD)) continue;
    if (i + 22 + tail.readUInt16LE(i + 20) !== tail.length) continue;
    const disk = tail.readUInt16LE(i + 4);
    const cdDisk = tail.readUInt16LE(i + 6);
    const count = tail.readUInt16LE(i + 10);
    const size = tail.readUInt32LE(i + 12);
    const offset = tail.readUInt32LE(i + 16);
    if (disk !== 0 || cdDisk !== 0 || count === 0xffff || size === 0xffffffff || offset === 0xffffffff) return null;
    if (offset + size !== tailStart + i) return null; // the directory sits right before the EOCD
    let p = offset - tailStart;
    if (p < 0) return null; // directory larger than the tail we kept
    const entries: Entry[] = [];
    for (let n = 0; n < count; n++) {
      if (p + 46 > i || tail.readUInt32LE(p) !== ZIP_CENTRAL) return null;
      const nameLen = tail.readUInt16LE(p + 28);
      const extra = tail.readUInt16LE(p + 30);
      const comment = tail.readUInt16LE(p + 32);
      const local = tail.readUInt32LE(p + 42);
      if (nameLen === 0 || nameLen > MAX_NAME || p + 46 + nameLen + extra + comment > i) return null;
      entries.push({ name: tail.toString("latin1", p + 46, p + 46 + nameLen), offset: local });
      p += 46 + nameLen + extra + comment;
    }
    return p === i ? entries : null;
  }
  return null;
}

/**
 * A PK\x03\x04 that looks like a real local header (not four random bytes inside compressed
 * data): plausible "version needed", compression stored or deflate, a name of sane length.
 */
function plausibleLocal(buf: Buffer, i: number): boolean {
  const version = buf.readUInt16LE(i + 4) & 0xff;
  const method = buf.readUInt16LE(i + 8);
  const nameLen = buf.readUInt16LE(i + 26);
  return version <= 63 && (method === 0 || method === 8) && nameLen > 0 && nameLen <= MAX_NAME;
}

export function createSniffer(): Sniffer {
  let head = Buffer.alloc(0);
  let carry = Buffer.alloc(0);
  let tail: Buffer[] = [];
  let tailLen = 0;
  let total = 0;
  let isZip: boolean | undefined;
  /** Local headers seen in the stream: absolute offset -> name. */
  const locals = new Map<number, string>();

  const scan = (buf: Buffer, bufStart: number) => {
    let i = buf.indexOf(ZIP_LOCAL);
    while (i !== -1) {
      if (i + 30 <= buf.length && plausibleLocal(buf, i)) {
        const len = buf.readUInt16LE(i + 26);
        if (i + 30 + len <= buf.length) locals.set(bufStart + i, buf.toString("latin1", i + 30, i + 30 + len));
      }
      i = buf.indexOf(ZIP_LOCAL, i + 1);
    }
  };

  const docx = (): boolean => {
    const t = Buffer.concat(tail, tailLen);
    const entries = centralDirectory(t.subarray(Math.max(0, t.length - TAIL)), total);
    if (!entries) return false;
    const listed = new Map(entries.map((e) => [e.offset, e.name]));
    if (listed.size !== entries.length) return false;
    for (const [offset, name] of locals) if (listed.get(offset) !== name) return false;
    for (const e of entries) if (locals.get(e.offset) !== e.name) return false;
    const names = new Set(entries.map((e) => e.name));
    if (entries.some((e) => /(^|\/)vbaproject\.bin$/i.test(e.name))) return false;
    return names.has("[Content_Types].xml") && names.has("word/document.xml");
  };

  return {
    update(chunk) {
      const c = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength);
      if (head.length < HEAD) head = Buffer.concat([head, c.subarray(0, HEAD - head.length)]);
      if (isZip === undefined && head.length >= ZIP_LOCAL.length) isZip = head.subarray(0, 4).equals(ZIP_LOCAL);
      total += c.length;
      if (isZip === false) return;
      const buf = carry.length ? Buffer.concat([carry, c]) : c;
      scan(buf, total - buf.length);
      carry = Buffer.from(buf.subarray(Math.max(0, buf.length - CARRY)));
      // Keep (at least) the last TAIL bytes, copied so the caller may reuse its chunk buffers.
      tail.push(Buffer.from(c));
      tailLen += c.length;
      while (tail.length > 1 && tailLen - tail[0].length >= TAIL) tailLen -= tail.shift()!.length;
      if (tail.length > 64) {
        const merged = Buffer.concat(tail, tailLen);
        tail = [merged.subarray(Math.max(0, merged.length - TAIL))];
        tailLen = tail[0].length;
      }
    },
    result() {
      const starts = (sig: Buffer) => head.length >= sig.length && head.subarray(0, sig.length).equals(sig);
      if (starts(PDF)) return "application/pdf";
      if (starts(PNG)) return "image/png";
      if (starts(JPEG)) return "image/jpeg";
      if (starts(ZIP_LOCAL) && docx()) return DOCX_MIME;
      return null;
    },
  };
}

export function sniffBuffer(buf: Uint8Array): AttachmentMime | null {
  const s = createSniffer();
  s.update(buf);
  return s.result();
}
