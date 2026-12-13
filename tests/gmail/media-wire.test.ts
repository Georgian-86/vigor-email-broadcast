import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { google } from "googleapis";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mediaDraftParams, mediaSendParams, SEND_MEDIA_OPTS } from "@/lib/gmail/client";

// Task 14: checks, with the real googleapis client (no mocks) against a local HTTP server, that the
// media params become ONE multipart upload request carrying the message as message/rfc822.
let url = "";
const seen: { method?: string; url?: string; type?: string; body: string }[] = [];
/** Per-test override of the response status (review test gap: a 503 must not be retried). */
let status = 200;
const server = createServer(async (req: IncomingMessage, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  seen.push({ method: req.method, url: req.url, type: req.headers["content-type"], body: Buffer.concat(chunks).toString("utf8") });
  res.setHeader("content-type", "application/json");
  if (status !== 200) {
    res.statusCode = status;
    res.end(JSON.stringify({ error: { code: status, message: "Backend Error", errors: [{ reason: "backendError" }] } }));
    return;
  }
  res.end(
    req.url?.includes("/drafts")
      ? JSON.stringify({ id: "d1", message: { id: "m1", threadId: "t1" } })
      : JSON.stringify({ id: "m1", threadId: "t1" }),
  );
});

beforeAll(async () => {
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(() => new Promise<void>((r) => server.close(() => r())));

const RFC822 = Buffer.from("From: a@vigor.com\r\nTo: b@example.com\r\nSubject: s\r\nContent-Type: multipart/mixed; boundary=x\r\n\r\n--x--\r\n");

function gmail() {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: "AT" });
  return google.gmail({ version: "v1", auth });
}

describe("googleapis media upload wiring", () => {
  it("messages.send -> POST /upload/gmail/v1/users/me/messages/send?uploadType=multipart with a message/rfc822 part", async () => {
    seen.length = 0;
    const res = await gmail().users.messages.send(mediaSendParams(RFC822, "T1"), { ...SEND_MEDIA_OPTS, rootUrl: url });
    expect(res.data).toEqual({ id: "m1", threadId: "t1" });
    expect(seen).toHaveLength(1);
    const [r] = seen;
    expect(r.method).toBe("POST");
    expect(r.url).toMatch(/^\/upload\/gmail\/v1\/users\/me\/messages\/send\?/);
    expect(new URL(r.url!, url).searchParams.get("uploadType")).toBe("multipart");
    expect(r.type).toMatch(/^multipart\/related; boundary=/);
    expect(r.body).toContain("content-type: application/json\r\n\r\n" + JSON.stringify({ threadId: "T1" }));
    expect(r.body).toContain("content-type: message/rfc822\r\n\r\n" + RFC822.toString("utf8"));
  });

  it("drafts.create -> /upload/gmail/v1/users/me/drafts?uploadType=multipart", async () => {
    seen.length = 0;
    const res = await gmail().users.drafts.create(mediaDraftParams(RFC822), { ...SEND_MEDIA_OPTS, rootUrl: url });
    expect(res.data.id).toBe("d1");
    expect(seen).toHaveLength(1);
    expect(seen[0].url).toMatch(/^\/upload\/gmail\/v1\/users\/me\/drafts\?/);
    expect(new URL(seen[0].url!, url).searchParams.get("uploadType")).toBe("multipart");
    expect(seen[0].body).toContain(JSON.stringify({ message: {} }));
    expect(seen[0].body).toContain("content-type: message/rfc822");
  });

  for (const code of [503, 500, 429]) {
    it(`a ${code} on a media send or draft is seen by the server exactly once (NO_RETRY on the wire)`, async () => {
      status = code;
      try {
        seen.length = 0;
        await expect(
          gmail().users.messages.send(mediaSendParams(RFC822, "T1"), { ...SEND_MEDIA_OPTS, rootUrl: url }),
        ).rejects.toMatchObject({ status: code });
        expect(seen).toHaveLength(1);
        seen.length = 0;
        await expect(gmail().users.drafts.create(mediaDraftParams(RFC822), { ...SEND_MEDIA_OPTS, rootUrl: url })).rejects.toMatchObject({
          status: code,
        });
        expect(seen).toHaveLength(1);
      } finally {
        status = 200;
      }
    });
  }

  it("the harness can see a retry: the same call with retries on reaches the server more than once", async () => {
    status = 503;
    try {
      seen.length = 0;
      await expect(
        gmail().users.messages.send(mediaSendParams(RFC822, "T1"), {
          rootUrl: url,
          retryConfig: { retry: 2, retryDelay: 1, httpMethodsToRetry: ["POST"], statusCodesToRetry: [[500, 599]] },
        }),
      ).rejects.toBeTruthy();
      expect(seen.length).toBeGreaterThan(1);
    } finally {
      status = 200;
    }
  });
});
