import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/u/[token]/route";
import { isPublicPath } from "@/lib/auth/paths";
import { unsubscribe } from "@/lib/unsubscribe/unsubscribe";
import { makeUnsubToken } from "@/lib/unsubscribe/token";
import { closeDb, createCampaignWithMessage, createMailbox, createUser, resetDb } from "../helpers/db";

const SECRET = "t".repeat(32);
const ONE_CLICK = "List-Unsubscribe=One-Click";
let pool: Pool;
let ownerId: string;
let mailboxId: string;

const ctx = (token: string) => ({ params: Promise.resolve({ token }) });
const post = (token: string, body = ONE_CLICK, type = "application/x-www-form-urlencoded") =>
  POST(new Request(`http://app.test/u/${token}`, { method: "POST", headers: { "content-type": type }, body }), ctx(token));
const postForm = (token: string, body: FormData) =>
  POST(new Request(`http://app.test/u/${token}`, { method: "POST", body }), ctx(token));
const emailOf = async (contactId: string) =>
  (await pool.query<{ email: string }>("select email from contacts where id = $1", [contactId])).rows[0].email;
const count = async (table: string) =>
  Number((await pool.query<{ n: string }>(`select count(*) n from ${table}`)).rows[0].n);

beforeAll(async () => {
  pool = await resetDb();
  process.env.UNSUBSCRIBE_SECRET = SECRET;
  ownerId = await createUser("rep@vigor.test");
  mailboxId = await createMailbox(ownerId);
});
afterAll(closeDb);
beforeEach(async () => {
  await pool.query("delete from events; delete from suppressions; delete from messages; delete from campaign_contacts; delete from campaigns; delete from contacts");
});

async function seed() {
  const c = await createCampaignWithMessage({ ownerId, mailboxId });
  return { ...c, email: await emailOf(c.contactId) };
}

describe("POST /u/:token one-click", () => {
  it("suppresses, cancels queued messages and marks contact + campaign_contact", async () => {
    const s = await seed();
    const res = await post(makeUnsubToken(s.email, SECRET));
    expect(res.status).toBe(200);
    expect((await res.text()).length).toBeLessThan(200);

    const sup = await pool.query("select kind, reason, value from suppressions");
    expect(sup.rows).toEqual([{ kind: "email", reason: "unsubscribe", value: s.email }]);
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("cancelled");
    expect((await pool.query("select status from contacts where id = $1", [s.contactId])).rows[0].status).toBe("unsubscribed");
    expect((await pool.query("select status from campaign_contacts where id = $1", [s.campaignContactId])).rows[0].status).toBe("unsubscribed");
  });

  it("writes one audit event with contact id and source, and no email", async () => {
    const s = await seed();
    await post(makeUnsubToken(s.email, SECRET));
    const ev = await pool.query("select type, entity, entity_id, payload from events");
    expect(ev.rows).toHaveLength(1);
    expect(ev.rows[0]).toMatchObject({ type: "contact.unsubscribed", entity: "contact", entity_id: s.contactId });
    expect(ev.rows[0].payload).toEqual({ source: "one_click" });
    expect(JSON.stringify(ev.rows)).not.toContain(s.email);
  });

  it("accepts a real multipart/form-data one-click body (RFC 8058 section 3.2)", async () => {
    const s = await seed();
    const fd = new FormData();
    fd.set("List-Unsubscribe", "One-Click");
    const res = await postForm(makeUnsubToken(s.email, SECRET), fd);
    expect(res.status).toBe(200);
    expect((await pool.query("select payload from events")).rows[0].payload).toEqual({ source: "one_click" });
  });

  it("matches the content type case-insensitively", async () => {
    const s = await seed();
    const res = await post(makeUnsubToken(s.email, SECRET), ONE_CLICK, "Application/X-WWW-Form-Urlencoded");
    expect(res.status).toBe(200);
    expect((await pool.query("select payload from events")).rows[0].payload).toEqual({ source: "one_click" });
  });

  it("is idempotent: second POST is 200 with no duplicate rows or events", async () => {
    const s = await seed();
    const token = makeUnsubToken(s.email, SECRET);
    expect((await post(token)).status).toBe(200);
    expect((await post(token)).status).toBe(200);
    expect(await count("suppressions")).toBe(1);
    expect(await count("events")).toBe(1);
  });

  it("still suppresses an email that has no contact row", async () => {
    const res = await post(makeUnsubToken("nobody@unknown.test", SECRET));
    expect(res.status).toBe(200);
    expect((await pool.query("select value, reason from suppressions")).rows).toEqual([
      { value: "nobody@unknown.test", reason: "unsubscribe" },
    ]);
    expect(await count("events")).toBe(0);
  });

  it("leaves sending messages untouched (the send-time re-check handles them)", async () => {
    const s = await seed();
    await pool.query("update messages set status = 'sending' where id = $1", [s.messageId]);
    await post(makeUnsubToken(s.email, SECRET));
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("sending");
  });

  it("leaves sent messages and non-active campaign contacts untouched", async () => {
    const s = await seed();
    await pool.query("update messages set status = 'sent' where id = $1", [s.messageId]);
    await pool.query("update campaign_contacts set status = 'replied' where id = $1", [s.campaignContactId]);
    await post(makeUnsubToken(s.email, SECRET));
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("sent");
    expect((await pool.query("select status from campaign_contacts where id = $1", [s.campaignContactId])).rows[0].status).toBe("replied");
  });

  it("round-trips a mixed-case email", async () => {
    const s = await seed();
    const res = await post(makeUnsubToken(s.email.toUpperCase(), SECRET));
    expect(res.status).toBe(200);
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("cancelled");
    expect((await pool.query("select value from suppressions")).rows[0].value).toBe(s.email);
  });
});

