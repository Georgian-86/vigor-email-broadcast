import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AttachmentIntegrityError, createAttachmentCache } from "@/lib/attachments/cache";

const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const body = (n: number, fill = 1) => Buffer.alloc(n, fill);

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "vigor-att-test-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function sourceOf(blobs: Map<string, Buffer>) {
  return vi.fn(async (s: string) => {
    const b = blobs.get(s);
    if (!b) throw new Error("not found");
    // Several chunks, like a network stream.
    return Readable.from([b.subarray(0, 3), b.subarray(3)]);
  });
}

describe("attachment cache (/tmp/vigor-att/<sha256>)", () => {
  it("defaults to /tmp/vigor-att and a 200 MB cap", () => {
    const c = createAttachmentCache({ source: vi.fn() });
    expect(c.dir).toBe("/tmp/vigor-att");
    expect(c.maxBytes).toBe(200 * 1024 * 1024);
  });

  it("miss: downloads, verifies, stores at <dir>/<sha>; hit: serves from disk without downloading", async () => {
    const b = body(100);
    const source = sourceOf(new Map([[sha(b), b]]));
    const log = vi.fn();
    const c = createAttachmentCache({ dir, source, log });
    expect((await c.get(sha(b))).equals(b)).toBe(true);
    expect(readFileSync(path.join(dir, sha(b))).equals(b)).toBe(true);
    expect((await c.get(sha(b))).equals(b)).toBe(true);
    expect(source).toHaveBeenCalledTimes(1);
    expect(c.stats()).toEqual({ hits: 1, misses: 1 });
    // Counts only: never a filename, address or body.
    expect(log).toHaveBeenCalledWith("attachments.cache", { hits: 1, misses: 1 });
  });

  it("sha mismatch on download: deletes the file and throws a non-send error", async () => {
    const b = body(50);
    const wrong = "a".repeat(64);
    const c = createAttachmentCache({ dir, source: sourceOf(new Map([[wrong, b]])) });
    await expect(c.get(wrong)).rejects.toBeInstanceOf(AttachmentIntegrityError);
    expect(readdirSync(dir)).toEqual([]);
  });

  it("a corrupted cached file is never used: it is deleted and downloaded again", async () => {
    const b = body(80);
    const source = sourceOf(new Map([[sha(b), b]]));
    writeFileSync(path.join(dir, sha(b)), body(80, 2));
    const c = createAttachmentCache({ dir, source });
    expect((await c.get(sha(b))).equals(b)).toBe(true);
    expect(source).toHaveBeenCalledTimes(1);
    expect(readFileSync(path.join(dir, sha(b))).equals(b)).toBe(true);
  });

  it("refuses an id that is not a sha256 hex digest before touching disk or network", async () => {
    const source = vi.fn();
    const c = createAttachmentCache({ dir, source });
    await expect(c.get("../../etc/passwd")).rejects.toThrow(/sha256/);
    expect(source).not.toHaveBeenCalled();
  });

  it("evicts least recently used files past the cap, never the one just written", async () => {
    const blobs = [body(40, 1), body(40, 2), body(40, 3)];
    const source = sourceOf(new Map(blobs.map((b) => [sha(b), b])));
    const c = createAttachmentCache({ dir, source, maxBytes: 100 });
    await c.get(sha(blobs[0]));
    await c.get(sha(blobs[1]));
    // blobs[0] is older (used less recently) than blobs[1].
    const old = new Date(Date.now() - 60_000);
    utimesSync(path.join(dir, sha(blobs[0])), old, old);
    await c.get(sha(blobs[2]));
    expect(readdirSync(dir).sort()).toEqual([sha(blobs[1]), sha(blobs[2])].sort());
  });

  it("a hit refreshes the file's time, so it survives eviction", async () => {
    const blobs = [body(40, 1), body(40, 2), body(40, 3)];
    const source = sourceOf(new Map(blobs.map((b) => [sha(b), b])));
    const c = createAttachmentCache({ dir, source, maxBytes: 100 });
    await c.get(sha(blobs[0]));
    await c.get(sha(blobs[1]));
    const old = new Date(Date.now() - 60_000);
    utimesSync(path.join(dir, sha(blobs[0])), old, old);
    utimesSync(path.join(dir, sha(blobs[1])), old, new Date(Date.now() - 30_000));
    await c.get(sha(blobs[0])); // hit: now most recent
    expect(statSync(path.join(dir, sha(blobs[0]))).mtimeMs).toBeGreaterThan(Date.now() - 5_000);
    await c.get(sha(blobs[2]));
    expect(readdirSync(dir).sort()).toEqual([sha(blobs[0]), sha(blobs[2])].sort());
  });

  it("writes atomically: a failed download leaves no partial file under the final name", async () => {
    const b = body(100);
    const failing = vi.fn(async () =>
      Readable.from(
        (async function* () {
          yield b.subarray(0, 10);
          throw new Error("connection reset");
        })(),
      ),
    );
    const c = createAttachmentCache({ dir, source: failing });
    await expect(c.get(sha(b))).rejects.toThrow(/connection reset/);
    expect(readdirSync(dir)).toEqual([]);
  });

  it("refuses a download larger than 15 MB without keeping it", async () => {
    const big = vi.fn(async () =>
      Readable.from(
        (async function* () {
          for (let i = 0; i < 16; i++) yield Buffer.alloc(1024 * 1024);
        })(),
      ),
    );
    const c = createAttachmentCache({ dir, source: big });
    await expect(c.get("b".repeat(64))).rejects.toBeInstanceOf(AttachmentIntegrityError);
    expect(readdirSync(dir)).toEqual([]);
  });
});
