import type { Pool } from "pg";
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "@/lib/auth/require";
import { GmailAuthError, GmailConfigError } from "@/lib/gmail/client";
import { COOKIE_NAME, COOKIE_MAX_AGE_S, completeConnect, encodeCookie, sameOriginPost, type ConnectDeps } from "@/lib/gmail/connect";
import { disconnectMailbox, loadAuths, saveConnection } from "@/lib/gmail/oauth-store";
import { decryptToken, tokenAad } from "@/lib/gmail/token-crypto";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

const SEND = "https://www.googleapis.com/auth/gmail.send";
const COMPOSE = "https://www.googleapis.com/auth/gmail.compose";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
const ACCESS = "ya29.ACCESS-SECRET-VALUE";
const DOMAIN = "vigor.test";
const ENV = {
  ALLOWED_DOMAIN: DOMAIN,
  APP_BASE_URL: "https://app.test",
  GMAIL_TOKEN_ENC_KEY: randomBytes(32).toString("base64"),
};
const NOW = new Date("2026-06-01T12:00:00Z");
const REFRESH = "1//RT-SECRET-VALUE";
const CODE = "4/CODE-SECRET-VALUE";
const IDTOK = "IDTOKEN-SECRET-VALUE";

let pool: Pool;
let repId: string;
let rep: AuthUser;
let admin: AuthUser;
let otherRep: AuthUser;
let mailboxId: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

const cookieFor = (over: Partial<{ state: string; code_verifier: string; uid: string; iat: number }> = {}) =>
  encodeCookie({ state: "STATE1", code_verifier: "VER1", uid: rep.id, iat: NOW.getTime(), ...over });

interface Over {
  claims?: Partial<{ sub: string; email: string | undefined; emailVerified: boolean; hd: string | undefined }>;
  tokens?: Partial<{ refreshToken: string | undefined; scopes: string[] }>;
  importSignature?: ConnectDeps["importSignature"];
}
function deps(o: Over = {}): ConnectDeps & { exchange: ReturnType<typeof vi.fn> } {
  const exchange = vi.fn(async () => ({
    idToken: IDTOK,
    accessToken: ACCESS,
    refreshToken: "refreshToken" in (o.tokens ?? {}) ? o.tokens!.refreshToken : REFRESH,
    scopes: o.tokens?.scopes ?? ["openid", "email", SEND, COMPOSE],
  }));
  return {
    exchange,
    verifyIdToken: async () => ({
      sub: "g-sub-1",
      email: rep.email,
      emailVerified: true,
      hd: DOMAIN,
      ...o.claims,
    }),
    now: () => NOW,
    env: ENV,
    importSignature: o.importSignature,
  };
}
const params = (over: Record<string, string | null | undefined> = {}) => ({
  code: CODE,
  state: "STATE1",
  cookie: cookieFor(),
  ...over,
});
const tokenRows = () => q<{ mailbox_id: string; refresh_token_enc: string }>("select * from private.mailbox_oauth_tokens");
const mailbox = async () =>
  (await q<Record<string, unknown>>("select auth_mode, oauth_status, oauth_error, oauth_connected_at, warmup_started_on::text as w from mailboxes where id = $1", [mailboxId]))[0];

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(closeDb);

beforeEach(async () => {
  await pool.query("truncate events, messages, campaign_contacts, campaigns, contacts, mailboxes cascade");
  await pool.query("delete from private.mailbox_oauth_tokens");
  repId = await createUser(`maya@${DOMAIN}`);
  rep = { id: repId, email: `maya@${DOMAIN}`, role: "rep" };
  const adminId = await createUser(`root@${DOMAIN}`, "admin");
  admin = { id: adminId, email: `root@${DOMAIN}`, role: "admin" };
  const otherId = await createUser(`sam@${DOMAIN}`);
  otherRep = { id: otherId, email: `sam@${DOMAIN}`, role: "rep" };
  mailboxId = await createMailbox(repId, { email: rep.email, status: "warming" });
  await pool.query("update mailboxes set auth_mode = 'oauth' where id = $1", [mailboxId]);
});

