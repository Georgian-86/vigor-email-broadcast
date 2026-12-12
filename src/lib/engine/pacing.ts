import { fromZonedTime, toZonedTime } from "date-fns-tz";

/** Warm-up ramp: per-mailbox daily cap by whole week since warmup_started_on. */
export const RAMP = [20, 40, 70, 100] as const;
/** No mailbox may ever send more than this per day, whatever the row says. */
export const MAILBOX_HARD_CAP = 100;
export const DOMAIN_DAILY_CAP_DEFAULT = 500;
/**
 * CLAUDE.md invariant (owner decision 2026-12-12): gap drawn 25-30 s + <=5 s tick latency ~ 25-35 s.
 * The engine draws uniformly from [min_gap_s, max_gap_s]; pg_cron ticks every 5 s (migration 0010),
 * so the real spacing is the drawn gap plus up to 5 s. Mailbox defaults (DB defaults since 0010).
 */
export const DEFAULT_MIN_GAP_S = 25;
export const DEFAULT_MAX_GAP_S = 30;
/** No gap is ever shorter than this, whatever the mailbox row says; a row can only widen it. */
export const MIN_GAP_FLOOR_S = 25;
/** Upper bound of the random gap. Also a DB check on mailboxes.max_gap_s (0007). */
export const MAX_GAP_CEIL_S = 300;

/** The mailbox's gap range clamped to [MIN_GAP_FLOOR_S, MAX_GAP_CEIL_S], with lo <= hi. */
export function gapBounds(minGapS: number, maxGapS: number): { lo: number; hi: number } {
  const lo = Math.min(Math.max(minGapS, MIN_GAP_FLOOR_S), MAX_GAP_CEIL_S);
  const hi = Math.min(Math.max(maxGapS, lo), MAX_GAP_CEIL_S);
  return { lo, hi };
}

const MS_PER_DAY = 86_400_000;
const MAX_LOOKAHEAD_DAYS = 8;

export interface MailboxPacingInput {
  status: "warming" | "active" | "paused";
  max_daily: number;
  warmup_started_on: string | null;
}

export interface WindowConfig {
  timezone: string;
  /** "HH:MM" or "HH:MM:SS" (Postgres `time`). */
  window_start: string;
  /** "HH:MM" or "HH:MM:SS"; exclusive. */
  window_end: string;
  /** ISO weekdays, 1 = Mon ... 7 = Sun. */
  send_days: number[];
}

function utcDay(d: Date): number {
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / MS_PER_DAY);
}

/** Per-mailbox cap for `today` (UTC calendar date). Never exceeds MAILBOX_HARD_CAP. */
export function dailyCap(m: MailboxPacingInput, today: Date): number {
  if (m.status === "paused") return 0;
  const max = Math.min(Math.max(Math.floor(m.max_daily) || 0, 0), MAILBOX_HARD_CAP);
  if (m.status === "active") return max;

  let days = 0;
  if (m.warmup_started_on) {
    const started = Date.parse(`${m.warmup_started_on.slice(0, 10)}T00:00:00Z`);
    if (!Number.isNaN(started)) {
      days = Math.max(0, utcDay(today) - Math.floor(started / MS_PER_DAY));
    }
  }
  const weeks = Math.floor(days / 7);
  return Math.min(max, RAMP[Math.min(weeks, RAMP.length - 1)]);
}

function assertTimezone(tz: string): void {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
  } catch {
    throw new Error(`Invalid IANA timezone: ${JSON.stringify(tz)}`);
  }
}

const END_OF_DAY = 24 * 3600;

/** Seconds since local midnight. `endOfDay` also allows "24:00[:00]" (Postgres `time` allows it). */
function parseTime(s: string, endOfDay = false): number {
  const m = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  if (!m) throw new Error(`Invalid time of day: ${JSON.stringify(s)}`);
  const [h, min, sec] = [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)];
  if (endOfDay && h === 24 && min === 0 && sec === 0) return END_OF_DAY;
  if (h > 23 || min > 59 || sec > 59) throw new Error(`Invalid time of day: ${JSON.stringify(s)}`);
  return h * 3600 + min * 60 + sec;
}

/**
 * "Send now": the whole day, every day. window_end "24:00" makes [00:00, 24:00) cover
 * 23:59:59. Only the window opens wider; caps, gaps and suppression still apply per send.
 */
export const ALWAYS_OPEN = { window_start: "00:00", window_end: "24:00", send_days: [1, 2, 3, 4, 5, 6, 7] } as const;

