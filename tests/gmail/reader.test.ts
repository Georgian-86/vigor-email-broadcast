import { describe, expect, it, vi } from "vitest";
import type { gmail_v1 } from "googleapis";
import { GmailAuthError } from "@/lib/gmail/client";
import { ReaderAuthError, ReaderError, headersOf, makeReader, readerFor, textOf } from "@/lib/gmail/reader";

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");

function fakeApi(over: { list?: unknown; get?: unknown } = {}) {
  type Fn = (...a: unknown[]) => Promise<unknown>;
  const list = vi.fn<Fn>(over.list as Fn);
  const get = vi.fn<Fn>(over.get as Fn);
  const api = { users: { messages: { list, get } } } as unknown as gmail_v1.Gmail;
  return { api: async () => api, list, get };
}

const httpError = (status: number) => Object.assign(new Error("boom <asha@acme.com>"), { response: { status } });

describe("payload helpers", () => {
  it("headersOf lower-cases names and keeps the first value", () => {
    expect(
      headersOf({ headers: [{ name: "Subject", value: "A" }, { name: "subject", value: "B" }, { name: "From", value: "x@y" }] }),
    ).toEqual({ subject: "A", from: "x@y" });
  });

  it("textOf prefers text/plain anywhere in the tree", () => {
    const p: gmail_v1.Schema$MessagePart = {
      mimeType: "multipart/mixed",
      parts: [
        { mimeType: "multipart/alternative", parts: [
          { mimeType: "text/html", body: { data: b64("<p>html</p>") } },
          { mimeType: "text/plain", body: { data: b64("plain words") } },
        ] },
      ],
    };
    expect(textOf(p)).toBe("plain words");
  });

  it("textOf decodes entities so a quoted opt-out sentence can be recognised", () => {
    const t = textOf({ mimeType: "text/html", body: { data: b64("If you&rsquo;d rather &#39;x&#39; &#x2019; &amp;lt; &#0;|&#xD800;|") } });
    expect(t).toBe("If you'd rather 'x' \u2019 &lt;  | |");
  });

  it("textOf falls back to tag-stripped html", () => {
    expect(textOf({ mimeType: "text/html", body: { data: b64("<p>Please <b>unsubscribe</b></p><style>x{}</style>") } }).replace(/\s+/g, " ").trim()).toBe(
      "Please unsubscribe",
    );
  });
});

