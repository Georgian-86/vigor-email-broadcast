import { google } from "googleapis";
import { afterEach, describe, expect, it } from "vitest";

// Real googleapis + gaxios stack (no mock of googleapis): sendAs.get is one request, never retried.
import { SignatureFetchError, fetchSendAsSignature } from "@/lib/gmail/signature";

afterEach(() => {
  google.options({ fetchImplementation: undefined, retry: undefined, retryConfig: undefined } as never);
});

async function run(respond: (url: string, init?: RequestInit) => Promise<Response>, timeoutMs?: number) {
  let hits = 0;
  const urls: string[] = [];
  google.options({
    retry: true,
    retryConfig: { retry: 3, httpMethodsToRetry: ["GET"], statusCodesToRetry: [[100, 199], [429, 429], [500, 599]], retryDelay: 1 },
    fetchImplementation: (async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url);
      if (!u.includes("/gmail/")) throw new Error(`unexpected request to ${u}`);
      hits++;
      urls.push(u);
      return respond(u, init);
    }) as unknown as typeof fetch,
  } as never);
  const result = await fetchSendAsSignature("AT-SECRET", "maya@vigor.test", timeoutMs).then(
    (sig) => ({ sig, err: undefined }),
    (err) => ({ sig: undefined, err }),
  );
  return { hits, urls, ...result };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("fetchSendAsSignature with the real googleapis/gaxios stack", () => {
  it("reads the sendAs entry for the mailbox address", async () => {
    const { hits, urls, sig } = await run(async () => json(200, { sendAsEmail: "maya@vigor.test", signature: "<b>Maya</b>" }));
    expect(hits).toBe(1);
    expect(sig).toBe("<b>Maya</b>");
    expect(urls[0]).toContain("/gmail/v1/users/me/settings/sendAs/maya%40vigor.test");
    expect(urls[0]).not.toContain("AT-SECRET");
  });

  it("no signature set reads as empty", async () => {
    expect((await run(async () => json(200, { sendAsEmail: "maya@vigor.test" }))).sig).toBe("");
  });

  it("makes exactly one request on a 503", async () => {
    const { hits, err } = await run(async () => json(503, { error: { code: 503, message: "x" } }));
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(SignatureFetchError);
    expect(err.code).toBe("gmail_error");
  });

  it("makes exactly one request on a dropped connection", async () => {
    const { hits, err } = await run(async () => {
      throw new TypeError("fetch failed");
    });
    expect(hits).toBe(1);
    expect(err.code).toBe("gmail_error");
  });

  it("maps 403 and 404 to fixed codes and never echoes the token", async () => {
    const forbidden = await run(async () => json(403, { error: { code: 403, message: "AT-SECRET insufficient" } }));
    expect(forbidden.hits).toBe(1);
    expect(forbidden.err.code).toBe("gmail_forbidden");
    expect(JSON.stringify([forbidden.err.message, forbidden.err.code])).not.toContain("AT-SECRET");
    expect((await run(async () => json(404, { error: { code: 404 } }))).err.code).toBe("gmail_not_found");
  });

  it("a hanging request is aborted by the timeout: one request, gmail_error", async () => {
    const started = Date.now();
    const { hits, err } = await run(
      (_u, init) =>
        new Promise<Response>((_, reject) => {
          const signal = init?.signal;
          if (!signal) return; // no timeout wired: hangs forever and the test times out
          signal.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        }),
      50,
    );
    expect(hits).toBe(1);
    expect(err).toBeInstanceOf(SignatureFetchError);
    expect(err.code).toBe("gmail_error");
    expect(Date.now() - started).toBeLessThan(2000);
  }, 3000);

  it("defaults to the 10 s timeout used for the token endpoint", async () => {
    const { SIGNATURE_FETCH_TIMEOUT_MS } = await import("@/lib/gmail/signature");
    expect(SIGNATURE_FETCH_TIMEOUT_MS).toBe(10_000);
  });
});
