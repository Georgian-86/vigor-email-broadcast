import type { Pool } from "pg";
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, type AuthUser } from "@/lib/auth/require";
import { withService } from "@/lib/db/server";
import { myOauthMailboxes } from "@/lib/gmail/my-gmail";
import { saveConnection } from "@/lib/gmail/oauth-store";
import { mailboxSignature, senderFor } from "@/lib/template/queries";
import { SignatureFetchError, refreshSignature, setSignatureEnabled, type SignatureDeps } from "@/lib/gmail/signature";
import { closeDb, createMailbox, createUser, resetDb } from "../helpers/db";

const SEND = "https://www.googleapis.com/auth/gmail.send";
const COMPOSE = "https://www.googleapis.com/auth/gmail.compose";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";
const DOMAIN = "vigor.test";
const ENV = {
  GMAIL_TOKEN_ENC_KEY: randomBytes(32).toString("base64"),
  GOOGLE_OAUTH_CLIENT_ID: "cid",
  GOOGLE_OAUTH_CLIENT_SECRET: "csecret",
};
const REFRESH = "1//RT-SECRET-VALUE";
const ACCESS = "ya29.ACCESS-SECRET-VALUE";
const SIG = '<div><b style="color:#222">Maya Rep</b><img src="https://t.test/p.gif"><br><a href="tel:+15551234567">555 123 4567</a></div>';

let pool: Pool;
let rep: AuthUser;
let otherRep: AuthUser;
let admin: AuthUser;
let mailboxId: string;
let otherMailboxId: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];
const sigRow = async (id = mailboxId) =>
  (await q<{ signature_html: string | null; signature_text: string | null; signature_enabled: boolean; signature_synced_at: Date | null; oauth_status: string | null }>(
    "select signature_html, signature_text, signature_enabled, signature_synced_at, oauth_status from mailboxes where id = $1",
    [id],
  ))[0];