/** True for the "Send now" window, in its stored ("00:00:00"/"24:00:00") or HH:MM form. */
export function isAlwaysOpen(c: { window_start: string; window_end: string; send_days: readonly number[] }): boolean {
  try {
    if (parseTime(c.window_start) !== 0 || parseTime(c.window_end, true) !== END_OF_DAY) return false;
  } catch {
    return false;
  }
  return [1, 2, 3, 4, 5, 6, 7].every((d) => c.send_days.includes(d));
}

function parseWindow(c: WindowConfig): { start: number; end: number } {
  assertTimezone(c.timezone);
  const start = parseTime(c.window_start);
  const end = parseTime(c.window_end, true);
  if (end <= start) {
    throw new Error("window_end must be after window_start (overnight windows are not supported)");
  }
  return { start, end };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Is `now` inside [window_start, window_end) on an allowed send day, in c.timezone? */
export function isWithinWindow(now: Date, c: WindowConfig): boolean {
  const { start, end } = parseWindow(c);
  const z = toZonedTime(now, c.timezone);
  const isoDay = z.getDay() === 0 ? 7 : z.getDay();
  if (!c.send_days.includes(isoDay)) return false;
  const secs = z.getHours() * 3600 + z.getMinutes() * 60 + z.getSeconds();
  return secs >= start && secs < end;
}

/**
 * `now` if inside the window; otherwise the earliest future window start on an
 * allowed send day (searching at most 8 local days). Throws if none exists.
 */
export function nextWindowStart(now: Date, c: WindowConfig): Date {
  const { start } = parseWindow(c);
  if (c.send_days.length === 0) throw new Error("send_days is empty: campaign can never send");
  if (isWithinWindow(now, c)) return now;

  const z = toZonedTime(now, c.timezone);
  const baseDay = Math.floor(Date.UTC(z.getFullYear(), z.getMonth(), z.getDate()) / MS_PER_DAY);
  for (let offset = 0; offset <= MAX_LOOKAHEAD_DAYS; offset++) {
    // Pure calendar arithmetic on the local date, so DST never shifts the day.
    const day = new Date((baseDay + offset) * MS_PER_DAY);
    const isoDay = day.getUTCDay() === 0 ? 7 : day.getUTCDay();
    if (!c.send_days.includes(isoDay)) continue;
    const local =
      `${day.getUTCFullYear()}-${pad(day.getUTCMonth() + 1)}-${pad(day.getUTCDate())}` +
      `T${pad(Math.floor(start / 3600))}:${pad(Math.floor((start % 3600) / 60))}:${pad(start % 60)}`;
    const candidate = fromZonedTime(local, c.timezone);
    if (candidate.getTime() > now.getTime()) return candidate;
  }
  throw new Error(`No send window within ${MAX_LOOKAHEAD_DAYS} days (check send_days)`);
}

/** Random integer gap in seconds, uniform and inclusive in [min, max]. */
export function nextGapSeconds(min: number, max: number, rng: () => number = Math.random): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min) {
    throw new Error(`Invalid gap range: min=${min}, max=${max}`);
  }
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (hi < lo) return lo;
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export type CanSendResult = { ok: true } | { ok: false; reason: "cap" | "domain_cap" | "gap" };

export function canSend(args: {
  sentToday: number;
  cap: number;
  domainSentToday: number;
  domainCap: number;
  now: Date;
  nextSendAt: Date | null;
}): CanSendResult {
  if (args.sentToday >= args.cap) return { ok: false, reason: "cap" };
  if (args.domainSentToday >= args.domainCap) return { ok: false, reason: "domain_cap" };
  if (args.nextSendAt !== null && args.now.getTime() < args.nextSendAt.getTime()) {
    return { ok: false, reason: "gap" };
  }
  return { ok: true };
}

/**
 * DOMAIN_DAILY_CAP as a positive integer, capped at 500; the default when unset or invalid.
 * The env value can only lower the cap: raising it requires a deliberate code and doc change.
 */
export function domainCapFromEnv(
  env: Record<string, string | undefined> = process.env,
): number {
  const raw = env.DOMAIN_DAILY_CAP?.trim();
  if (!raw) return DOMAIN_DAILY_CAP_DEFAULT;
  const n = Math.floor(Number(raw));
  return Number.isFinite(n) && n > 0 ? Math.min(n, DOMAIN_DAILY_CAP_DEFAULT) : DOMAIN_DAILY_CAP_DEFAULT;
}
