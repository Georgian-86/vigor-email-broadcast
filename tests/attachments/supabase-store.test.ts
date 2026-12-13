import { createHash } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { signedUploadRequest } from "@/lib/attachments/signed-upload";
import { BUCKET, StoreError, StoreNotFoundError, supabaseStore } from "@/lib/attachments/store";

/**
 * Review I1: a contract test for the production storage adapter. The REAL @supabase/supabase-js
 * storage client talks to a small local fake of the Storage REST API (no Docker, no network), so
 * the test pins the exact requests the adapter makes and that downloads are consumed as a stream.
 * The fake follows storage-api's routes and shapes: /storage/v1/object/..., JSON errors
 * {statusCode, code, error, message}, folders listed with id null.
 */

type Seen = { method: string; path: string; query: Record<string, string>; headers: IncomingMessage["headers"]; body: Buffer };

const KEY = "service-role-key-for-tests";
const TPL = "11111111-2222-4333-8444-555555555555";
const UPLOAD = `pending/${TPL}/aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee`;
const ALLOWED = ["application/pdf", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

let server: Server;
let base: string;
const seen: Seen[] = [];
const objects = new Map<string, { bytes: Buffer; type: string; created: string }>();
/** Per-test override: respond to a matching request instead of the default handler. */
let override: ((r: Seen, res: ServerResponse) => boolean) | null = null;

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
};
const notFound = (res: ServerResponse) =>
  json(res, 404, { statusCode: "404", code: "NoSuchKey", error: "not_found", message: "Object not found" });

function handle(r: Seen, res: ServerResponse) {
  if (override?.(r, res)) return;
  const p = r.path;
  const obj = (prefix: string) => decodeURIComponent(p.slice(prefix.length));
  // createSignedUploadUrl
  if (r.method === "POST" && p.startsWith(`/storage/v1/object/upload/sign/${BUCKET}/`)) {
    const key = obj(`/storage/v1/object/upload/sign/${BUCKET}/`);
    return json(res, 200, { url: `/object/upload/sign/${BUCKET}/${key}?token=tok-${key.length}` });
  }
  // The PUT to a signed upload URL (browser or uploadToSignedUrl).
  if (r.method === "PUT" && p.startsWith(`/storage/v1/object/upload/sign/${BUCKET}/`)) {
    const key = obj(`/storage/v1/object/upload/sign/${BUCKET}/`);
    if (r.query.token !== `tok-${key.length}`) return json(res, 400, { statusCode: "403", error: "InvalidSignature", message: "bad token" });
    const type = String(r.headers["content-type"] ?? "");
    if (!ALLOWED.includes(type)) return json(res, 415, { statusCode: "415", error: "invalid_mime_type", message: `mime type ${type} is not supported` });
    if (objects.has(key) && r.headers["x-upsert"] !== "true") return json(res, 409, { statusCode: "409", error: "Duplicate", message: "The resource already exists" });
    objects.set(key, { bytes: r.body, type, created: new Date().toISOString() });
    return json(res, 200, { Key: `${BUCKET}/${key}` });
  }
  // info (exists)
  if (r.method === "GET" && p.startsWith(`/storage/v1/object/info/${BUCKET}/`)) {
    const o = objects.get(obj(`/storage/v1/object/info/${BUCKET}/`));
    return o ? json(res, 200, { name: "x", size: o.bytes.length, content_type: o.type }) : notFound(res);
  }
  // download: streamed in several chunks, like a large object over the network.
  if (r.method === "GET" && p.startsWith(`/storage/v1/object/${BUCKET}/`)) {
    const o = objects.get(obj(`/storage/v1/object/${BUCKET}/`));
    if (!o) return notFound(res);
    res.writeHead(200, { "content-type": o.type, "content-length": String(o.bytes.length) });
    let i = 0;
    const step = 16 * 1024;
    const pump = () => {
      if (i >= o.bytes.length) return res.end();
      res.write(o.bytes.subarray(i, i + step));
      i += step;
      setTimeout(pump, 1);
    };
    return pump();
  }
  if (r.method === "POST" && p === "/storage/v1/object/move") {
    const b = JSON.parse(r.body.toString());
    const o = objects.get(b.sourceKey);
    if (b.bucketId !== BUCKET || !o) return notFound(res);
    if (objects.has(b.destinationKey)) return json(res, 400, { statusCode: "409", error: "Duplicate", message: "exists" });
    objects.delete(b.sourceKey);
    objects.set(b.destinationKey, o);
    return json(res, 200, { message: "Successfully moved" });
  }
  if (r.method === "DELETE" && p === `/storage/v1/object/${BUCKET}`) {
    const { prefixes } = JSON.parse(r.body.toString()) as { prefixes: string[] };
    const gone = prefixes.filter((k) => objects.delete(k));
    return json(res, 200, gone.map((name) => ({ name })));
  }
  if (r.method === "POST" && p === `/storage/v1/object/list/${BUCKET}`) {
    const b = JSON.parse(r.body.toString()) as { prefix: string; limit: number; offset: number };
    const prefix = b.prefix.replace(/\/$/, "") + "/";
    const files: object[] = [];
    const folders = new Set<string>();
    for (const [k, o] of [...objects.entries()].sort(([a], [z]) => a.localeCompare(z))) {
      if (!k.startsWith(prefix)) continue;
      const rest = k.slice(prefix.length);
      if (rest.includes("/")) folders.add(rest.split("/")[0]);
      else files.push({ name: rest, id: `id-${rest}`, created_at: o.created, updated_at: o.created, metadata: { size: o.bytes.length } });
    }
    const all = [...[...folders].map((name) => ({ name, id: null, created_at: null, updated_at: null, metadata: null })), ...files];
    return json(res, 200, all.slice(b.offset, b.offset + b.limit));
  }
  json(res, 400, { statusCode: "400", error: "unexpected", message: `${r.method} ${p}` });
}

