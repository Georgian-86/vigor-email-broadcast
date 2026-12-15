import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "@/lib/auth/require";
import { ForbiddenError } from "@/lib/auth/require";
import type { Sender } from "@/lib/gmail/client";
import { GmailAuthError } from "@/lib/gmail/client";
import { AdminValidationError, addMailbox, changeMailboxAuthMode, testMailbox } from "@/lib/admin/mailboxes";
import {
  MAX_CSV_BYTES,
  addSuppression,
  bulkAddSuppressions,
  removeSuppression,
} from "@/lib/admin/suppressions";
import { closeDb, createUser, resetDb } from "../helpers/db";
import { NO_MEDIA } from "../helpers/sender";

const ENV = {
  ALLOWED_DOMAIN: "vigor.test",
  APP_BASE_URL: "https://test.invalid",
  UNSUBSCRIBE_SECRET: "u".repeat(32),
  SENDING_ENABLED: "false",
};

let pool: Pool;
let admin: AuthUser;
let rep: AuthUser;
let ownerId: string;

const q = async <T = Record<string, unknown>>(sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as T[];

const mailboxInput = (over: Partial<Parameters<typeof addMailbox>[1]> = {}) => ({
  email: "maya@vigor.test",
  ownerId,
  status: "warming" as const,
  warmupStartedOn: "2026-12-01",
  maxDaily: 100,
  // Most tests exercise the delegation path; the default (oauth) has its own test.
  authMode: "dwd" as const,
  ...over,
});

beforeAll(async () => {
  pool = await resetDb();
});
afterAll(closeDb);
beforeEach(async () => {
  await pool.query("truncate events, suppressions, mailboxes, contacts restart identity cascade");
  await pool.query("delete from profiles");
  await pool.query("delete from auth.users");
  const adminId = await createUser("boss@vigor.test", "admin");
  const repId = await createUser("rep@vigor.test", "rep");
  ownerId = await createUser("maya@vigor.test", "rep");
  admin = { id: adminId, email: "boss@vigor.test", role: "admin" };
  rep = { id: repId, email: "rep@vigor.test", role: "rep" };
});

describe("admin only", () => {
  it("rejects a rep on every mailbox and suppression action with a 403", async () => {
    const mb = (await addMailbox(admin, mailboxInput(), ENV)).id;
    const sup = (await addSuppression(admin, { kind: "domain", value: "acme.com", reason: "client" })).id;
    const calls = [
      () => addMailbox(rep, mailboxInput({ email: "x@vigor.test" }), ENV),
      () => testMailbox(rep, mb, { env: ENV }),
      () => changeMailboxAuthMode(rep, mb, "oauth"),
      () => addSuppression(rep, { kind: "email", value: "a@b.com", reason: "manual" }),
      () => bulkAddSuppressions(rep, "a.com\nb.com", "manual"),
      () => removeSuppression(rep, sup!),
    ];
    for (const call of calls) {
      const err = await call().catch((e) => e);
      expect(err).toBeInstanceOf(ForbiddenError);
      expect((err as ForbiddenError).status).toBe(403);
    }
    expect(await q("select 1 from suppressions")).toHaveLength(1);
    expect(await q("select 1 from mailboxes")).toHaveLength(1);
  });
});

describe("addMailbox", () => {
  it("defaults authMode to oauth (Task 11), stores dwd when asked and rejects anything else", async () => {
    const dflt = await addMailbox(admin, mailboxInput({ email: "a@vigor.test", authMode: undefined }), ENV);
    const dwd = await addMailbox(admin, mailboxInput({ email: "b@vigor.test", authMode: "dwd" }), ENV);
    const rows = await q<{ id: string; auth_mode: string; oauth_status: string | null }>(
      "select id, auth_mode, oauth_status from mailboxes",
    );
    expect(rows.find((r) => r.id === dflt.id)).toMatchObject({ auth_mode: "oauth", oauth_status: null });
    expect(rows.find((r) => r.id === dwd.id)).toMatchObject({ auth_mode: "dwd", oauth_status: null });
    const bad = await addMailbox(admin, mailboxInput({ email: "c@vigor.test", authMode: "x" as never }), ENV).catch((e) => e);
    expect(bad).toBeInstanceOf(AdminValidationError);
    expect(Object.keys(bad.errors)).toEqual(["authMode"]);
  });

  it("creates the mailbox and audits it without the address", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const [row] = await q<{ email: string; status: string; max_daily: number; warmup_started_on: string }>(
      "select email, status, max_daily, warmup_started_on::text from mailboxes where id = $1",
      [id],
    );
    expect(row).toMatchObject({ email: "maya@vigor.test", status: "warming", max_daily: 100, warmup_started_on: "2026-12-01" });
    const ev = await q<{ payload: object; actor_id: string }>("select payload, actor_id from events where type = 'mailbox.added'");
    expect(ev).toHaveLength(1);
    expect(ev[0].actor_id).toBe(admin.id);
    expect(JSON.stringify(ev[0].payload)).not.toContain("@");
  });

  it("normalises the address", async () => {
    await addMailbox(admin, mailboxInput({ email: "  Maya@Vigor.Test " }), ENV);
    expect((await q<{ email: string }>("select email from mailboxes"))[0].email).toBe("maya@vigor.test");
  });

  it("rejects maxDaily above 100 (and below 1) as a validation error", async () => {
    for (const maxDaily of [120, 0, 12.5]) {
      const err = await addMailbox(admin, mailboxInput({ maxDaily }), ENV).catch((e) => e);
      expect(err).toBeInstanceOf(AdminValidationError);
      expect((err as AdminValidationError).errors.maxDaily).toBeTruthy();
    }
    expect(await q("select 1 from mailboxes")).toHaveLength(0);
  });

  it("rejects an address outside ALLOWED_DOMAIN", async () => {
    for (const email of ["maya@gmail.com", "maya@sub.vigor.test", "maya@vigor.test.evil.com", "not-an-email"]) {
      const err = await addMailbox(admin, mailboxInput({ email }), ENV).catch((e) => e);
      expect(err).toBeInstanceOf(AdminValidationError);
      expect((err as AdminValidationError).errors.email).toBeTruthy();
    }
    expect(await q("select 1 from mailboxes")).toHaveLength(0);
  });

  it("rejects a duplicate address and an unknown owner with field errors", async () => {
    await addMailbox(admin, mailboxInput(), ENV);
    const dup = await addMailbox(admin, mailboxInput(), ENV).catch((e) => e);
    expect(dup).toBeInstanceOf(AdminValidationError);
    expect(dup.errors.email).toMatch(/already/i);
    const owner = await addMailbox(
      admin,
      mailboxInput({ email: "z@vigor.test", ownerId: "00000000-0000-0000-0000-000000000000" }),
      ENV,
    ).catch((e) => e);
    expect(owner).toBeInstanceOf(AdminValidationError);
    expect(owner.errors.ownerId).toBeTruthy();
  });
});

