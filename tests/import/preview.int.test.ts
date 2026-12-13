import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { buildImportPreview, type ColumnMapping } from "@/lib/import/preview";
import { closeDb, createUser, resetDb } from "../helpers/db";

let pool: Awaited<ReturnType<typeof resetDb>>;
let me: string;
let maya: string;

const mapping: ColumnMapping = {
  email: "Email",
  first_name: "First",
  last_name: "Last",
  company: "Company",
};
const row = (email: string, extra: Record<string, string> = {}) => ({
  Email: email,
  First: "Dana",
  Last: "Reyes",
  Company: "Northwind Studio",
  ...extra,
});

// Every domain can receive mail unless a test says otherwise; no real DNS in tests.
const resolver = async (d: string) =>
  d === "dead-domain.test" ? [] : [{ exchange: `mx.${d}`, priority: 10 }];
const noAddr = async () => [];
const preview = (rows: Record<string, string>[]) =>
  buildImportPreview(rows, mapping, me, { resolver, addrResolver: noAddr });

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

beforeEach(async () => {
  pool = await resetDb();
  me = await createUser("rep@vigor.example");
  maya = await createUser("maya@vigor.example");
  await pool.query(
    "update profiles set full_name = 'Maya Chen' where id = $1",
    [maya],
  );
});
afterAll(closeDb);