beforeAll(async () => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const url = new URL(req.url ?? "/", "http://x");
      const r: Seen = {
        method: req.method ?? "",
        path: url.pathname,
        query: Object.fromEntries(url.searchParams),
        headers: req.headers,
        body: Buffer.concat(chunks),
      };
      seen.push(r);
      handle(r, res);
    });
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((ok) => server.close(() => ok())));
beforeEach(() => {
  seen.length = 0;
  objects.clear();
  override = null;
});

const store = () => supabaseStore({ NEXT_PUBLIC_SUPABASE_URL: base, SUPABASE_SERVICE_ROLE_KEY: KEY });
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const only = (s: Seen) => `${s.method} ${s.path}`;

describe("supabaseStore against the Storage REST API (real storage-js client)", () => {
  it("createSignedUpload: one POST to object/upload/sign with the service role; returns an absolute signed URL", async () => {
    const { url } = await store().createSignedUpload(UPLOAD);
    expect(seen.map(only)).toEqual([`POST /storage/v1/object/upload/sign/${BUCKET}/${UPLOAD}`]);
    expect(seen[0].headers.authorization).toBe(`Bearer ${KEY}`);
    expect(seen[0].headers.apikey).toBe(KEY);
    expect(seen[0].headers["x-upsert"]).toBeUndefined(); // never overwrite a pending path
    expect(url).toBe(`${base}/storage/v1/object/upload/sign/${BUCKET}/${UPLOAD}?token=tok-${UPLOAD.length}`);
  });

  it("the browser's PUT (signedUploadRequest) sends what storage-js uploadToSignedUrl sends for a raw body", async () => {
    const pdf = Buffer.from("%PDF-1.7\nhello");
    const { url } = await store().createSignedUpload(UPLOAD);
    // Reference: the official client uploading the same bytes to the same signed URL.
    const token = new URL(url).searchParams.get("token")!;
    const client = createClient(base, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const ref = await client.storage.from(BUCKET).uploadToSignedUrl(UPLOAD, token, pdf, { contentType: "application/pdf" });
    expect(ref.error).toBeNull();
    const official = seen.at(-1)!;
    objects.clear();

    const req = signedUploadRequest("application/pdf");
    const res = await fetch(url, { method: req.method, headers: req.headers, body: pdf });
    expect(res.status).toBe(200);
    const ours = seen.at(-1)!;

    expect(ours.method).toBe(official.method);
    expect(ours.path).toBe(official.path);
    expect(ours.query).toEqual(official.query);
    for (const h of ["content-type", "x-upsert", "cache-control"]) expect(ours.headers[h]).toBe(official.headers[h]);
    expect(ours.headers.authorization).toBeUndefined(); // the URL's token is the only credential
    expect(objects.get(UPLOAD)?.bytes.equals(pdf)).toBe(true);
    expect(objects.get(UPLOAD)?.type).toBe("application/pdf");
  });

  it("the browser's PUT uses the sniffable type for every allowed kind (bucket allowed_mime_types)", async () => {
    for (const mime of ALLOWED) {
      objects.clear();
      const { url } = await store().createSignedUpload(UPLOAD);
      const req = signedUploadRequest(mime);
      expect((await fetch(url, { method: req.method, headers: req.headers, body: Buffer.from("x") })).status).toBe(200);
    }
  });

  it("download: GET object/<bucket>/<path>, consumed with for await as a stream (several chunks)", async () => {
    const bytes = Buffer.alloc(200 * 1024);
    for (let i = 0; i < bytes.length; i++) bytes[i] = i % 251;
    const key = `blobs/${sha(bytes)}`;
    objects.set(key, { bytes, type: "application/pdf", created: new Date().toISOString() });

    const stream = await store().download(key);
    expect(typeof (stream as unknown as ReadableStream).getReader).toBe("function"); // not a buffered Blob
    const chunks: Uint8Array[] = [];
    for await (const c of stream) chunks.push(c);
    expect(chunks.length).toBeGreaterThan(1);
    expect(sha(Buffer.concat(chunks))).toBe(sha(bytes));
    expect(seen.map(only)).toEqual([`GET /storage/v1/object/${BUCKET}/${key}`]);
    expect(seen[0].headers.authorization).toBe(`Bearer ${KEY}`);
  });

  it("download: a missing object is StoreNotFoundError (definite); a 5xx is a plain StoreError (transient)", async () => {
    const key = `blobs/${"a".repeat(64)}`;
    await expect(store().download(key)).rejects.toBeInstanceOf(StoreNotFoundError);
    // Older storage-api answers 400 with statusCode "404" and no code.
    override = (_r, res) => (json(res, 400, { statusCode: "404", error: "not_found", message: "Object not found" }), true);
    await expect(store().download(key)).rejects.toBeInstanceOf(StoreNotFoundError);
    override = (_r, res) => (json(res, 503, { statusCode: "503", error: "unavailable", message: "try later" }), true);
    const err = await store().download(key).catch((e) => e);
    expect(err).toBeInstanceOf(StoreError);
    expect(err).not.toBeInstanceOf(StoreNotFoundError);
  });

  it("download (review R1): only an OBJECT-level not-found is definite; a missing bucket or a bare 404 is transient", async () => {
    const key = `blobs/${"a".repeat(64)}`;
    const transient = async () => {
      const err = await store().download(key).catch((e) => e);
      expect(err).toBeInstanceOf(StoreError);
      expect(err).not.toBeInstanceOf(StoreNotFoundError);
    };
    // "Bucket not found", newer (404) and older (400) storage-api shapes: a misconfiguration.
    override = (_r, res) => (json(res, 404, { statusCode: "404", error: "Bucket not found", message: "Bucket not found" }), true);
    await transient();
    override = (_r, res) => (json(res, 400, { statusCode: "404", error: "Bucket not found", message: "Bucket not found" }), true);
    await transient();
    // A bare 404 with no storage error body (wrong project URL or path, a proxy).
    override = (_r, res) => {
      res.writeHead(404, { "content-type": "text/html" });
      res.end("<html>Not Found</html>");
      return true;
    };
    await transient();
    override = (_r, res) => (json(res, 404, {}), true);
    await transient();
    // Object-level: the NoSuchKey code, or the "Object not found" message.
    override = (_r, res) => (json(res, 404, { statusCode: "404", code: "NoSuchKey", error: "x", message: "x" }), true);
    await expect(store().download(key)).rejects.toBeInstanceOf(StoreNotFoundError);
    override = (_r, res) => (json(res, 400, { statusCode: "404", error: "not_found", message: "Object not found" }), true);
    await expect(store().download(key)).rejects.toBeInstanceOf(StoreNotFoundError);
  });

  it("download: aborting the signal stops the request", async () => {
    const key = `blobs/${"b".repeat(64)}`;
    override = () => true; // never answers
    const ctl = new AbortController();
    const p = store().download(key, ctl.signal);
    setTimeout(() => ctl.abort(), 20);
    await expect(p).rejects.toBeInstanceOf(StoreError);
  });

  it("move: checks the destination (info), then POSTs object/move with bucketId, sourceKey, destinationKey", async () => {
    const to = `blobs/${"c".repeat(64)}`;
    objects.set(UPLOAD, { bytes: Buffer.from("x"), type: "application/pdf", created: new Date().toISOString() });
    expect(await store().move(UPLOAD, to)).toBe("moved");
    expect(seen.map(only)).toEqual([`GET /storage/v1/object/info/${BUCKET}/${to}`, "POST /storage/v1/object/move"]);
    expect(JSON.parse(seen[1].body.toString())).toMatchObject({ bucketId: BUCKET, sourceKey: UPLOAD, destinationKey: to });
    expect(objects.has(to) && !objects.has(UPLOAD)).toBe(true);
  });

  it("move: 'exists' when the blob is already stored, without moving", async () => {
    const to = `blobs/${"d".repeat(64)}`;
    objects.set(UPLOAD, { bytes: Buffer.from("x"), type: "application/pdf", created: new Date().toISOString() });
    objects.set(to, { bytes: Buffer.from("x"), type: "application/pdf", created: new Date().toISOString() });
    expect(await store().move(UPLOAD, to)).toBe("exists");
    expect(seen.map(only)).toEqual([`GET /storage/v1/object/info/${BUCKET}/${to}`]);
  });

  it("move: a lost race (move refused, then the blob exists) is 'exists'; anything else throws", async () => {
    const to = `blobs/${"e".repeat(64)}`;
    objects.set(UPLOAD, { bytes: Buffer.from("x"), type: "application/pdf", created: new Date().toISOString() });
    override = (r, res) => {
      if (r.path !== "/storage/v1/object/move") return false;
      objects.set(to, { bytes: Buffer.from("x"), type: "application/pdf", created: "" }); // the other finalize won
      json(res, 400, { statusCode: "409", error: "Duplicate", message: "exists" });
      return true;
    };
    expect(await store().move(UPLOAD, to)).toBe("exists");
    objects.clear();
    objects.set(UPLOAD, { bytes: Buffer.from("x"), type: "application/pdf", created: "" });
    override = (r, res) => (r.path === "/storage/v1/object/move" ? (json(res, 500, { statusCode: "500", error: "x", message: "x" }), true) : false);
    await expect(store().move(UPLOAD, to)).rejects.toBeInstanceOf(StoreError);
  });

  it("remove: one DELETE object/<bucket> with the prefixes", async () => {
    const a = `blobs/${"1".repeat(64)}`;
    objects.set(a, { bytes: Buffer.from("x"), type: "application/pdf", created: "" });
    await store().remove([a, UPLOAD]);
    expect(seen.map(only)).toEqual([`DELETE /storage/v1/object/${BUCKET}`]);
    expect(JSON.parse(seen[0].body.toString())).toEqual({ prefixes: [a, UPLOAD] });
    expect(objects.has(a)).toBe(false);
    await store().remove([]); // nothing to do: no request
    expect(seen).toHaveLength(1);
  });

  it("list('blobs'): POST object/list/<bucket>, files only, with created_at", async () => {
    const t = "2026-12-01T10:00:00.000Z";
    objects.set(`blobs/${"2".repeat(64)}`, { bytes: Buffer.from("x"), type: "application/pdf", created: t });
    const out = await store().list("blobs");
    expect(out).toEqual([{ path: `blobs/${"2".repeat(64)}`, createdAt: new Date(t) }]);
    expect(seen.map(only)).toEqual([`POST /storage/v1/object/list/${BUCKET}`]);
    expect(JSON.parse(seen[0].body.toString())).toMatchObject({ prefix: "blobs", limit: 1000, offset: 0 });
  });

  it("list('pending'): descends into each pending/<templateId>/ folder (folders have id null)", async () => {
    const t = "2026-12-01T10:00:00.000Z";
    const other = `pending/22222222-2222-4333-8444-555555555555/bbbbbbbb-bbbb-4ccc-8ddd-eeeeeeeeeeee`;
    objects.set(UPLOAD, { bytes: Buffer.from("x"), type: "application/pdf", created: t });
    objects.set(other, { bytes: Buffer.from("x"), type: "application/pdf", created: t });
    const out = await store().list("pending");
    expect(out.map((o) => o.path).sort()).toEqual([UPLOAD, other].sort());
    expect(seen.map((s) => JSON.parse(s.body.toString()).prefix)).toEqual([
      "pending",
      `pending/${TPL}`,
      "pending/22222222-2222-4333-8444-555555555555",
    ]);
  });

  it("list pages through more than 1000 entries", async () => {
    const t = "2026-12-01T10:00:00.000Z";
    for (let i = 0; i < 1001; i++) {
      objects.set(`blobs/${i.toString(16).padStart(64, "0")}`, { bytes: Buffer.from("x"), type: "application/pdf", created: t });
    }
    expect(await store().list("blobs")).toHaveLength(1001);
    expect(seen.map((s) => JSON.parse(s.body.toString()).offset)).toEqual([0, 1000]);
  });

  it("refuses paths outside pending/<templateId>/<uuid> and blobs/<sha256> before any request", async () => {
    await expect(store().download("../secret")).rejects.toBeInstanceOf(StoreError);
    await expect(store().createSignedUpload(`pending/${"a".repeat(36)}`)).rejects.toBeInstanceOf(StoreError);
    expect(seen).toEqual([]);
  });
});
