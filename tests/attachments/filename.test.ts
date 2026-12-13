import { describe, expect, it } from "vitest";
import { sanitiseFilename } from "@/lib/attachments/filename";
import { DOCX_MIME } from "@/lib/attachments/limits";

describe("sanitiseFilename (safe in MIME headers)", () => {
  it("keeps a normal name", () => {
    expect(sanitiseFilename("Vigor deck 2027.pdf", "application/pdf")).toBe("Vigor deck 2027.pdf");
  });

  it("strips CR, LF, quotes and other control characters", () => {
    expect(sanitiseFilename('evil"\r\nBcc: x@y.com.pdf', "application/pdf")).toBe("evilBcc: x@y.com.pdf");
    expect(sanitiseFilename("a'b\u0000c\t.pdf", "application/pdf")).toBe("abc.pdf");
  });

  it("strips format characters (bidi overrides, zero-width) and C1 controls (review M6)", () => {
    // "invoice<RLO>fdp.png" would display as "invoicegnp.pdf".
    expect(sanitiseFilename("invoice\u202efdp.png", "image/png")).toBe("invoicefdp.png");
    expect(sanitiseFilename("\ufeffre\u200bport\u2066.pdf", "application/pdf")).toBe("report.pdf");
    expect(sanitiseFilename("a\u0085b\u009fc.pdf", "application/pdf")).toBe("abc.pdf");
    expect(sanitiseFilename("Ärger résumé.pdf", "application/pdf")).toBe("Ärger résumé.pdf");
  });

  it("drops any path: only the last segment is kept, separators never survive", () => {
    expect(sanitiseFilename("../../etc/passwd.pdf", "application/pdf")).toBe("passwd.pdf");
    expect(sanitiseFilename("C:\\Users\\me\\deck.pdf", "application/pdf")).toBe("deck.pdf");
  });

  it("caps the name at 120 characters, keeping the extension", () => {
    const out = sanitiseFilename(`${"x".repeat(300)}.pdf`, "application/pdf");
    expect(out).toHaveLength(120);
    expect(out.endsWith(".pdf")).toBe(true);
  });

  it("makes the extension match the sniffed type", () => {
    expect(sanitiseFilename("photo.png", "image/jpeg")).toBe("photo.jpg");
    expect(sanitiseFilename("photo.jpeg", "image/jpeg")).toBe("photo.jpeg");
    expect(sanitiseFilename("report", "application/pdf")).toBe("report.pdf");
    expect(sanitiseFilename("letter.doc", DOCX_MIME)).toBe("letter.docx");
    expect(sanitiseFilename("setup.exe.pdf", "application/pdf")).toBe("setup.exe.pdf");
  });

  it("falls back to 'attachment' when nothing usable is left", () => {
    expect(sanitiseFilename('"\r\n', "application/pdf")).toBe("attachment.pdf");
    expect(sanitiseFilename(".pdf", "application/pdf")).toBe("attachment.pdf");
    expect(sanitiseFilename("   ", "image/png")).toBe("attachment.png");
  });
});
