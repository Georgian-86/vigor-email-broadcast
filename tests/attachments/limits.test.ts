import { describe, expect, it } from "vitest";
import {
  ATTACHMENT_LIMITS,
  DOCX_MIME,
  checkAttachmentLimits,
  formatMB,
  formatSize,
  mimeForFilename,
} from "@/lib/attachments/limits";

const MB = 1024 * 1024;

describe("attachment limits (owner-approved: 3 files, 15 MB each, 17 MB total)", () => {
  it("uses the exact byte values", () => {
    expect(ATTACHMENT_LIMITS).toEqual({ maxFiles: 3, maxFileBytes: 15_728_640, maxTotalBytes: 17_825_792 });
    expect(ATTACHMENT_LIMITS.maxFileBytes).toBe(15 * MB);
    expect(ATTACHMENT_LIMITS.maxTotalBytes).toBe(17 * MB);
  });

  it("accepts up to 3 files", () => {
    expect(checkAttachmentLimits([], 1).ok).toBe(true);
    expect(checkAttachmentLimits([1, 1], 1).ok).toBe(true);
    expect(checkAttachmentLimits([1, 1, 1], 1)).toMatchObject({ ok: false, code: "too_many" });
  });

  it("accepts exactly 15 MB per file and refuses one byte more, and empty files", () => {
    expect(checkAttachmentLimits([], 15 * MB).ok).toBe(true);
    expect(checkAttachmentLimits([], 15 * MB + 1)).toMatchObject({ ok: false, code: "too_large" });
    expect(checkAttachmentLimits([], 0)).toMatchObject({ ok: false, code: "empty" });
    expect(checkAttachmentLimits([], Number.NaN)).toMatchObject({ ok: false, code: "empty" });
  });

  it("accepts exactly 17 MB in total and refuses one byte more", () => {
    expect(checkAttachmentLimits([15 * MB], 2 * MB).ok).toBe(true);
    expect(checkAttachmentLimits([15 * MB], 2 * MB + 1)).toMatchObject({ ok: false, code: "total_too_large" });
    expect(checkAttachmentLimits([10 * MB, 5 * MB], 3 * MB)).toMatchObject({ ok: false, code: "total_too_large" });
  });

  it("says what to do in each refusal", () => {
    const r = checkAttachmentLimits([15 * MB], 3 * MB);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/2\.0 MB left/);
  });

  it("maps allowed extensions to MIME types, case-insensitively", () => {
    expect(mimeForFilename("deck.PDF")).toBe("application/pdf");
    expect(mimeForFilename("a.png")).toBe("image/png");
    expect(mimeForFilename("a.jpg")).toBe("image/jpeg");
    expect(mimeForFilename("a.JPEG")).toBe("image/jpeg");
    expect(mimeForFilename("a.docx")).toBe(DOCX_MIME);
    expect(mimeForFilename("a.docm")).toBeNull();
    expect(mimeForFilename("a.exe")).toBeNull();
    expect(mimeForFilename("pdf")).toBeNull();
  });

  it("formats MB with one decimal", () => {
    expect(formatMB(12.4 * MB)).toBe("12.4 MB");
    expect(formatMB(17 * MB)).toBe("17 MB");
    expect(formatMB(512 * 1024)).toBe("0.5 MB");
    expect(formatMB(0)).toBe("0 MB");
    expect(formatMB(2000)).toBe("< 0.1 MB");
    expect(formatSize(2000)).toBe("2 KB");
    expect(formatSize(1)).toBe("1 KB");
    expect(formatSize(3.25 * MB)).toBe("3.3 MB");
  });
});