describe("makeReader", () => {
  it("list pages until max", async () => {
    const f = fakeApi({
      list: async (p: { pageToken?: string }) => ({
        data: p.pageToken
          ? { messages: [{ id: "c", threadId: "t3" }] }
          : { messages: [{ id: "a", threadId: "t1" }, { id: "b", threadId: "t2" }], nextPageToken: "n" },
      }),
    });
    expect(await makeReader(f.api, true).list("q", 3)).toMatchObject({ truncated: false });
    expect((await makeReader(f.api, true).list("q", 3)).refs).toHaveLength(3);
    expect(f.list).toHaveBeenCalledTimes(4);
  });

  it("list reports truncation when more pages remain at max", async () => {
    const f = fakeApi({
      list: async () => ({ data: { messages: [{ id: "a", threadId: "t1" }, { id: "b", threadId: "t2" }], nextPageToken: "more" } }),
    });
    const r = await makeReader(f.api, true).list("q", 2);
    expect(r).toEqual({ refs: [{ id: "a", threadId: "t1" }, { id: "b", threadId: "t2" }], truncated: true });
  });

  it("raw decodes base64url; metadata asks only for the headers it needs", async () => {
    const f = fakeApi({ get: async () => ({ data: { threadId: "t", raw: b64("From: a@b\r\n\r\nhi") } }) });
    const r = makeReader(f.api, true);
    expect(await r.raw("m1")).toBe("From: a@b\r\n\r\nhi");
    await r.metadata("m1");
    expect(f.get.mock.calls[1][0]).toMatchObject({ format: "metadata" });
    expect((f.get.mock.calls[1][0] as { metadataHeaders: string[] }).metadataHeaders).toContain("Auto-Submitted");
  });

  it.each([401, 403])("%i is a mailbox-scoped ReaderAuthError for OAuth", async (status) => {
    const f = fakeApi({ get: async () => { throw httpError(status); } });
    await expect(makeReader(f.api, true).full("m")).rejects.toMatchObject({
      name: "ReaderAuthError",
      code: `gmail_${status}`,
      mailboxScoped: true,
    });
  });

  it("a Gmail 403 under delegation concerns that mailbox only (e.g. a suspended user)", async () => {
    const f = fakeApi({ list: async () => { throw httpError(403); } });
    await expect(makeReader(f.api, false).list("q", 10)).rejects.toMatchObject({ code: "gmail_403", mailboxScoped: true });
  });

  it("a token-endpoint error under delegation is app-wide", async () => {
    const tokenErr = Object.assign(new Error("x"), { response: { status: 401, data: { error: "unauthorized_client" } } });
    const f = fakeApi({ list: async () => { throw tokenErr; } });
    await expect(makeReader(f.api, false).list("q", 10)).rejects.toMatchObject({ code: "unauthorized_client", mailboxScoped: false });
  });

  it("every Gmail read carries a request timeout; a timeout is ReaderError('timeout')", async () => {
    const f = fakeApi({
      list: async () => ({ data: { messages: [] } }),
      get: async () => {
        // gaxios 8 shape for a request timeout.
        throw Object.assign(new Error("timeout"), { name: "GaxiosError", code: "TimeoutError" });
      },
    });
    const r = makeReader(f.api, true);
    await r.list("q", 10);
    expect(f.list.mock.calls[0][1]).toMatchObject({ timeout: 10_000, retry: false, retryConfig: { noResponseRetries: 0 } });
    const err = await r.full("m").catch((e: unknown) => e);
    expect(err).toEqual(new ReaderError("timeout"));
    expect(f.get.mock.calls[0][1]).toMatchObject({ timeout: 10_000, retry: false });
  });

  it("5xx is a ReaderError carrying the status only (no message text)", async () => {
    const f = fakeApi({ get: async () => { throw httpError(503); } });
    const err = await makeReader(f.api, true).raw("m").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ReaderError);
    expect((err as ReaderError).code).toBe("503");
    expect((err as Error).message).not.toContain("@");
  });

  it("a token refresh GmailAuthError keeps its code and scope", async () => {
    const r = makeReader(async () => { throw new GmailAuthError("invalid_grant", true); }, true);
    await expect(r.list("q", 1)).rejects.toEqual(new ReaderAuthError("invalid_grant", true));
  });
});

describe("readerFor", () => {
  it("refuses a mailbox outside the allowlist before anything else", () => {
    expect(() => readerFor("x@vigor.test", new Set(), { mode: "dwd" })).toThrow(/not allowed/i);
  });

  it("refuses an OAuth mailbox that is not connected", () => {
    expect(() =>
      readerFor("x@vigor.test", new Set(["x@vigor.test"]), {
        mode: "oauth",
        mailboxId: "m",
        status: "needs_reconnect",
        refreshTokenEnc: "v1.a.b.c",
      }),
    ).toThrow(/not connected/i);
  });

  it("an undecryptable token is a mailbox-scoped ReaderAuthError on first use", async () => {
    const r = readerFor(
      "x@vigor.test",
      new Set(["x@vigor.test"]),
      { mode: "oauth", mailboxId: "m", status: "connected", refreshTokenEnc: "v1.a.b.c" },
      { GMAIL_TOKEN_ENC_KEY: Buffer.alloc(32, 1).toString("base64") },
    );
    await expect(r.list("q", 1)).rejects.toEqual(new ReaderAuthError("token_undecryptable", true));
  });
});
