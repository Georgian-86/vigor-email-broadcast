import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const currentUser = vi.fn();
const completeConnect = vi.fn();
const disconnectMailbox = vi.fn();
const query = vi.fn();

vi.mock("@/lib/auth/require", () => ({
  currentUser: () => currentUser(),
  ForbiddenError: class ForbiddenError extends Error {},
}));
vi.mock("@/lib/db/server", () => ({ withService: (fn: (c: unknown) => unknown) => fn({ query }) }));
vi.mock("@/lib/gmail/oauth-store", () => ({ disconnectMailbox: (...a: unknown[]) => disconnectMailbox(...a) }));
vi.mock("@/lib/gmail/connect", async (orig) => ({
  ...(await orig<typeof import("@/lib/gmail/connect")>()),
  completeConnect: (...a: unknown[]) => completeConnect(...a),
}));

import { POST as connect } from "@/app/api/gmail/connect/route";
import { GET as callback } from "@/app/api/gmail/callback/route";
import { POST as disconnect } from "@/app/api/gmail/disconnect/route";

const BASE = "https://app.test";
const ENVV = {
  APP_BASE_URL: BASE,
  GOOGLE_OAUTH_CLIENT_ID: "cid",
  ALLOWED_DOMAIN: "vigor.test",
};
const saved: Record<string, string | undefined> = {};
const user = { id: "00000000-0000-4000-8000-000000000001", email: "maya@vigor.test", role: "rep" };
const post = (path: string, origin?: string, body?: FormData) =>
  new NextRequest(`${BASE}${path}`, { method: "POST", headers: origin ? { origin } : {}, body });
const setCookie = (res: Response) => res.headers.get("set-cookie") ?? "";

beforeEach(() => {
  for (const [k, v] of Object.entries(ENVV)) {
    saved[k] = process.env[k];
    process.env[k] = v;
  }
  vi.clearAllMocks();
  currentUser.mockResolvedValue(user);
});
afterEach(() => {
  for (const k of Object.keys(ENVV)) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

describe("connect route", () => {
  it("403 on a missing or foreign Origin, before any session or DB work", async () => {
    for (const o of [undefined, "https://evil.test"]) {
      expect((await connect(post("/api/gmail/connect", o))).status).toBe(403);
    }
    expect(currentUser).not.toHaveBeenCalled();
    expect(query).not.toHaveBeenCalled();
  });

  it("sets the __Host- state cookie with HttpOnly, Secure, SameSite=Lax, Path=/, Max-Age=600 and redirects to Google", async () => {
    query.mockResolvedValue({ rowCount: 1 });
    const res = await connect(post("/api/gmail/connect", BASE));
    expect(res.status).toBe(303);
    const loc = new URL(res.headers.get("location")!);
    expect(loc.origin).toBe("https://accounts.google.com");
    expect(loc.searchParams.get("redirect_uri")).toBe(`${BASE}/api/gmail/callback`);
    const c = setCookie(res);
    expect(c).toMatch(/^__Host-gmail_oauth=/);
    for (const attr of ["HttpOnly", "Secure", "SameSite=lax", "Path=/", "Max-Age=600"]) {
      expect(c.toLowerCase()).toContain(attr.toLowerCase());
    }
    expect(c.toLowerCase()).not.toContain("domain=");
  });

  it("no owned mailbox → /?gmail=no_mailbox, no cookie", async () => {
    query.mockResolvedValue({ rowCount: 0 });
    const res = await connect(post("/api/gmail/connect", BASE));
    expect(res.headers.get("location")).toBe(`${BASE}/?gmail=no_mailbox`);
    expect(setCookie(res)).toBe("");
  });
});

describe("connect route: DWD mailboxes", () => {
  it("only an auth_mode='oauth' mailbox is eligible; a DWD one is no_mailbox with no cookie", async () => {
    query.mockResolvedValue({ rowCount: 0 }); // what the DB returns for a DWD mailbox under the filter
    const res = await connect(post("/api/gmail/connect", BASE));
    expect(res.headers.get("location")).toBe(`${BASE}/?gmail=no_mailbox`);
    expect(setCookie(res)).toBe("");
    expect(String(query.mock.calls[0][0])).toMatch(/auth_mode = 'oauth'/);
  });
});

describe("disconnect route", () => {
  const form = (id: string) => {
    const f = new FormData();
    f.set("mailboxId", id);
    return f;
  };
  it("403 on a bad Origin and never disconnects", async () => {
    const res = await disconnect(post("/api/gmail/disconnect", "https://evil.test", form(user.id)));
    expect(res.status).toBe(403);
    expect(disconnectMailbox).not.toHaveBeenCalled();
  });
  it("maps the store result to the fixed vocabulary", async () => {
    disconnectMailbox.mockResolvedValue("not_connected");
    const res = await disconnect(post("/api/gmail/disconnect", BASE, form(user.id)));
    expect(res.headers.get("location")).toBe(`${BASE}/?gmail=not_connected`);
  });
});

describe("callback route", () => {
  const req = () => new NextRequest(`${BASE}/api/gmail/callback?code=C&state=S`);
  const cleared = (res: Response) => {
    const c = setCookie(res).toLowerCase();
    expect(c).toContain("__host-gmail_oauth=;");
    expect(c).toContain("max-age=0");
  };

  it("unauthenticated: redirects to /login and clears the cookie", async () => {
    currentUser.mockResolvedValue(null);
    const res = await callback(req());
    expect(res.headers.get("location")).toBe(`${BASE}/login`);
    cleared(res);
    expect(completeConnect).not.toHaveBeenCalled();
  });

  it("an exception (even from the session lookup) still clears the cookie and reports 'config'", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      currentUser.mockRejectedValue(new Error("db down: maya@vigor.test"));
      const res = await callback(req());
      expect(res.headers.get("location")).toBe(`${BASE}/?gmail=config`);
      cleared(res);
      expect(JSON.stringify(log.mock.calls)).not.toContain("maya@");
    } finally {
      log.mockRestore();
    }
  });

  it("redirects to the fixed result and clears the cookie on success", async () => {
    completeConnect.mockResolvedValue("connected");
    const res = await callback(req());
    expect(res.headers.get("location")).toBe(`${BASE}/?gmail=connected`);
    cleared(res);
  });

  it("fails closed with 500 (cookie cleared) when APP_BASE_URL is unset", async () => {
    delete process.env.APP_BASE_URL;
    const res = await callback(req());
    expect(res.status).toBe(500);
    cleared(res);
  });
});