describe("changeMailboxAuthMode (Task 11)", () => {
  const authOf = async (id: string) =>
    (await q<{ auth_mode: string; oauth_status: string | null; status: string; max_daily: number }>(
      "select auth_mode, oauth_status, status, max_daily from mailboxes where id = $1",
      [id],
    ))[0];
  const connect = async (id: string) => {
    await pool.query("update mailboxes set oauth_status = 'connected', oauth_connected_at = now() where id = $1", [id]);
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 'sub', 'v1.x.y.z', array['openid'], $2)`,
      [id, ownerId],
    );
  };

  it("switches dwd -> oauth, changes nothing else and audits without the address", async () => {
    const { id } = await addMailbox(admin, mailboxInput({ authMode: "dwd", maxDaily: 40 }), ENV);
    expect(await changeMailboxAuthMode(admin, id, "oauth")).toBe("changed");
    expect(await authOf(id)).toEqual({ auth_mode: "oauth", oauth_status: null, status: "warming", max_daily: 40 });
    const ev = await q<{ entity_id: string; actor_id: string; payload: Record<string, unknown> }>(
      "select entity_id, actor_id, payload from events where type = 'mailbox.auth_mode_changed'",
    );
    expect(ev).toEqual([{ entity_id: id, actor_id: admin.id, payload: { from: "dwd", to: "oauth", active_campaigns: 0 } }]);
    expect(JSON.stringify(ev)).not.toContain("@");
  });

  it("review I2: counts scheduled or running campaigns on the mailbox, in the list and in the audit", async () => {
    const { id } = await addMailbox(admin, mailboxInput({ authMode: "dwd" }), ENV);
    for (const status of ["scheduled", "running", "running", "paused", "draft", "completed", "cancelled"]) {
      await pool.query(
        "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, $3, 'send', $4)",
        [ownerId, id, `c-${status}-${Math.random()}`, status],
      );
    }
    const { listMailboxes } = await import("@/lib/admin/queries");
    expect((await listMailboxes()).find((m) => m.id === id)?.active_campaigns).toBe(3);
    expect(await changeMailboxAuthMode(admin, id, "oauth")).toBe("changed");
    const [ev] = await q<{ payload: Record<string, unknown> }>(
      "select payload from events where type = 'mailbox.auth_mode_changed'",
    );
    expect(ev.payload).toEqual({ from: "dwd", to: "oauth", active_campaigns: 3 });
  });

  it("switches an unconnected oauth mailbox back to dwd", async () => {
    const { id } = await addMailbox(admin, mailboxInput({ authMode: "oauth" }), ENV);
    expect(await changeMailboxAuthMode(admin, id, "dwd")).toBe("changed");
    expect((await authOf(id)).auth_mode).toBe("dwd");
    expect(await q("select 1 from events where type = 'mailbox.auth_mode_changed'")).toHaveLength(1);
  });

  it("refuses oauth -> dwd while Gmail is connected (or needs reconnect), with a clear message and no audit", async () => {
    const { id } = await addMailbox(admin, mailboxInput({ authMode: "oauth" }), ENV);
    await connect(id);
    for (const state of ["connected", "needs_reconnect"]) {
      await pool.query("update mailboxes set oauth_status = $2 where id = $1", [id, state]);
      const err = await changeMailboxAuthMode(admin, id, "dwd").catch((e) => e);
      expect(err).toBeInstanceOf(AdminValidationError);
      expect(err.errors.authMode).toMatch(/Disconnect Gmail/);
      expect((await authOf(id)).auth_mode).toBe("oauth");
    }
    // A stored token alone (status cleared by hand) still counts as connected.
    await pool.query("update mailboxes set oauth_status = null where id = $1", [id]);
    expect(await changeMailboxAuthMode(admin, id, "dwd").catch((e) => e)).toBeInstanceOf(AdminValidationError);
    expect(await q("select 1 from events where type = 'mailbox.auth_mode_changed'")).toHaveLength(0);
  });

  it("is a no-op for the current mode and reports a missing mailbox or bad mode", async () => {
    const { id } = await addMailbox(admin, mailboxInput({ authMode: "oauth" }), ENV);
    expect(await changeMailboxAuthMode(admin, id, "oauth")).toBe("unchanged");
    expect(await changeMailboxAuthMode(admin, "00000000-0000-4000-8000-000000000009", "dwd")).toBe("not_found");
    expect(await changeMailboxAuthMode(admin, "not-a-uuid", "dwd")).toBe("not_found");
    expect(await changeMailboxAuthMode(admin, id, "x" as never).catch((e) => e)).toBeInstanceOf(AdminValidationError);
    expect(await q("select 1 from events where type = 'mailbox.auth_mode_changed'")).toHaveLength(0);
  });
});

describe("testMailbox", () => {
  function capture() {
    const raws: string[] = [];
    const sender: Sender = {
      dryRun: false,
      ...NO_MEDIA,
      async send(raw) {
        raws.push(raw);
        return { id: "gm_1", threadId: "th_1" };
      },
      async createDraft() {
        throw new Error("unused");
      },
    };
    return { raws, sender };
  }

  it("sends the compliant connection-test message to the owner only", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const { raws, sender } = capture();
    const res = await testMailbox(admin, id, { env: { ...ENV, SENDING_ENABLED: "true" }, senderFor: () => sender });
    expect(res).toMatchObject({ ok: true });
    expect(raws).toHaveLength(1);
    const mime = Buffer.from(raws[0], "base64url").toString("utf8").replace(/=\r?\n/g, "");
    expect(mime).toMatch(/^To: maya@vigor\.test$/m);
    expect(mime).toMatch(/^Subject: Vigor Outreach connection test$/m);
    expect(mime).not.toMatch(/List-Unsubscribe/i);
    expect(mime).not.toMatch(/unsubscribe|Springfield/i);
    expect(mime).toContain("text/plain");
  });

  it("uses the dry-run sender when SENDING_ENABLED is not true (R7)", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const res = await testMailbox(admin, id, { env: ENV });
    expect(res).toMatchObject({ ok: true, dryRun: true });
  });

  it("uses the dry-run sender outside production even with SENDING_ENABLED=true (Minor 6)", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    try {
      for (const VERCEL_ENV of [undefined, "preview"]) {
        // No GOOGLE_SA_KEY_B64: a live sender would report a config error instead.
        const res = await testMailbox(admin, id, { env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV } });
        expect(res).toMatchObject({ ok: true, dryRun: true });
      }
    } finally {
      info.mockRestore();
    }
  });

  it("oauth mailbox: not connected is reported readably in any environment", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    await pool.query("update mailboxes set auth_mode = 'oauth' where id = $1", [id]);
    const res = await testMailbox(admin, id, { env: ENV });
    expect(res.ok).toBe(false);
    expect(res.error).toBe("This mailbox is not connected. The owner must click Connect Gmail.");
  });

  it("oauth mailbox: mailbox-scoped auth error is readable and sets needs_reconnect", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'connected' where id = $1", [id]);
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 's', 'v1.x.y.z', array['openid'], $2)`,
      [id, ownerId],
    );
    const res = await testMailbox(admin, id, {
      env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" },
      senderFor: () => ({
        dryRun: false,
        ...NO_MEDIA,
        send: async () => {
          throw new GmailAuthError("invalid_grant", true);
        },
        createDraft: async () => {
          throw new Error("unused");
        },
      }),
    });
    expect(res).toEqual({
      ok: false,
      error: "Google no longer accepts this mailbox's connection (invalid_grant). The owner must reconnect Gmail.",
    });
    const [row] = await q<{ oauth_status: string; oauth_error: string }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [id],
    );
    expect(row).toEqual({ oauth_status: "needs_reconnect", oauth_error: "invalid_grant" });
    expect(await q("select 1 from events where type = 'mailbox.needs_reconnect'")).toHaveLength(1);
  });

  it("oauth mailbox connected via saveConnection (microsecond timestamp) is parked on invalid_grant", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const { withService } = await import("@/lib/db/server");
    const { saveConnection } = await import("@/lib/gmail/oauth-store");
    await withService((c) => c.query("update mailboxes set auth_mode = 'oauth' where id = $1", [id])); // admin sets the mode
    const key = Buffer.alloc(32, 7).toString("base64");
    await withService((c) => saveConnection(c, id, "maya@vigor.test", "1//RT", "s", ["openid"], ownerId, { GMAIL_TOKEN_ENC_KEY: key }));
    const res = await testMailbox(admin, id, {
      env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" },
      senderFor: () => ({
        dryRun: false,
        ...NO_MEDIA,
        send: async () => {
          throw new GmailAuthError("invalid_grant", true);
        },
        createDraft: async () => {
          throw new Error("unused");
        },
      }),
    });
    expect(res.ok).toBe(false);
    const [row] = await q<{ oauth_status: string; oauth_error: string }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [id],
    );
    expect(row).toEqual({ oauth_status: "needs_reconnect", oauth_error: "invalid_grant" });
    expect(await q("select 1 from events where type = 'mailbox.needs_reconnect'")).toHaveLength(1);
  });

  it("oauth mailbox: a reconnect between load and failure is not overwritten by needs_reconnect", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'connected', oauth_connected_at = now() - interval '1 hour' where id = $1", [id]);
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 's', 'v1.x.y.z', array['openid'], $2)`,
      [id, ownerId],
    );
    await testMailbox(admin, id, {
      env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" },
      senderFor: () => ({
        dryRun: false,
        ...NO_MEDIA,
        send: async () => {
          // The owner reconnects while the (old) grant is being used.
          await pool.query("update mailboxes set oauth_status = 'connected', oauth_connected_at = now() where id = $1", [id]);
          throw new GmailAuthError("invalid_grant", true);
        },
        createDraft: async () => {
          throw new Error("unused");
        },
      }),
    });
    const [row] = await q<{ oauth_status: string; oauth_error: string | null }>(
      "select oauth_status, oauth_error from mailboxes where id = $1",
      [id],
    );
    expect(row).toEqual({ oauth_status: "connected", oauth_error: null });
    expect(await q("select 1 from events where type = 'mailbox.needs_reconnect'")).toHaveLength(0);
  });

  it("control: testMailbox without a reconnect parks a mailbox whose connect time has microseconds", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    await pool.query("update mailboxes set auth_mode = 'oauth', oauth_status = 'connected', oauth_connected_at = now() - interval '1 hour' where id = $1", [id]);
    await pool.query(
      `insert into private.mailbox_oauth_tokens (mailbox_id, google_sub, refresh_token_enc, scopes, connected_by)
       values ($1, 's', 'v1.x.y.z', array['openid'], $2)`,
      [id, ownerId],
    );
    await testMailbox(admin, id, {
      env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" },
      senderFor: () => ({
        dryRun: false,
        ...NO_MEDIA,
        send: async () => {
          throw new GmailAuthError("invalid_grant", true);
        },
        createDraft: async () => {
          throw new Error("unused");
        },
      }),
    });
    expect((await q<{ oauth_status: string }>("select oauth_status from mailboxes where id = $1", [id]))[0].oauth_status).toBe("needs_reconnect");
  });

  it("maps Google and config failures to readable messages and never throws", async () => {
    const { id } = await addMailbox(admin, mailboxInput(), ENV);
    const live = { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" };
    const auth = await testMailbox(admin, id, {
      env: live,
      senderFor: () => ({
        dryRun: false,
        ...NO_MEDIA,
        send: async () => {
          throw new GmailAuthError("unauthorized_client");
        },
        createDraft: async () => {
          throw new Error("unused");
        },
      }),
    });
    expect(auth.ok).toBe(false);
    expect(auth.error).toMatch(/delegation/i);
    expect(auth.error).not.toMatch(/GmailAuthError|stack/);

    const config = await testMailbox(admin, id, { env: live }); // no GOOGLE_SA_KEY_B64
    expect(config.ok).toBe(false);
    expect(config.error).toMatch(/credentials|configured/i);

    // No footer any more: the test message needs no postal address (ENV does not set one).
    const noPostal = await testMailbox(admin, id, { env: { ...ENV, COMPANY_POSTAL_ADDRESS: "" } });
    expect(noPostal.error ?? "").not.toMatch(/COMPANY_POSTAL_ADDRESS/);

    const none = await testMailbox(admin, "00000000-0000-0000-0000-000000000000", { env: ENV });
    expect(none).toMatchObject({ ok: false });
  });
});

describe("testMailbox allowlist", () => {
  it("refuses to impersonate a mailbox row that is not on ALLOWED_DOMAIN", async () => {
    await pool.query("insert into mailboxes (email, owner_id, status, auth_mode) values ('victim@other.org', $1, 'active', 'dwd')", [ownerId]);
    const [{ id }] = await q<{ id: string }>("select id from mailboxes where email = 'victim@other.org'");
    const res = await testMailbox(admin, id, { env: { ...ENV, SENDING_ENABLED: "true", VERCEL_ENV: "production" } });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/not on the allowed domain/i);
  });
});

describe("suppressions", () => {
  it("bulk CSV of 3 domains adds 3 rows and ignores duplicates", async () => {
    const csv = "domain\nAcme.com\n@globex.io\ninitech.nl\nacme.com\n";
    const res = await bulkAddSuppressions(admin, csv, "competitor");
    expect(res).toMatchObject({ added: 3, skipped: 1, invalid: 0 });
    const rows = await q<{ kind: string; value: string; reason: string; created_by: string }>(
      "select kind, value, reason, created_by from suppressions order by value",
    );
    expect(rows.map((r) => r.value)).toEqual(["acme.com", "globex.io", "initech.nl"]);
    expect(rows.every((r) => r.kind === "domain" && r.reason === "competitor" && r.created_by === admin.id)).toBe(true);

    const again = await bulkAddSuppressions(admin, csv, "competitor");
    expect(again).toMatchObject({ added: 0, skipped: 4 });
    expect(await q("select 1 from suppressions")).toHaveLength(3);
  });

  it("classifies emails and domains per line, counts invalid lines, tolerates CRLF, header and blanks", async () => {
    const csv = "email\r\nJane@Acme.com \r\n\r\nglobex.io\r\nnot valid\r\ncom\r\n";
    const res = await bulkAddSuppressions(admin, csv, "manual");
    expect(res).toMatchObject({ added: 2, skipped: 0, invalid: 2 });
    const rows = await q<{ kind: string; value: string }>("select kind, value from suppressions order by value");
    expect(rows).toEqual([
      { kind: "domain", value: "globex.io" },
      { kind: "email", value: "jane@acme.com" },
    ]);
  });

  it("normalises like contact import: ZWSP, Name <addr>, mailto:, trailing dots", async () => {
    const csv = [
      "jane@acme.com\u200b",
      "Pat Lee <Pat@Acme.com>",
      "mailto:sam@acme.com",
      "j@a.com.",
      "x\u200by.example.",
    ].join("\n");
    const res = await bulkAddSuppressions(admin, csv, "manual");
    expect(res).toMatchObject({ added: 4, invalid: 1 });
    const rows = await q<{ kind: string; value: string }>("select kind, value from suppressions order by value");
    expect(rows.map((r) => r.value)).toEqual(["jane@acme.com", "pat@acme.com", "sam@acme.com", "xy.example"]);
    const one = await addSuppression(admin, { kind: "email", value: "Lee <lee@acme.com>\u200b", reason: "manual" });
    expect(one.added).toBe(true);
    expect((await q<{ value: string }>("select value from suppressions where value like 'lee%'"))[0].value).toBe("lee@acme.com");
  });

  it("bulk-inserts about 20k lines quickly with correct counts", async () => {
    const lines = Array.from({ length: 20000 }, (_, i) => `d${i}.example.com`);
    lines.push("d1.example.com", "bad line");
    const t0 = Date.now();
    const res = await bulkAddSuppressions(admin, lines.join("\n"), "manual");
    expect(Date.now() - t0).toBeLessThan(10000);
    expect(res).toEqual({ added: 20000, skipped: 1, invalid: 1 });
    expect(await q("select 1 from suppressions")).toHaveLength(20000);
    const again = await bulkAddSuppressions(admin, lines.join("\n"), "manual");
    expect(again).toEqual({ added: 0, skipped: 20001, invalid: 1 });
    const ev = await q<{ entity_id: string | null }>("select entity_id from events where type = 'suppression.bulk_added' limit 1");
    expect(ev[0].entity_id).toBeNull();
  });

  it("rejects an oversize or empty upload before touching the table", async () => {
    const big = "a.com\n".repeat(Math.ceil(MAX_CSV_BYTES / 6) + 1);
    const err = await bulkAddSuppressions(admin, big, "manual").catch((e) => e);
    expect(err).toBeInstanceOf(AdminValidationError);
    const empty = await bulkAddSuppressions(admin, "\n\n", "manual").catch((e) => e);
    expect(empty).toBeInstanceOf(AdminValidationError);
    expect(await q("select 1 from suppressions")).toHaveLength(0);
  });

  it("addSuppression normalises, validates and dedupes", async () => {
    const first = await addSuppression(admin, { kind: "domain", value: "@Acme.COM", reason: "client" });
    expect(first.added).toBe(true);
    const dup = await addSuppression(admin, { kind: "domain", value: "acme.com", reason: "client" });
    expect(dup.added).toBe(false);
    const badEmail = await addSuppression(admin, { kind: "email", value: "nope", reason: "manual" }).catch((e) => e);
    expect(badEmail).toBeInstanceOf(AdminValidationError);
    const badDomain = await addSuppression(admin, { kind: "domain", value: "com", reason: "manual" }).catch((e) => e);
    expect(badDomain).toBeInstanceOf(AdminValidationError);
    const badReason = await addSuppression(admin, { kind: "email", value: "a@b.com", reason: "bogus" as never }).catch((e) => e);
    expect(badReason).toBeInstanceOf(AdminValidationError);
    expect(await q("select 1 from suppressions")).toHaveLength(1);
  });

  it("removeSuppression deletes the row and audits it without the value", async () => {
    const { id } = await addSuppression(admin, { kind: "email", value: "jane@acme.com", reason: "manual" });
    await removeSuppression(admin, id!);
    expect(await q("select 1 from suppressions")).toHaveLength(0);
    const ev = await q<{ payload: object; entity_id: string; actor_id: string }>(
      "select payload, entity_id, actor_id from events where type = 'suppression.removed'",
    );
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ entity_id: id, actor_id: admin.id });
    expect(JSON.stringify(ev[0].payload)).not.toContain("jane");
  });
});

describe("repQuota (sidebar)", () => {
  it("is null without a mailbox and sums sent-today against the cap otherwise", async () => {
    const { repQuota } = await import("@/lib/quota");
    expect(await repQuota(ownerId)).toBeNull();
    const { id } = await addMailbox(admin, mailboxInput({ status: "active", maxDaily: 60 }), ENV);
    expect(await repQuota(ownerId)).toEqual({ sent: 0, cap: 60, status: "active" });
    const camp = await q<{ id: string }>(
      "insert into campaigns (owner_id, mailbox_id, name, mode, status) values ($1, $2, 'c', 'send', 'running') returning id",
      [ownerId, id],
    );
    const ct = await q<{ id: string }>("insert into contacts (email) values ('q@x.org') returning id");
    const cc = await q<{ id: string }>(
      "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
      [camp[0].id, ct[0].id],
    );
    await q(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at) values ($1, 0, $2, now(), 'sent', now())",
      [cc[0].id, id],
    );
    expect(await repQuota(ownerId)).toMatchObject({ sent: 1, cap: 60 });
  });

  it("carries the build-up help while building up (simple UI Task 7), none when ready", async () => {
    const { repQuota } = await import("@/lib/quota");
    const { WARMUP_HELP } = await import("@/lib/copy/plain");
    const today = new Date().toISOString().slice(0, 10);
    await addMailbox(admin, mailboxInput({ status: "warming", maxDaily: 100, warmupStartedOn: today }), ENV);
    const quota = await repQuota(ownerId);
    expect(quota).toMatchObject({ status: "warming", cap: 20, help: WARMUP_HELP(20, 1) });
  });
});
