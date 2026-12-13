import { StoreNotFoundError, type AttachmentStore } from "@/lib/attachments/store";

/** In-memory AttachmentStore for tests (no network). `objects` maps path -> { bytes, createdAt }. */
export function memoryStore() {
  const objects = new Map<string, { bytes: Buffer; createdAt: Date }>();
  const calls: string[] = [];
  const store: AttachmentStore = {
    async createSignedUpload(p) {
      calls.push(`sign:${p}`);
      return { url: `https://storage.test/upload/sign/attachments/${p}?token=t` };
    },
    async download(p) {
      calls.push(`download:${p}`);
      const o = objects.get(p);
      if (!o) throw new StoreNotFoundError("download");
      const b = o.bytes;
      return (async function* () {
        for (let i = 0; i < b.length; i += 64 * 1024) yield b.subarray(i, i + 64 * 1024);
      })();
    },
    async move(from, to) {
      calls.push(`move:${from}->${to}`);
      if (objects.has(to)) return "exists";
      const o = objects.get(from);
      if (!o) throw new Error("not found");
      objects.delete(from);
      objects.set(to, o);
      return "moved";
    },
    async remove(paths) {
      calls.push(`remove:${paths.join(",")}`);
      for (const p of paths) objects.delete(p);
    },
    async list(folder) {
      return [...objects.entries()]
        .filter(([p]) => p.startsWith(`${folder}/`))
        .map(([p, o]) => ({ path: p, createdAt: o.createdAt }));
    },
  };
  const put = (p: string, bytes: Buffer, createdAt = new Date()) => objects.set(p, { bytes, createdAt });
  return { store, objects, calls, put };
}
