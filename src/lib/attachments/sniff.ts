import JSZip from "jszip";
import { assertSafeZip } from "@/lib/import/parse";
import type { AttachmentMime } from "./limits";

/**
 * Checks that the bytes really are the declared type (magic bytes; DOCX = a safe ZIP holding
 * word/document.xml). Fails closed: unreadable or ambiguous content is not a match.
 */
export async function contentMatches(buf: Buffer, mime: AttachmentMime): Promise<boolean> {
  switch (mime) {
    case "application/pdf":
      return buf.subarray(0, 5).toString("latin1") === "%PDF-";
    case "image/png":
      return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/jpeg":
      return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      if (!buf.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return false;
      try {
        await assertSafeZip(buf);
        const zip = await JSZip.loadAsync(buf);
        return zip.file("word/document.xml") !== null && zip.file("[Content_Types].xml") !== null;
      } catch {
        return false;
      }
  }
}