function deps(o: { grantedScope?: string; fetchSignature?: SignatureDeps["fetchSignature"] } = {}) {
  const fetchImpl = vi.fn(async () =>
    new Response(JSON.stringify({ access_token: ACCESS, scope: o.grantedScope ?? `openid email ${SEND} ${COMPOSE} ${READONLY}` }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
  );
  const fetchSignature = vi.fn(o.fetchSignature ?? (async () => SIG));
  return { env: ENV, fetchImpl: fetchImpl as unknown as typeof fetch, fetchSignature, _fetch: fetchImpl };
}

async function connect(id: string, email: string, ownerId: string, scopes: string[]) {
  await pool.query("update mailboxes set auth_mode = 'oauth' where id = $1", [id]);
  const ok = await withService((c) => saveConnection(c, id, email, REFRESH, "g-sub", scopes, ownerId, ENV));
  expect(ok).toBe(true);
}

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(closeDb);

beforeEach(async () => {
  await pool.query("truncate events, messages, campaign_contacts, campaigns, contacts, mailboxes cascade");
  await pool.query("delete from private.mailbox_oauth_tokens");
  const repId = await createUser(`maya@${DOMAIN}`);
  rep = { id: repId, email: `maya@${DOMAIN}`, role: "rep" };
  const otherId = await createUser(`sam@${DOMAIN}`);
  otherRep = { id: otherId, email: `sam@${DOMAIN}`, role: "rep" };
  const adminId = await createUser(`root@${DOMAIN}`, "admin");
  admin = { id: adminId, email: `root@${DOMAIN}`, role: "admin" };
  mailboxId = await createMailbox(repId, { email: rep.email });
  otherMailboxId = await createMailbox(otherId, { email: otherRep.email });
  await connect(mailboxId, rep.email, repId, ["openid", "email", SEND, COMPOSE, READONLY]);
});

describe("refreshSignature", () => {
  it("imports, cleans and stores the signature (signature columns only)", async () => {
    const d = deps();
    expect(await refreshSignature(rep, mailboxId, d)).toBe("imported");
    expect(d.fetchSignature).toHaveBeenCalledWith(ACCESS, rep.email);
    const row = await sigRow();
    expect(row.signature_html).toBe('<div><b style="color: #222">Maya Rep</b><br><a href="tel:+15551234567">555 123 4567</a></div>');
    expect(row.signature_text).toBe("Maya Rep\n555 123 4567");
    expect(row.signature_enabled).toBe(false); // importing never switches it on
    expect(row.signature_synced_at).not.toBeNull();
    expect(row.oauth_status).toBe("connected");
  });

  it("Task 12: re-import keeps an allow-listed logo and table layout; other images are still dropped", async () => {
    const logo = "https://ci3.googleusercontent.com/mail-sig/AIorK4zLogo";
    const raw =
      `<table cellpadding="0" cellspacing="0"><tbody><tr><td valign="top"><img src="${logo}" width="96" height="96" alt="Logo">` +
      `<img src="https://cdn.${DOMAIN}/badge.png" width="40"><img src="https://t.test/p.gif"></td>` +
      '<td style="padding: 0 0 0 12px; border-left: 2px solid #f26522">Maya Rep</td></tr></tbody></table>';
    expect(await refreshSignature(rep, mailboxId, deps({ fetchSignature: async () => raw }))).toBe("imported");
    const row = await sigRow();
    expect(row.signature_html).toBe(
      `<table cellpadding="0" cellspacing="0"><tbody><tr><td valign="top"><img src="${logo}" width="96" height="96" alt="Logo">` +
        `<img src="https://cdn.${DOMAIN}/badge.png" width="40"></td>` +
        '<td style="padding: 0 0 0 12px; border-left: 2px solid #f26522">Maya Rep</td></tr></tbody></table>',
    );
    expect(row.signature_text).toBe("Maya Rep");
    // Preview and My Gmail read it back under the same policy (company domain = the mailbox's).
    await setSignatureEnabled(rep, mailboxId, true);
    expect((await mailboxSignature(rep.id, mailboxId))?.html).toBe(row.signature_html);
    expect((await myOauthMailboxes(rep.id))[0].signature.html).toBe(row.signature_html);
  });

  it("a rep cannot refresh another rep's mailbox; an admin can", async () => {
    await expect(refreshSignature(otherRep, mailboxId, deps())).rejects.toBeInstanceOf(ForbiddenError);
    expect((await sigRow()).signature_synced_at).toBeNull();
    expect(await refreshSignature(admin, mailboxId, deps())).toBe("imported");
  });

  it("without gmail.readonly in the stored grant: scope_missing, no network call, still connected", async () => {
    await connect(mailboxId, rep.email, rep.id, ["openid", "email", SEND, COMPOSE]);
    const d = deps();
    expect(await refreshSignature(rep, mailboxId, d)).toBe("scope_missing");
    expect(d._fetch).not.toHaveBeenCalled();
    expect((await sigRow()).oauth_status).toBe("connected");
  });

  it("Google no longer grants readonly: scope_missing, never needs_reconnect", async () => {
    const d = deps({ grantedScope: `openid email ${SEND} ${COMPOSE}` });
    expect(await refreshSignature(rep, mailboxId, d)).toBe("scope_missing");
    expect(d.fetchSignature).not.toHaveBeenCalled();
    expect((await sigRow()).oauth_status).toBe("connected");
  });

  it("a Gmail fetch error is returned as a code; nothing stored, mailbox untouched", async () => {
    const d = deps({ fetchSignature: async () => { throw new SignatureFetchError("gmail_forbidden"); } });
    expect(await refreshSignature(rep, mailboxId, d)).toBe("gmail_forbidden");
    expect(await sigRow()).toMatchObject({ signature_synced_at: null, oauth_status: "connected" });
  });

  it("too large: refused, previous signature kept", async () => {
    await refreshSignature(rep, mailboxId, deps());
    const before = await sigRow();
    const big = `<p>${"a".repeat(11_000)}</p>`;
    expect(await refreshSignature(rep, mailboxId, deps({ fetchSignature: async () => big }))).toBe("too_large");
    expect((await sigRow()).signature_html).toBe(before.signature_html);
  });

  it("an empty Gmail signature clears the stored one and switches it off", async () => {
    await refreshSignature(rep, mailboxId, deps());
    await setSignatureEnabled(rep, mailboxId, true);
    expect(await refreshSignature(rep, mailboxId, deps({ fetchSignature: async () => "" }))).toBe("empty");
    expect(await sigRow()).toMatchObject({ signature_html: null, signature_text: null, signature_enabled: false });
  });

  it("not connected and unknown mailboxes", async () => {
    expect(await refreshSignature(otherRep, otherMailboxId, deps())).toBe("not_connected");
    expect(await refreshSignature(rep, "00000000-0000-4000-8000-000000000000", deps())).toBe("not_found");
  });

  it("events carry no token, address or signature content", async () => {
    await refreshSignature(rep, mailboxId, deps());
    await setSignatureEnabled(rep, mailboxId, true);
    const dump = JSON.stringify(await q("select type, payload from events where type like 'mailbox.signature%'"));
    expect(dump).toContain("mailbox.signature_imported");
    for (const s of [REFRESH, ACCESS, "Maya", "@", "555"]) expect(dump).not.toContain(s);
  });
});

describe("setSignatureEnabled", () => {
  it("owner toggles; only signature_enabled changes", async () => {
    await refreshSignature(rep, mailboxId, deps());
    const before = (await q("select * from mailboxes where id = $1", [mailboxId]))[0];
    expect(await setSignatureEnabled(rep, mailboxId, true)).toBe("ok");
    const after = (await q("select * from mailboxes where id = $1", [mailboxId]))[0];
    expect(after.signature_enabled).toBe(true);
    expect({ ...after, signature_enabled: before.signature_enabled }).toEqual(before);
    expect(await setSignatureEnabled(rep, mailboxId, false)).toBe("ok");
    expect((await sigRow()).signature_enabled).toBe(false);
  });

  it("a rep cannot toggle another rep's mailbox; an admin can", async () => {
    await refreshSignature(rep, mailboxId, deps());
    await expect(setSignatureEnabled(otherRep, mailboxId, true)).rejects.toBeInstanceOf(ForbiddenError);
    expect((await sigRow()).signature_enabled).toBe(false);
    expect(await setSignatureEnabled(admin, mailboxId, true)).toBe("ok");
  });

  it("cannot switch on without an imported signature", async () => {
    expect(await setSignatureEnabled(rep, mailboxId, true)).toBe("no_signature");
    expect((await sigRow()).signature_enabled).toBe(false);
  });

  it("a rep still cannot write mailboxes directly (RLS): signature columns included", async () => {
    const c = await pool.connect();
    try {
      await c.query("begin");
      await c.query("set local role authenticated");
      await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: rep.id, role: "authenticated" })]);
      const r = await c.query("update mailboxes set signature_enabled = true, max_daily = 999 where id = $1", [mailboxId]);
      expect(r.rowCount).toBe(0);
      await c.query("rollback");
    } finally {
      c.release();
    }
  });

  it("the DB refuses signature_html over 10 KB", async () => {
    await expect(pool.query("update mailboxes set signature_html = $2 where id = $1", [mailboxId, "a".repeat(10_241)])).rejects.toThrow(
      /mailboxes_signature_html_size/,
    );
  });
});

