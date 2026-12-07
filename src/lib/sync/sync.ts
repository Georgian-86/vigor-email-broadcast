import type { PoolClient } from "pg";
import { auditWith } from "@/lib/audit";
import { withService } from "@/lib/db/server";
import { evaluateBreaker } from "@/lib/engine/breaker";
import { MailboxNotConnected, NotAllowedMailbox } from "@/lib/gmail/client";
import { ReaderAuthError, ReaderError, type InboundRef, type MailboxReader } from "@/lib/gmail/reader";
import { unsubscribeWith } from "@/lib/unsubscribe/unsubscribe";
import {
  addressOf,
  isAutoReply,
  isBounceSender,
  isUnsubscribeSubject,
  parseBounce,
  replyKeyword,
} from "./classify";

/**
 * Reply & bounce sync (PRD R12, Phase 2 plan S3-S11). Per mailbox, under a lease: bounces first,
 * then mailto unsubscribe requests, then replies in threads this mailbox started. Each inbound
 * message is handled in its own transaction, gated by an insert into sync_processed, so overlap
 * between runs is free. Logs and events carry ids and codes only.
 */

type Env = Record<string, string | undefined>;

export interface SyncDeps {
  readerFor: (mailboxEmail: string) => MailboxReader;
  now: () => Date;
  env?: Env;
  /** Stop starting new mailboxes after this many ms (default 45 s). */
  deadlineMs?: number;
  /** Gmail messages.get calls per mailbox per run (default 100). */
  getBudget?: number;
}

export interface SyncResult {
  mailboxes: number;
  synced: number;
  incomplete: number;
  replies: number;
  autoReplies: number;
  hardBounces: number;
  softBounces: number;
  unsubscribes: number;
  flagged: number;
  unparsed: number;
  ignored: number;
  tripped: number;
  errored: number;
  skipped: { leased: number; not_connected: number; not_allowed: number; deadline: number };
  aborted?: "auth" | "config";
}

const LEASE_MINUTES = 5;
const LOOKBACK_OVERLAP_MS = 60 * 60_000;
const MAX_LOOKBACK_MS = 7 * 86_400_000;
const LIST_MAX = 2000;
/** Narrowest window a crowded mailbox is walked in; must exceed LOOKBACK_OVERLAP_MS to progress. */
const MIN_SLICE_MS = 3 * 60 * 60_000;
const BOUNCE_MATCH_DAYS = 30;
const PRUNE_DAYS = 30;

type Kind = "reply" | "auto_reply" | "bounce_hard" | "bounce_soft" | "unsubscribe" | "ignored" | "unparsed";

function emptyResult(): SyncResult {
  return {
    mailboxes: 0,
    synced: 0,
    incomplete: 0,
    replies: 0,
    autoReplies: 0,
    hardBounces: 0,
    softBounces: 0,
    unsubscribes: 0,
    flagged: 0,
    unparsed: 0,
    ignored: 0,
    tripped: 0,
    errored: 0,
    skipped: { leased: 0, not_connected: 0, not_allowed: 0, deadline: 0 },
  };
}

/** Marks the inbound message processed; false if a run already did (then nothing else happens). */
async function claimInbound(c: PoolClient, mailboxId: string, gmailId: string, kind: Kind): Promise<boolean> {
  const r = await c.query(
    `insert into sync_processed (mailbox_id, gmail_message_id, kind) values ($1, $2, $3)
     on conflict do nothing returning 1`,
    [mailboxId, gmailId, kind],
  );
  return (r.rowCount ?? 0) > 0;
}

/** Ids in `refs` that no run has processed yet for this mailbox. */
async function unprocessed(mailboxId: string, refs: InboundRef[]): Promise<InboundRef[]> {
  if (!refs.length) return [];
  const done = await withService(async (c) => {
    const { rows } = await c.query<{ gmail_message_id: string }>(
      "select gmail_message_id from sync_processed where mailbox_id = $1 and gmail_message_id = any($2::text[])",
      [mailboxId, refs.map((r) => r.id)],
    );
    return new Set(rows.map((r) => r.gmail_message_id));
  });
  const seen = new Set<string>();
  return refs.filter((r) => !done.has(r.id) && !seen.has(r.id) && seen.add(r.id));
}

interface SentRow {
  thread_id: string | null;
  message_id: string;
  campaign_contact_id: string;
  contact_id: string;
  email: string;
}