describe("completeConnect", () => {
  it("state mismatch → 'state', nothing stored", async () => {
    const d = deps();
    expect(await completeConnect(rep, params({ state: "OTHER" }), d)).toBe("state");
    expect(d.exchange).not.toHaveBeenCalled();
    expect(await tokenRows()).toHaveLength(0);
  });

  it("missing/expired cookie → 'state'", async () => {
    expect(await completeConnect(rep, params({ cookie: undefined }), deps())).toBe("state");
    expect(await completeConnect(rep, params({ cookie: "garbage" }), deps())).toBe("state");
    const old = cookieFor({ iat: NOW.getTime() - (COOKIE_MAX_AGE_S + 1) * 1000 });
    expect(await completeConnect(rep, params({ cookie: old }), deps())).toBe("state");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("cookie uid ≠ session uid → 'state'", async () => {
    expect(await completeConnect(rep, params({ cookie: cookieFor({ uid: otherRep.id }) }), deps())).toBe("state");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("Google error=access_denied → 'denied'", async () => {
    const d = deps();
    expect(await completeConnect(rep, params({ code: undefined, error: "access_denied" }), d)).toBe("denied");
    expect(d.exchange).not.toHaveBeenCalled();
    expect(await tokenRows()).toHaveLength(0);
  });

  it("id_token hd other domain → not_allowed_domain", async () => {
    expect(await completeConnect(rep, params(), deps({ claims: { hd: "evil.test" } }))).toBe("not_allowed_domain");
    expect(await completeConnect(rep, params(), deps({ claims: { hd: undefined } }))).toBe("not_allowed_domain");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("email_verified false → email_mismatch", async () => {
    expect(await completeConnect(rep, params(), deps({ claims: { emailVerified: false } }))).toBe("email_mismatch");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("id_token email ≠ session email → email_mismatch", async () => {
    expect(await completeConnect(rep, params(), deps({ claims: { email: otherRep.email } }))).toBe("email_mismatch");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("no admin-registered mailbox for that email → no_mailbox", async () => {
    await pool.query("delete from mailboxes where id = $1", [mailboxId]);
    expect(await completeConnect(rep, params(), deps())).toBe("no_mailbox");
    expect(await q("select 1 from mailboxes")).toHaveLength(0); // connecting never creates a row
  });

  it("mailbox owned by someone else → no_mailbox", async () => {
    await pool.query("update mailboxes set owner_id = $2 where id = $1", [mailboxId, otherRep.id]);
    expect(await completeConnect(rep, params(), deps())).toBe("no_mailbox");
    expect(await tokenRows()).toHaveLength(0);
  });

  it.each([
    ["gmail.send", ["openid", "email", COMPOSE]],
    ["gmail.compose", ["openid", "email", SEND]],
    ["both Gmail scopes", ["openid", "email"]],
  ])("granted scope lacks %s → scope_missing, nothing stored", async (_n, scopes) => {
    expect(await completeConnect(rep, params(), deps({ tokens: { scopes } }))).toBe("scope_missing");
    expect(await tokenRows()).toHaveLength(0);
    expect((await mailbox()).oauth_status).toBeNull();
  });

  it("connect succeeds without gmail.readonly and does not try to import the signature", async () => {
    const importSignature = vi.fn(async () => undefined);
    expect(await completeConnect(rep, params(), deps({ importSignature, tokens: { scopes: ["openid", "email", SEND, COMPOSE] } }))).toBe("connected");
    expect(importSignature).not.toHaveBeenCalled();
    expect((await mailbox()).oauth_status).toBe("connected");
  });

  it("with gmail.readonly granted, the signature is imported at connect with the exchange's access token", async () => {
    const importSignature = vi.fn(async () => undefined);
    const scopes = ["openid", "email", SEND, COMPOSE, READONLY];
    expect(await completeConnect(rep, params(), deps({ importSignature, tokens: { scopes } }))).toBe("connected");
    expect(importSignature).toHaveBeenCalledWith(mailboxId, rep.email, ACCESS, rep.id);
  });

  it("a failing signature import never breaks connect", async () => {
    const importSignature = vi.fn(async () => {
      throw new Error("boom");
    });
    const scopes = ["openid", "email", SEND, COMPOSE, READONLY];
    expect(await completeConnect(rep, params(), deps({ importSignature, tokens: { scopes } }))).toBe("connected");
    expect((await mailbox()).oauth_status).toBe("connected");
    expect(await tokenRows()).toHaveLength(1);
  });

  it("the real importer stores the cleaned signature at connect; a fetch failure stores nothing", async () => {
    const { importSignatureAtConnect } = await import("@/lib/gmail/signature");
    const scopes = ["openid", "email", SEND, COMPOSE, READONLY];
    const ok = deps({
      tokens: { scopes },
      importSignature: (id, email, at, actor) =>
        importSignatureAtConnect(id, email, at, actor, { fetchSignature: async () => '<div>Maya<img src="https://x.test/p.gif"></div>' }),
    });
    expect(await completeConnect(rep, params(), ok)).toBe("connected");
    const row = (await q<{ signature_html: string; signature_text: string; signature_enabled: boolean; signature_synced_at: Date | null }>(
      "select signature_html, signature_text, signature_enabled, signature_synced_at from mailboxes where id = $1",
      [mailboxId],
    ))[0];
    expect(row).toMatchObject({ signature_html: "<div>Maya</div>", signature_text: "Maya", signature_enabled: false });
    expect(row.signature_synced_at).not.toBeNull();

    await pool.query("update mailboxes set signature_html = null, signature_text = null, signature_synced_at = null where id = $1", [mailboxId]);
    const { SignatureFetchError } = await import("@/lib/gmail/signature");
    const bad = deps({
      tokens: { scopes },
      importSignature: (id, email, at, actor) =>
        importSignatureAtConnect(id, email, at, actor, {
          fetchSignature: async () => {
            throw new SignatureFetchError("gmail_forbidden");
          },
        }),
    });
    expect(await completeConnect(rep, params(), bad)).toBe("connected");
    expect((await q("select 1 from mailboxes where id = $1 and signature_synced_at is null", [mailboxId]))).toHaveLength(1);
  });

  it("no refresh_token → no_refresh_token", async () => {
    expect(await completeConnect(rep, params(), deps({ tokens: { refreshToken: undefined } }))).toBe("no_refresh_token");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("a verification or exchange failure is 'denied'; an unset key is 'config'; nothing stored", async () => {
    const d = deps();
    d.verifyIdToken = async () => { throw new Error("bad signature"); };
    expect(await completeConnect(rep, params(), d)).toBe("denied");
    expect(await completeConnect(rep, params(), { ...deps(), env: { ...ENV, GMAIL_TOKEN_ENC_KEY: undefined } })).toBe("config");
    const e = deps();
    e.exchange.mockRejectedValue(new GmailConfigError("x"));
    expect(await completeConnect(rep, params(), e)).toBe("config");
    expect(await tokenRows()).toHaveLength(0);
    expect((await mailbox()).oauth_status).toBeNull();
  });

  it("only an invalid_grant exchange failure is 'denied'; other OAuth errors are 'config'", async () => {
    for (const [code, want] of [["invalid_grant", "denied"], ["invalid_client", "config"], ["redirect_uri_mismatch", "config"], ["token_endpoint", "config"]] as const) {
      const d = deps();
      d.exchange.mockRejectedValue(new GmailAuthError(code));
      const err = vi.spyOn(console, "error").mockImplementation(() => {});
      try {
        expect(await completeConnect(rep, params(), d)).toBe(want);
        const logged = JSON.stringify(err.mock.calls);
        expect(logged).not.toContain(CODE);
        if (want === "config") expect(err.mock.calls[0][1]).toEqual({ name: "GmailAuthError", code });
      } finally {
        err.mockRestore();
      }
    }
    expect(await tokenRows()).toHaveLength(0);
  });

  it("owner changed between the check and the save → nothing stored", async () => {
    await pool.query("update mailboxes set owner_id = $2 where id = $1", [mailboxId, otherRep.id]);
    const saved = await withSvc((c) => saveConnection(c, mailboxId, rep.email, REFRESH, "g", ["openid", SEND], rep.id, ENV));
    expect(saved).toBe(false);
    expect(await tokenRows()).toHaveLength(0);
    expect((await mailbox()).oauth_status).toBeNull();
    expect(await q("select 1 from events where type = 'mailbox.gmail_connected'")).toHaveLength(0);
  });

  it("success stores ciphertext ≠ plaintext and decrypts with aad", async () => {
    expect(await completeConnect(rep, params(), deps())).toBe("connected");
    const [row] = await q<{ refresh_token_enc: string; google_sub: string; scopes: string[]; connected_by: string }>(
      "select * from private.mailbox_oauth_tokens where mailbox_id = $1",
      [mailboxId],
    );
    expect(row.refresh_token_enc).not.toContain(REFRESH);
    expect(row.refresh_token_enc).not.toBe(REFRESH);
    expect(decryptToken(row.refresh_token_enc, tokenAad(mailboxId, rep.email), ENV)).toBe(REFRESH);
    expect(() => decryptToken(row.refresh_token_enc, tokenAad(mailboxId, "x@vigor.test"), ENV)).toThrow();
    expect(row).toMatchObject({ google_sub: "g-sub-1", scopes: ["openid", "email", SEND, COMPOSE], connected_by: repId });
    expect(await mailbox()).toMatchObject({ auth_mode: "oauth", oauth_status: "connected", oauth_error: null });
    // The engine's loader sees it as connected.
    const auth = (await loadAuthsViaService()).get(rep.email);
    expect(auth).toMatchObject({ mode: "oauth", status: "connected", mailboxId, scopes: ["openid", "email", SEND, COMPOSE] });
  });

  it("a DWD mailbox cannot be connected by its owner: no_mailbox, nothing stored", async () => {
    await pool.query("update mailboxes set auth_mode = 'dwd' where id = $1", [mailboxId]);
    expect(await completeConnect(rep, params(), deps())).toBe("no_mailbox");
    expect((await mailbox()).auth_mode).toBe("dwd");
    expect(await q("select 1 from private.mailbox_oauth_tokens")).toHaveLength(0);
  });

  it("first connect resets warmup_started_on to today; reconnect after a sent message does not", async () => {
    await pool.query("update mailboxes set warmup_started_on = '2020-01-01' where id = $1", [mailboxId]);
    await completeConnect(rep, params(), deps());
    const today = (await q<{ d: string }>("select (now() at time zone 'UTC')::date::text as d"))[0].d;
    expect((await mailbox()).w).toBe(today);

    const s = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [s.messageId]);
    await pool.query("update mailboxes set warmup_started_on = '2020-01-01' where id = $1", [mailboxId]);
    await completeConnect(rep, params(), deps());
    expect((await mailbox()).w).toBe("2020-01-01");
  });

  it("first connect with prior sends (e.g. switched from DWD) and active mailboxes never touch warm-up", async () => {
    await pool.query("update mailboxes set status = 'active', warmup_started_on = '2020-01-01' where id = $1", [mailboxId]);
    await completeConnect(rep, params(), deps());
    expect((await mailbox()).w).toBe("2020-01-01");
  });

  it("reconnect (token row exists) with no sends does not reset warm-up", async () => {
    await completeConnect(rep, params(), deps());
    await pool.query("update mailboxes set warmup_started_on = '2020-01-01' where id = $1", [mailboxId]);
    expect(await q("select 1 from messages")).toHaveLength(0);
    await completeConnect(rep, params(), deps());
    expect((await mailbox()).w).toBe("2020-01-01");
  });

  it("connect after a disconnect, when the mailbox has sends, does not reset warm-up", async () => {
    await completeConnect(rep, params(), deps());
    const s = await createCampaignWithMessage({ ownerId: repId, mailboxId });
    await pool.query("update messages set status = 'sent', sent_at = now() where id = $1", [s.messageId]);
    await disconnectMailbox(rep, mailboxId, { env: ENV, revoke: async () => undefined });
    await pool.query("update mailboxes set warmup_started_on = '2020-01-01' where id = $1", [mailboxId]);
    await completeConnect(rep, params(), deps());
    expect((await mailbox()).w).toBe("2020-01-01");
  });

  it("reconnect clears needs_reconnect", async () => {
    await completeConnect(rep, params(), deps());
    await pool.query("update mailboxes set oauth_status = 'needs_reconnect', oauth_error = 'invalid_grant' where id = $1", [mailboxId]);
    const before = (await q<{ updated_at: Date }>("select updated_at from private.mailbox_oauth_tokens"))[0].updated_at;
    await new Promise((r) => setTimeout(r, 15));
    expect(await completeConnect(rep, params(), deps({ tokens: { refreshToken: "1//NEW" } }))).toBe("connected");
    expect(await mailbox()).toMatchObject({ oauth_status: "connected", oauth_error: null });
    const [row] = await tokenRows();
    expect(decryptToken(row.refresh_token_enc, tokenAad(mailboxId, rep.email), ENV)).toBe("1//NEW");
    const after = (await q<{ updated_at: Date }>("select updated_at from private.mailbox_oauth_tokens"))[0].updated_at;
    expect(after.getTime()).toBeGreaterThan(before.getTime());
  });
});

async function withSvc<T>(fn: (c: import("pg").PoolClient) => Promise<T>) {
  const { withService } = await import("@/lib/db/server");
  return withService(fn);
}

async function loadAuthsViaService() {
  const { withService } = await import("@/lib/db/server");
  return withService((c) => loadAuths(c));
}

describe("disconnectMailbox", () => {
  const connect = async () => {
    await completeConnect(rep, params(), deps());
  };

  it("deletes token, oauth_status null, revoke called with the plaintext token", async () => {
    await connect();
    const revoke = vi.fn(async () => undefined);
    expect(await disconnectMailbox(rep, mailboxId, { env: ENV, revoke })).toBe("disconnected");
    expect(revoke).toHaveBeenCalledWith(REFRESH);
    expect(await tokenRows()).toHaveLength(0);
    expect(await mailbox()).toMatchObject({ oauth_status: null, oauth_error: null, oauth_connected_at: null });
  });

  it("revoke failure still deletes", async () => {
    await connect();
    const revoke = vi.fn(async () => { throw new Error("network"); });
    expect(await disconnectMailbox(rep, mailboxId, { env: ENV, revoke })).toBe("disconnected");
    expect(await tokenRows()).toHaveLength(0);
    expect((await mailbox()).oauth_status).toBeNull();
  });

  it("an undecryptable token (key changed) is still deleted, nothing revoked", async () => {
    await connect();
    const revoke = vi.fn(async () => undefined);
    await disconnectMailbox(rep, mailboxId, { env: { ...ENV, GMAIL_TOKEN_ENC_KEY: randomBytes(32).toString("base64") }, revoke });
    expect(revoke).not.toHaveBeenCalled();
    expect(await tokenRows()).toHaveLength(0);
  });

  it("rep cannot disconnect another rep's mailbox; admin can", async () => {
    await connect();
    const revoke = vi.fn(async () => undefined);
    await expect(disconnectMailbox(otherRep, mailboxId, { env: ENV, revoke })).rejects.toMatchObject({ name: "ForbiddenError" });
    expect(await tokenRows()).toHaveLength(1);
    expect(revoke).not.toHaveBeenCalled();
    expect(await disconnectMailbox(admin, mailboxId, { env: ENV, revoke })).toBe("disconnected");
    expect(await tokenRows()).toHaveLength(0);
  });

  it("a mailbox that was never connected: 'not_connected', no audit, nothing changed", async () => {
    await pool.query("update mailboxes set auth_mode = 'dwd' where id = $1", [mailboxId]);
    expect(await disconnectMailbox(rep, mailboxId, { env: ENV, revoke: vi.fn() })).toBe("not_connected");
    expect(await q("select 1 from events where type = 'mailbox.gmail_disconnected'")).toHaveLength(0);
  });

  it("unknown mailbox → not_found", async () => {
    expect(await disconnectMailbox(rep, "00000000-0000-4000-8000-000000000000", { env: ENV })).toBe("not_found");
  });
});

describe("audit trail", () => {
  it("no events payload contains token, code or address", async () => {
    await completeConnect(rep, params(), deps());
    await disconnectMailbox(rep, mailboxId, { env: ENV, revoke: async () => undefined });
    const ev = await q<{ type: string; entity_id: string; payload: unknown }>("select type, entity_id, payload from events");
    const types = ev.map((e) => e.type);
    expect(types).toContain("mailbox.gmail_connected");
    expect(types).toContain("mailbox.gmail_disconnected");
    const dump = JSON.stringify(ev);
    for (const secret of [REFRESH, CODE, IDTOK, ACCESS, rep.email, "STATE1", "VER1", "g-sub-1"]) expect(dump).not.toContain(secret);
    expect(dump).not.toContain("@");
  });
});

describe("tokens stay invisible", () => {
  it("authenticated and anon cannot read schema private", async () => {
    await completeConnect(rep, params(), deps());
    for (const role of ["authenticated", "anon"]) {
      const c = await pool.connect();
      try {
        await c.query("begin");
        await c.query(`set local role ${role}`);
        await expect(c.query("select refresh_token_enc from private.mailbox_oauth_tokens")).rejects.toThrow(/permission denied/);
      } finally {
        await c.query("rollback");
        c.release();
      }
    }
  });
});

describe("sameOriginPost", () => {
  it("accepts only the APP_BASE_URL origin", () => {
    expect(sameOriginPost("https://app.test", ENV)).toBe(true);
    expect(sameOriginPost("https://evil.test", ENV)).toBe(false);
    expect(sameOriginPost(null, ENV)).toBe(false);
    expect(sameOriginPost("https://app.test", { ...ENV, APP_BASE_URL: undefined })).toBe(false);
  });
  it("cookie name is host-prefixed", () => expect(COOKIE_NAME.startsWith("__Host-")).toBe(true));
});
