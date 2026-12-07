import { describe, expect, it } from "vitest";
import { contentMatches } from "@/lib/attachments/sniff";
import { DOCX_MIME, JPG, PDF, PNG, docx } from "./fixtures";

describe("contentMatches", () => {
  it("accepts each type's real bytes", async () => {
    expect(await contentMatches(PDF, "application/pdf")).toBe(true);
    expect(await contentMatches(PNG, "image/png")).toBe(true);
    expect(await contentMatches(JPG, "image/jpeg")).toBe(true);
    expect(await contentMatches(await docx(), DOCX_MIME)).toBe(true);
  });

  it("rejects bytes of another type", async () => {
    expect(await contentMatches(PNG, "application/pdf")).toBe(false);
    expect(await contentMatches(PDF, "image/png")).toBe(false);
    expect(await contentMatches(PNG, "image/jpeg")).toBe(false);
    expect(await contentMatches(PDF, DOCX_MIME)).toBe(false);
  });

  it("rejects HTML or script disguised as a PDF", async () => {
    expect(await contentMatches(Buffer.from("<html><script>x</script>"), "application/pdf")).toBe(false);
  });

  it("rejects a ZIP that is not a Word document (e.g. an .xlsx)", async () => {
    const xlsx = await docx({ "[Content_Types].xml": "<Types/>", "xl/workbook.xml": "<workbook/>" });
    expect(await contentMatches(xlsx, DOCX_MIME)).toBe(false);
  });

  it("rejects a truncated or corrupt ZIP without throwing", async () => {
    const good = await docx();
    expect(await contentMatches(good.subarray(0, 20), DOCX_MIME)).toBe(false);
  });

  it("rejects empty input", async () => {
    expect(await contentMatches(Buffer.alloc(0), "image/jpeg")).toBe(false);
    expect(await contentMatches(Buffer.alloc(0), "application/pdf")).toBe(false);
  });
});