describe("buildImportPreview", () => {
  it("puts clean, unknown addresses in new", async () => {
    const p = await preview([row("Dana@Fabrikam-Labs.com")]);
    expect(p.new.map((r) => r.email)).toEqual(["dana@fabrikam-labs.com"]);
    expect(p.new[0]).toMatchObject({
      first_name: "Dana",
      last_name: "Reyes",
      company: "Northwind Studio",
    });
    expect(p.suppressed).toEqual([]);
    expect(p.invalid).toEqual([]);
  });

  it("flags a suppressed email with its reason", async () => {
    await pool.query(
      "insert into suppressions (kind, value, reason) values ('email', 'dana@fabrikam-labs.com', 'unsubscribe')",
    );
    const p = await preview([row("dana@fabrikam-labs.com")]);
    expect(p.suppressed).toHaveLength(1);
    expect(p.suppressed[0]).toMatchObject({
      email: "dana@fabrikam-labs.com",
      reason: "unsubscribe",
    });
    expect(p.new).toEqual([]);
  });

  it("a suppressed domain suppresses every address at it", async () => {
    await pool.query(
      "insert into suppressions (kind, value, reason) values ('domain', 'acme.com', 'client')",
    );
    const p = await preview([row("x@acme.com"), row("y@notacme.com")]);
    expect(p.suppressed.map((r) => [r.email, r.reason])).toEqual([
      ["x@acme.com", "client"],
    ]);
    expect(p.new.map((r) => r.email)).toEqual(["y@notacme.com"]);
  });

  it("a suppressed domain also covers its subdomains, but not lookalike domains", async () => {
    await pool.query(
      "insert into suppressions (kind, value, reason) values ('domain', 'acme.com', 'competitor')",
    );
    const p = await preview([
      row("x@eu.acme.com"),
      row("y@a.b.acme.com"),
      row("z@notacme.com"),
      row("w@acme.com.au"),
    ]);
    expect(p.suppressed.map((r) => r.email)).toEqual([
      "x@eu.acme.com",
      "y@a.b.acme.com",
    ]);
    expect(p.new.map((r) => r.email)).toEqual([
      "z@notacme.com",
      "w@acme.com.au",
    ]);
  });

  /** A real sent message from `owner`'s mailbox to `email`, `days` ago (what the badge reads). */
  async function sentTo(email: string, owner: string, days: number, status = "sent") {
    const mb = (
      await pool.query<{ id: string }>(
        "insert into mailboxes (email, owner_id) values ($1, $2) on conflict (email) do update set email = excluded.email returning id",
        [`mb-${owner.slice(0, 8)}@vigor.example`, owner],
      )
    ).rows[0].id;
    const co = (
      await pool.query<{ id: string }>(
        "insert into contacts (email, status) values ($1, 'contacted') on conflict (email) do update set email = excluded.email returning id",
        [email],
      )
    ).rows[0].id;
    const camp = (
      await pool.query<{ id: string }>(
        "insert into campaigns (owner_id, mailbox_id, name, status) values ($1, $2, 'Q1', 'running') returning id",
        [owner, mb],
      )
    ).rows[0].id;
    const cc = (
      await pool.query<{ id: string }>(
        "insert into campaign_contacts (campaign_id, contact_id) values ($1, $2) returning id",
        [camp, co],
      )
    ).rows[0].id;
    const at = daysAgo(days);
    await pool.query(
      "insert into messages (campaign_contact_id, step_no, mailbox_id, due_at, status, sent_at) values ($1, 0, $2, now(), $3, $4)",
      [cc, mb, status, at],
    );
    return at;
  }

  it("Task 13: a contact another rep emailed 10 days ago is still new, with a badge naming that rep", async () => {
    const at = await sentTo("lee@globex-media.com", maya, 10);
    const p = await preview([row("lee@globex-media.com")]);
    expect(p.new.map((r) => r.email)).toEqual(["lee@globex-media.com"]);
    expect(p.new[0].recent).toMatchObject({ by: "Maya Chen", daysAgo: 10, kind: "sent" });
    expect(new Date(p.new[0].recent!.at).getTime()).toBe(at.getTime());
    expect(p.recentlyContacted).toBe(1);
  });

  it("labels the importing rep's own recent contact as You", async () => {
    await sentTo("lee@globex-media.com", me, 3);
    const p = await preview([row("lee@globex-media.com")]);
    expect(p.new[0].recent?.by).toBe("You");
  });

  it("shows nothing beyond 14 days, for queued/failed/cancelled messages, or from last_contacted_at alone", async () => {
    await sentTo("old@globex-media.com", maya, 15);
    await sentTo("queued@globex-media.com", maya, 1, "queued");
    await sentTo("failed@globex-media.com", maya, 1, "failed");
    await sentTo("cancelled@globex-media.com", maya, 1, "cancelled");
    await pool.query(
      "insert into contacts (email, status, last_contacted_at, last_contacted_by) values ('lee@globex-media.com', 'contacted', $1, $2)",
      [daysAgo(2), maya],
    );
    const emails = ["old", "queued", "failed", "cancelled", "lee"].map((n) => `${n}@globex-media.com`);
    const p = await preview(emails.map((e) => row(e)));
    expect(p.new.map((r) => r.email)).toEqual(emails);
    expect(p.new.map((r) => r.recent)).toEqual(emails.map(() => undefined));
    expect(p.recentlyContacted).toBe(0);
  });

  it("M3: drafted and unknown messages badge too, with their kind", async () => {
    await sentTo("draft@globex-media.com", maya, 1, "drafted");
    await sentTo("unsure@globex-media.com", maya, 2, "unknown");
    const p = await preview([row("draft@globex-media.com"), row("unsure@globex-media.com")]);
    expect(p.new.map((r) => [r.email, r.recent?.kind, r.recent?.daysAgo])).toEqual([
      ["draft@globex-media.com", "drafted", 1],
      ["unsure@globex-media.com", "unknown", 2],
    ]);
    expect(p.recentlyContacted).toBe(2);
  });

  it("suppression still blocks a recently contacted address", async () => {
    await sentTo("lee@globex-media.com", maya, 1);
    await pool.query("insert into suppressions (kind, value, reason) values ('email', 'lee@globex-media.com', 'unsubscribe')");
    const p = await preview([row("lee@globex-media.com")]);
    expect(p.new).toEqual([]);
    expect(p.suppressed.map((r) => r.email)).toEqual(["lee@globex-media.com"]);
  });

  it("marks the second copy of an address in the file as duplicate_in_file", async () => {
    const p = await preview([
      row("dana@fabrikam-labs.com"),
      row("DANA@fabrikam-labs.com"),
    ]);
    expect(p.new).toHaveLength(1);
    expect(p.invalid).toHaveLength(1);
    expect(p.invalid[0]).toMatchObject({
      email: "dana@fabrikam-labs.com",
      reason: "duplicate_in_file",
    });
  });

  it("classifies invalid, role, disposable and dead-domain rows with the reason", async () => {
    const p = await preview([
      row("not-an-email"),
      row("sales@fabrikam-labs.com"),
      row("x@mailinator.com"),
      row("pat@dead-domain.test"),
      row(""),
    ]);
    expect(p.invalid.map((r) => r.reason)).toEqual([
      "invalid",
      "role",
      "disposable",
      "no_mx",
      "invalid",
    ]);
    expect(p.new).toEqual([]);
  });

  it("keeps the 1-based data row number so errors can point at the sheet", async () => {
    const p = await preview([
      row("dana@fabrikam-labs.com"),
      row("not-an-email"),
    ]);
    expect(p.new[0].row).toBe(1);
    expect(p.invalid[0].row).toBe(2);
  });

  it("treats a timed-out MX lookup as deliverable", async () => {
    const slow = () => new Promise<never>(() => undefined);
    const p = await buildImportPreview(
      [row("dana@fabrikam-labs.com")],
      mapping,
      me,
      {
        resolver: slow,
        addrResolver: slow,
        mxTimeoutMs: 20,
      },
    );
    expect(p.new).toHaveLength(1);
  });

  it("only looks up domains of rows that survive the cheaper checks", async () => {
    await pool.query(
      "insert into suppressions (kind, value, reason) values ('domain', 'blocked.test', 'manual')",
    );
    const seen: string[] = [];
    await buildImportPreview(
      [row("a@blocked.test"), row("b@ok.test"), row("nope")],
      mapping,
      me,
      {
        resolver: async (d) => (seen.push(d), [{ exchange: "mx" }]),
        addrResolver: noAddr,
      },
    );
    expect(seen).toEqual(["ok.test"]);
  });

  it("works when optional columns are not mapped", async () => {
    const p = await buildImportPreview(
      [{ Email: "dana@fabrikam-labs.com" }],
      { email: "Email" },
      me,
      {
        resolver,
        addrResolver: noAddr,
      },
    );
    expect(p.new[0]).toMatchObject({
      email: "dana@fabrikam-labs.com",
      first_name: null,
      last_name: null,
      company: null,
    });
  });
});