const SENT_SELECT = `select m.gmail_thread_id as thread_id, m.id as message_id, m.campaign_contact_id, co.id as contact_id, co.email
   from messages m
   join campaign_contacts cc on cc.id = m.campaign_contact_id
   join contacts co on co.id = cc.contact_id`;

/**
 * S6 match order: our Message-ID, then the thread, then the failed recipient (30 days). Each tier
 * keeps only rows whose contact is a failed recipient (a DSN about someone else proves nothing)
 * and falls through to the next tier when that leaves none.
 */
async function matchBounce(
  c: PoolClient,
  mailboxId: string,
  ref: InboundRef,
  b: { recipients: string[]; originalMessageId: string | null },
): Promise<SentRow | null> {
  if (!b.recipients.length) return null;
  const statuses = "m.status in ('sent', 'drafted', 'unknown') and co.email = any($3::text[])";
  if (b.originalMessageId) {
    const { rows } = await c.query<SentRow>(`${SENT_SELECT} where m.id = $1 and m.mailbox_id = $2 and ${statuses}`, [
      b.originalMessageId,
      mailboxId,
      b.recipients,
    ]);
    if (rows[0]) return rows[0];
  }
  if (ref.threadId) {
    const { rows } = await c.query<SentRow>(
      `${SENT_SELECT} where m.gmail_thread_id = $1 and m.mailbox_id = $2 and ${statuses} order by m.sent_at desc nulls last limit 1`,
      [ref.threadId, mailboxId, b.recipients],
    );
    if (rows[0]) return rows[0];
  }
  const { rows } = await c.query<SentRow>(
    `${SENT_SELECT} where m.mailbox_id = $1 and m.status in ('sent', 'drafted', 'unknown') and co.email = any($2::text[])
        and coalesce(m.sent_at, m.claimed_at) > now() - make_interval(days => $3)
      order by coalesce(m.sent_at, m.claimed_at) desc limit 1`,
    [mailboxId, b.recipients, BOUNCE_MATCH_DAYS],
  );
  return rows[0] ?? null;
}

async function applyHardBounce(c: PoolClient, mailboxId: string, hit: SentRow, now: Date): Promise<void> {
  await c.query("update messages set bounced_at = coalesce(bounced_at, $2) where id = $1", [hit.message_id, now]);
  await c.query(
    `insert into suppressions (kind, value, reason) values ('email', $1, 'bounce') on conflict (kind, value) do nothing`,
    [hit.email],
  );
  await c.query("update contacts set status = 'bounced' where id = $1 and status <> 'unsubscribed'", [hit.contact_id]);
  await c.query(
    "update campaign_contacts set status = 'bounced' where contact_id = $1 and status in ('active', 'replied', 'completed')",
    [hit.contact_id],
  );
  await c.query(
    `update messages set status = 'cancelled', error = 'bounced'
      where status = 'queued' and campaign_contact_id in (select id from campaign_contacts where contact_id = $1)`,
    [hit.contact_id],
  );
  await auditWith(c, "contact.bounced", "contact", hit.contact_id, { mailbox_id: mailboxId, message_id: hit.message_id });
}

interface MailboxRow {
  id: string;
  email: string;
  auth_mode: "dwd" | "oauth";
  last_synced_at: Date | null;
  sync_lease_until: Date;
}

interface MailboxOutcome {
  /** Every inbound message in the window was handled: the cursor may advance. */
  complete: boolean;
  /** Even the narrowest window held more than LIST_MAX messages: older ones were not seen. */
  truncated: boolean;
  /** Everything before this was handled (when complete): the new last_synced_at. */
  cursor: Date;
}

/** Records a DSN (S6). Shared by the bounce pass and in-thread reports the bounce query missed. */
async function handleBounce(c: PoolClient, mb: MailboxRow, ref: InboundRef, raw: string, domain: string, now: Date, res: SyncResult) {
  const b = parseBounce(raw, domain);
  if (b.kind === "hard") {
    const hit = await matchBounce(c, mb.id, ref, b);
    if (!(await claimInbound(c, mb.id, ref.id, hit ? "bounce_hard" : "ignored"))) return;
    if (hit) {
      await applyHardBounce(c, mb.id, hit, now);
      res.hardBounces++;
    } else {
      await auditWith(c, "bounce.unmatched", "mailbox", mb.id, {});
      res.ignored++;
    }
  } else if (b.kind === "soft") {
    if (!(await claimInbound(c, mb.id, ref.id, "bounce_soft"))) return;
    await auditWith(c, "bounce.soft", "mailbox", mb.id, {});
    res.softBounces++;
  } else {
    if (!(await claimInbound(c, mb.id, ref.id, b.kind === "none" ? "ignored" : "unparsed"))) return;
    if (b.kind === "unparsed") {
      await auditWith(c, "bounce.unparsed", "mailbox", mb.id, {});
      res.unparsed++;
    } else res.ignored++;
  }
}

