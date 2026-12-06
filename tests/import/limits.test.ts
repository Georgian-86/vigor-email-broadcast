import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MAX_IMPORT_BASE64_CHARS, MAX_IMPORT_BYTES } from "@/lib/import/limits";
import { MAX_BYTES } from "@/lib/import/parse";
import { IMPORT_ERROR_COPY } from "@/app/(app)/contacts/import/copy";
import nextConfig from "../../next.config";

const VERCEL_BODY_LIMIT = 4.5 * 1024 * 1024;

describe("import size limits (final review I2)", () => {
  it("caps Phase 1 imports at 3 MB", () => {
    expect(MAX_IMPORT_BYTES).toBe(3 * 1024 * 1024);
    expect(MAX_BYTES).toBe(MAX_IMPORT_BYTES);
  });

  it("a max-size file, base64-encoded in a server action, fits Vercel's 4.5 MB body limit", () => {
    expect(MAX_IMPORT_BASE64_CHARS).toBeGreaterThanOrEqual(Buffer.alloc(MAX_IMPORT_BYTES).toString("base64").length);
    // Leave room for the action's other arguments and multipart framing.
    expect(MAX_IMPORT_BASE64_CHARS + 64 * 1024).toBeLessThan(VERCEL_BODY_LIMIT);
  });

  it("next.config bodySizeLimit does not exceed Vercel's limit", () => {
    expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe("4.5mb");
  });

  it("user-facing copy states the 3 MB cap", () => {
    expect(IMPORT_ERROR_COPY.too_large).toContain("3 MB");
    expect(IMPORT_ERROR_COPY.too_large).not.toContain("5 MB");
  });

  it("the import page passes the cap to the dropzone", () => {
    const src = readFileSync(join(__dirname, "../../src/app/(app)/contacts/import/import-flow.tsx"), "utf8");
    expect(src).toMatch(/maxBytes=\{MAX_IMPORT_BYTES\}/);
  });
});