describe("reading the signature back", () => {
  it("My Gmail card data: readonly grant, cleaned html, flagged links; nothing secret", async () => {
    const flaggedSig = '<div>Maya <a href="https://evil.example/x">www.vigor.test</a></div>';
    await refreshSignature(rep, mailboxId, deps({ fetchSignature: async () => flaggedSig }));
    const [m] = await myOauthMailboxes(rep.id);
    expect(m.canImportSignature).toBe(true);
    expect(m.signature.html).toBe('<div>Maya <a href="https://evil.example/x">www.vigor.test</a></div>');
    expect(m.signature.flagged).toEqual([{ text: "www.vigor.test", href: "https://evil.example/x" }]);
    expect(m.signature.enabled).toBe(false);
    expect(JSON.stringify(m)).not.toMatch(/RT-SECRET|refresh_token|scopes/);

    await connect(mailboxId, rep.email, rep.id, ["openid", "email", SEND, COMPOSE]);
    expect((await myOauthMailboxes(rep.id))[0].canImportSignature).toBe(false);
  });

  it("template preview gets the signature only while enabled", async () => {
    await refreshSignature(rep, mailboxId, deps());
    expect((await senderFor(rep.id)).signature).toBeNull();
    expect(await mailboxSignature(rep.id, mailboxId)).toBeNull();
    await setSignatureEnabled(rep, mailboxId, true);
    const sig = (await senderFor(rep.id)).signature;
    expect(sig?.text).toBe("Maya Rep\n555 123 4567");
    expect(sig?.html).toContain("<b");
    expect(await mailboxSignature(rep.id, mailboxId)).toEqual(sig);
    // Another rep cannot read it (RLS).
    expect(await mailboxSignature(otherRep.id, mailboxId)).toBeNull();
  });
});