async function ignore(mailboxId: string, ref: InboundRef, res: SyncResult): Promise<void> {
  await withService(async (c) => {
    if (await claimInbound(c, mailboxId, ref.id, "ignored")) res.ignored++;
  });
}

/** One mailbox, three passes. Stops early (incomplete) on the get budget or the run deadline. */
async function syncMailbox(
  mb: MailboxRow,
  reader: MailboxReader,
  deps: SyncDeps,
  domain: string,
  deadlineAt: number,
  res: SyncResult,
): Promise<MailboxOutcome> {
  const startedAt = deps.now();
  const floor = startedAt.getTime() - MAX_LOOKBACK_MS;
  const from = mb.last_synced_at ? Math.max(mb.last_synced_at.getTime() - LOOKBACK_OVERLAP_MS, floor) : floor;
  let budget = deps.getBudget ?? 100;
  const out: MailboxOutcome = { complete: true, truncated: false, cursor: startedAt };
  const spend = () => {
    if (budget <= 0 || Date.now() >= deadlineAt) {
      out.complete = false;
      return false;
    }
    budget--;
    return true;
  };
  const ownDomain = (header: string | undefined) => (addressOf(header) ?? "").endsWith(`@${domain}`);

  // The window. Gmail lists newest first, so a list cut off at LIST_MAX would miss the oldest
  // messages: narrow the window from its old end (halving, down to MIN_SLICE_MS) until every list
  // fits, and move the cursor only to the end of that window. A crowded mailbox catches up over
  // several runs instead of stalling.
  let end = startedAt.getTime();
  let narrowed = false;
  let lists: { bounces: InboundRef[]; unsubs: InboundRef[]; inbound: InboundRef[] };
  for (;;) {
    const range = ` after:${Math.floor(from / 1000)}${narrowed ? ` before:${Math.floor(end / 1000)}` : ""}`;
    const [b, u, i] = [
      await reader.list(`from:(mailer-daemon OR postmaster)${range}`, LIST_MAX),
      await reader.list(`subject:unsubscribe -from:me${range}`, LIST_MAX),
      await reader.list(`-from:me -in:sent -in:drafts${range}`, LIST_MAX),
    ];
    lists = { bounces: b.refs, unsubs: u.refs, inbound: i.refs };
    if (!b.truncated && !u.truncated && !i.truncated) break;
    if (end - from <= MIN_SLICE_MS || Date.now() >= deadlineAt) {
      // Only a window too crowded even at its narrowest is "truncated"; a deadline stop is not.
      out.truncated = end - from <= MIN_SLICE_MS;
      out.complete = false;
      break; // what was listed is still processed; the cursor stays put
    }
    end = from + Math.floor((end - from) / 2);
    narrowed = true;
  }
  out.cursor = new Date(end);

  // (a) Bounces.
  for (const ref of await unprocessed(mb.id, lists.bounces)) {
    if (!spend()) break;
    const raw = await reader.raw(ref.id);
    await withService((c) => handleBounce(c, mb, ref, raw, domain, deps.now(), res));
  }

  // (b) mailto: List-Unsubscribe requests, honoured only from a contact this mailbox emailed. A hit
  // inside a thread we started is a reply whose subject mentions the word: pass (c) owns it.
  const unsubRefs = await unprocessed(mb.id, lists.unsubs);
  const unsubOwned = await threadOwners(mb.id, [...new Set(unsubRefs.map((r) => r.threadId))]);
  for (const ref of unsubRefs.filter((r) => !unsubOwned.has(r.threadId))) {
    if (!spend()) break;
    const m = await reader.metadata(ref.id);
    const sender = addressOf(m.headers.from);
    await withService(async (c) => {
      let contactId: string | undefined;
      if (sender && !ownDomain(m.headers.from) && !isBounceSender(m.headers.from) && isUnsubscribeSubject(m.headers.subject)) {
        const { rows } = await c.query<{ id: string }>(
          `select co.id from contacts co
             join campaign_contacts cc on cc.contact_id = co.id
             join messages ms on ms.campaign_contact_id = cc.id
            where co.email = $1 and ms.mailbox_id = $2 and ms.status in ('sent', 'drafted', 'unknown')
            limit 1`,
          [sender, mb.id],
        );
        contactId = rows[0]?.id;
      }
      if (!(await claimInbound(c, mb.id, ref.id, contactId ? "unsubscribe" : "ignored"))) return;
      if (contactId && sender) {
        await unsubscribeWith(c, sender, "reply");
        res.unsubscribes++;
      } else res.ignored++;
    });
  }

  // (c) Replies: only threads this mailbox started are fetched.
  const inbound = lists.inbound;
  const byThread = await threadOwners(mb.id, [...new Set(inbound.map((r) => r.threadId))]);
  for (const ref of await unprocessed(mb.id, inbound.filter((r) => byThread.has(r.threadId)))) {
    if (!spend()) break;
    const m = await reader.full(ref.id);
    // Delivery reports in our thread: postmaster ones belong to pass (a), which has already run;
    // others (e.g. an Exchange NDR from a named sender) are parsed here.
    if (isBounceSender(m.headers.from)) continue;
    if (/^\s*multipart\/report\b/i.test(m.headers["content-type"] ?? "")) {
      if (!spend()) break;
      const raw = await reader.raw(ref.id);
      await withService((c) => handleBounce(c, mb, ref, raw, domain, deps.now(), res));
      continue;
    }
    // Our own mailbox, or a colleague on our domain, is not the prospect replying.
    if (addressOf(m.headers.from) === mb.email || ownDomain(m.headers.from)) {
      await ignore(mb.id, ref, res);
      continue;
    }
    const hits = byThread.get(ref.threadId) ?? [];
    await withService(async (c) => {
      if (isAutoReply(m.headers)) {
        if (await claimInbound(c, mb.id, ref.id, "auto_reply")) res.autoReplies++;
        return;
      }
      if (!(await claimInbound(c, mb.id, ref.id, "reply"))) return;
      const ccIds = [...new Set(hits.map((h) => h.campaign_contact_id))];
      const contactIds = [...new Set(hits.map((h) => h.contact_id))];
      await c.query("update campaign_contacts set status = 'replied' where id = any($1::uuid[]) and status = 'active'", [ccIds]);
      await c.query(
        "update messages set status = 'cancelled', error = 'replied' where status = 'queued' and campaign_contact_id = any($1::uuid[])",
        [ccIds],
      );
      await c.query("update contacts set status = 'replied' where id = any($1::uuid[]) and status in ('new', 'contacted')", [
        contactIds,
      ]);
      for (const h of hits.filter((h, i, a) => a.findIndex((x) => x.contact_id === h.contact_id) === i)) {
        await auditWith(c, "contact.replied", "contact", h.contact_id, { mailbox_id: mb.id, message_id: h.message_id });
      }
      res.replies++;
      // Mail relayed by a list (a Google Group) carries the list's own "unsubscribe" text: record
      // the reply, never act on its keywords.
      const viaList = Boolean(m.headers["list-id"] || m.headers["list-unsubscribe"]);
      const kw = viaList ? null : isUnsubscribeSubject(m.headers.subject) ? "unsubscribe" : replyKeyword(m.text);
      if (kw === "unsubscribe") {
        for (const email of new Set(hits.map((h) => h.email))) await unsubscribeWith(c, email, "reply");
        res.unsubscribes++;
      } else if (kw === "not_interested") {
        await auditWith(c, "reply.flagged", "contact", hits[0].contact_id, { keyword: kw, mailbox_id: mb.id });
        res.flagged++;
      }
    });
  }

  return out;
}