describe("POST /u/:token from the confirm form", () => {
  it("unsubscribes with source link and redirects 303 to /done", async () => {
    const s = await seed();
    const token = makeUnsubToken(s.email, SECRET);
    const res = await post(token, "", "application/x-www-form-urlencoded");
    expect(res.status).toBe(303);
    expect(new URL(res.headers.get("location")!, "http://app.test").pathname).toBe(`/u/${token}/done`);
    expect((await pool.query("select payload from events")).rows[0].payload).toEqual({ source: "link" });
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("cancelled");
  });

  it("treats a text/plain body as the confirm form", async () => {
    const s = await seed();
    const res = await post(makeUnsubToken(s.email, SECRET), "x", "text/plain");
    expect(res.status).toBe(303);
  });

  it("treats a multipart body without the one-click field as the confirm form (303, source link)", async () => {
    const s = await seed();
    const fd = new FormData();
    fd.set("other", "1");
    const res = await postForm(makeUnsubToken(s.email, SECRET), fd);
    expect(res.status).toBe(303);
    expect((await pool.query("select payload from events")).rows[0].payload).toEqual({ source: "link" });
  });

  it("does not throw on a malformed multipart body: treated as the confirm form (303, source link)", async () => {
    const s = await seed();
    const res = await post(makeUnsubToken(s.email, SECRET), "not multipart at all", "multipart/form-data; boundary=zzz");
    expect(res.status).toBe(303);
    expect((await pool.query("select payload from events")).rows[0].payload).toEqual({ source: "link" });
  });
});

describe("invalid tokens", () => {
  it("POST returns 400 and writes nothing", async () => {
    const s = await seed();
    const good = makeUnsubToken(s.email, SECRET);
    const [v, p] = good.split(".");
    for (const token of [`${v}.${p}.AAAA`, "garbage", makeUnsubToken(s.email, "z".repeat(32))]) {
      const res = await post(token);
      expect(res.status).toBe(400);
      expect(res.headers.get("content-type")).toMatch(/text\/plain/);
    }
    expect(await count("suppressions")).toBe(0);
    expect(await count("events")).toBe(0);
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("queued");
  });
});

describe("GET /u/:token", () => {
  it("redirects 307 to /confirm and changes nothing", async () => {
    const s = await seed();
    const token = makeUnsubToken(s.email, SECRET);
    const res = await GET(new Request(`http://app.test/u/${token}`), ctx(token));
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")!, "http://app.test").pathname).toBe(`/u/${token}/confirm`);
    expect(await count("suppressions")).toBe(0);
    expect(await count("events")).toBe(0);
    expect((await pool.query("select status from messages where id = $1", [s.messageId])).rows[0].status).toBe("queued");
    expect((await pool.query("select status from contacts where id = $1", [s.contactId])).rows[0].status).toBe("new");
  });
});

describe("unsubscribe()", () => {
  it("does not duplicate the audit event when the suppression already existed", async () => {
    const s = await seed();
    await pool.query("insert into suppressions (kind, value, reason) values ('email', $1, 'manual')", [s.email]);
    await unsubscribe(s.email, "reply");
    expect(await count("events")).toBe(0);
    expect(await count("suppressions")).toBe(1);
  });
});

describe("middleware", () => {
  it("treats /u/* as public", () => {
    expect(isPublicPath("/u/abc")).toBe(true);
    expect(isPublicPath("/u/abc/confirm")).toBe(true);
    expect(isPublicPath("/u/abc/done")).toBe(true);
  });
});