/** thread id -> what this mailbox sent or drafted in it. */
async function threadOwners(mailboxId: string, threads: string[]): Promise<Map<string, SentRow[]>> {
  const map = new Map<string, SentRow[]>();
  if (!threads.length) return map;
  const rows = await withService(async (c) =>
    (
      await c.query<SentRow>(
        `${SENT_SELECT} where m.mailbox_id = $1 and m.gmail_thread_id = any($2::text[]) and m.status in ('sent', 'drafted')`,
        [mailboxId, threads],
      )
    ).rows,
  );
  for (const r of rows) if (r.thread_id) map.set(r.thread_id, [...(map.get(r.thread_id) ?? []), r]);
  return map;
}

/** Parks an OAuth mailbox whose read access broke. Code only. */
async function parkReader(c: PoolClient, mailboxId: string, code: string): Promise<void> {
  const r = await c.query(
    `update mailboxes set oauth_status = 'needs_reconnect', oauth_error = $2
      where id = $1 and auth_mode = 'oauth' and oauth_status is distinct from 'needs_reconnect'`,
    [mailboxId, code],
  );
  if (r.rowCount) await auditWith(c, "mailbox.needs_reconnect", "mailbox", mailboxId, { oauth_error: code, source: "sync" });
}

export async function runSync(deps: SyncDeps): Promise<SyncResult> {
  const env = deps.env ?? process.env;
  const res = emptyResult();
  const domain = env.ALLOWED_DOMAIN?.trim().toLowerCase();
  if (!domain) {
    console.error("sync.config_error", { reason: "allowed_domain_missing" });
    res.aborted = "config";
    return res;
  }
  const deadlineAt = Date.now() + (deps.deadlineMs ?? 45_000);

  await withService((c) =>
    c.query("delete from sync_processed where processed_at < now() - make_interval(days => $1)", [PRUNE_DAYS]),
  );

  // Paused mailboxes are synced too: their replies and bounces still arrive.
  const mailboxes = await withService(
    async (c) =>
      // Mailboxes that errored last time go last, so one broken mailbox cannot starve the rest.
      (
        await c.query<{ id: string }>(
          "select id from mailboxes order by (sync_error is not null), last_synced_at asc nulls first, id",
        )
      ).rows,
  );
  res.mailboxes = mailboxes.length;

  for (const { id } of mailboxes) {
    if (Date.now() >= deadlineAt) {
      res.skipped.deadline++;
      continue;
    }
    const mb = await withService(async (c) => {
      // Millisecond precision so the value round-trips through a JS Date for the release check.
      const { rows } = await c.query<MailboxRow>(
        `update mailboxes set sync_lease_until = date_trunc('milliseconds', now()) + make_interval(mins => $2)
          where id = $1 and (sync_lease_until is null or sync_lease_until < now())
          returning id, email, auth_mode, last_synced_at, sync_lease_until`,
        [id, LEASE_MINUTES],
      );
      return rows[0];
    });
    if (!mb) {
      res.skipped.leased++;
      continue;
    }

    let attempted = false;
    try {
      let reader: MailboxReader;
      try {
        reader = deps.readerFor(mb.email);
      } catch (err) {
        if (err instanceof NotAllowedMailbox) res.skipped.not_allowed++;
        else if (err instanceof MailboxNotConnected) res.skipped.not_connected++;
        else throw err;
        continue;
      }
      attempted = true;
      const out = await syncMailbox(mb, reader, deps, domain, deadlineAt, res);
      await withService(async (c) => {
        if (out.complete) {
          await c.query("update mailboxes set last_synced_at = $2, sync_error = null where id = $1", [mb.id, out.cursor]);
          res.synced++;
        } else {
          res.incomplete++;
          if (out.truncated) await c.query("update mailboxes set sync_error = 'list_truncated' where id = $1", [mb.id]);
        }
      });
    } catch (err) {
      res.errored++;
      const code =
        err instanceof ReaderAuthError || err instanceof ReaderError ? err.code : err instanceof Error ? err.name : "error";
      console.error("sync.mailbox_error", { mailbox_id: mb.id, code });
      await withService(async (c) => {
        await c.query("update mailboxes set sync_error = $2 where id = $1", [mb.id, code]);
        if (err instanceof ReaderAuthError && err.mailboxScoped) await parkReader(c, mb.id, code);
      }).catch(() => undefined);
      if (err instanceof ReaderAuthError && !err.mailboxScoped) {
        res.aborted = "auth";
        break;
      }
    } finally {
      // Bounces recorded before an error are already committed: evaluate whatever the outcome.
      if (attempted) {
        await withService(async (c) => {
          if (await evaluateBreaker(c, mb.id)) res.tripped++;
        }).catch((err: unknown) => {
          console.error("sync.breaker_error", { mailbox_id: mb.id, code: (err as { code?: string })?.code ?? "error" });
        });
      }
      // Release only our own lease: a later run may have taken it over.
      await withService((c) =>
        c.query("update mailboxes set sync_lease_until = null where id = $1 and sync_lease_until = $2", [
          mb.id,
          mb.sync_lease_until,
        ]),
      ).catch(() => undefined);
    }
  }
  return res;
}
