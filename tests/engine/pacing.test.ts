import { describe, expect, it } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import {
  DOMAIN_DAILY_CAP_DEFAULT,
  MAILBOX_HARD_CAP,
  RAMP,
  canSend,
  dailyCap,
  domainCapFromEnv,
  isWithinWindow,
  nextGapSeconds,
  gapBounds,
  MAX_GAP_CEIL_S,
  MIN_GAP_FLOOR_S,
  DEFAULT_MIN_GAP_S,
  DEFAULT_MAX_GAP_S,
  nextWindowStart,
  ALWAYS_OPEN,
  isAlwaysOpen,
} from "@/lib/engine/pacing";

const d = (iso: string) => new Date(iso);
const today = d("2026-06-30T12:00:00Z");
const warming = (started: string | null, max_daily = 100) => ({
  status: "warming" as const,
  max_daily,
  warmup_started_on: started,
});

describe("constants", () => {
  it("match the invariants", () => {
    expect(RAMP).toEqual([20, 40, 70, 100]);
    expect(MAILBOX_HARD_CAP).toBe(100);
    expect(DOMAIN_DAILY_CAP_DEFAULT).toBe(500);
  });
});

describe("dailyCap", () => {
  it("ramps by week from warmup_started_on", () => {
    expect(dailyCap(warming("2026-06-30"), today)).toBe(20); // day 0
    expect(dailyCap(warming("2026-06-24"), today)).toBe(20); // day 6
    expect(dailyCap(warming("2026-06-23"), today)).toBe(40); // day 7
    expect(dailyCap(warming("2026-06-22"), today)).toBe(40); // day 8
    expect(dailyCap(warming("2026-06-17"), today)).toBe(40); // day 13
    expect(dailyCap(warming("2026-06-16"), today)).toBe(70); // day 14
    expect(dailyCap(warming("2026-06-15"), today)).toBe(70); // day 15
    expect(dailyCap(warming("2026-06-10"), today)).toBe(70); // day 20
    expect(dailyCap(warming("2026-06-09"), today)).toBe(100); // day 21
    expect(dailyCap(warming("2026-05-31"), today)).toBe(100); // day 30
  });
  it("is limited by max_daily", () => {
    expect(dailyCap(warming("2026-05-31", 50), today)).toBe(50);
    expect(dailyCap(warming("2026-06-30", 10), today)).toBe(10);
  });
  it("treats null or future start as day 0", () => {
    expect(dailyCap(warming(null), today)).toBe(20);
    expect(dailyCap(warming("2026-07-15"), today)).toBe(20);
  });
  it("uses UTC calendar dates regardless of time of day", () => {
    expect(dailyCap(warming("2026-06-23"), d("2026-06-30T00:00:00Z"))).toBe(40);
    expect(dailyCap(warming("2026-06-23"), d("2026-06-30T23:59:59Z"))).toBe(40);
    expect(dailyCap(warming("2026-06-23"), d("2026-06-29T23:59:59Z"))).toBe(20);
  });
  it("active uses max_daily, clamped to 100", () => {
    const a = (max_daily: number) => ({
      status: "active" as const,
      max_daily,
      warmup_started_on: null,
    });
    expect(dailyCap(a(60), today)).toBe(60);
    expect(dailyCap(a(100), today)).toBe(100);
    expect(dailyCap(a(250), today)).toBe(100);
  });
  it("warming never exceeds 100 even with a bad max_daily", () => {
    expect(dailyCap(warming("2026-01-01", 999), today)).toBe(100);
  });
  it("paused is 0", () => {
    expect(
      dailyCap({ status: "paused", max_daily: 100, warmup_started_on: null }, today),
    ).toBe(0);
  });
});

const NY = {
  timezone: "America/New_York",
  window_start: "09:30:00",
  window_end: "17:00:00",
  send_days: [1, 2, 3, 4, 5],
};

describe("isWithinWindow", () => {
  it("true at 10:00 NY on a Tuesday", () => {
    expect(isWithinWindow(d("2026-06-30T14:00:00Z"), NY)).toBe(true); // EDT
  });
  it("false at 18:00 NY", () => {
    expect(isWithinWindow(d("2026-06-30T22:00:00Z"), NY)).toBe(false);
  });
  it("false on Saturday", () => {
    expect(isWithinWindow(d("2026-06-27T14:00:00Z"), NY)).toBe(false);
  });
  it("start inclusive, end exclusive", () => {
    expect(isWithinWindow(d("2026-06-30T13:30:00Z"), NY)).toBe(true);
    expect(isWithinWindow(d("2026-06-30T13:29:59Z"), NY)).toBe(false);
    expect(isWithinWindow(d("2026-06-30T20:59:59Z"), NY)).toBe(true);
    expect(isWithinWindow(d("2026-06-30T21:00:00Z"), NY)).toBe(false);
  });
  it("correct on the 2026-03-08 DST day at 09:45 NY (EDT, UTC-4)", () => {
    const c = { ...NY, send_days: [7] }; // Sunday
    expect(isWithinWindow(d("2026-03-08T13:45:00Z"), c)).toBe(true);
    expect(isWithinWindow(d("2026-03-08T14:45:00Z"), c)).toBe(true); // 10:45
    // 13:20Z = 09:20 EDT, before 09:30
    expect(isWithinWindow(d("2026-03-08T13:20:00Z"), c)).toBe(false);
  });
  it("derives the weekday from the local date, not UTC", () => {
    // Tue 2026-06-30 22:00 NY == Wed 02:00Z; window 00:00-23:59 on Tuesday only
    const c = { ...NY, window_start: "00:00", window_end: "23:59", send_days: [2] };
    expect(isWithinWindow(d("2026-07-01T02:00:00Z"), c)).toBe(true);
  });
  it("accepts HH:MM and HH:MM:SS", () => {
    const c = { ...NY, window_start: "09:30", window_end: "17:00" };
    expect(isWithinWindow(d("2026-06-30T14:00:00Z"), c)).toBe(true);
  });
  it("false for empty send_days", () => {
    expect(isWithinWindow(d("2026-06-30T14:00:00Z"), { ...NY, send_days: [] })).toBe(false);
  });
  it("throws when end <= start", () => {
    const now = d("2026-06-30T14:00:00Z");
    expect(() => isWithinWindow(now, { ...NY, window_start: "17:00", window_end: "09:00" })).toThrow();
    expect(() => isWithinWindow(now, { ...NY, window_start: "09:00", window_end: "09:00:00" })).toThrow();
  });
  it("throws on an invalid timezone", () => {
    expect(() => isWithinWindow(d("2026-06-30T14:00:00Z"), { ...NY, timezone: "Mars/Olympus" })).toThrow(/timezone/i);
  });
  it("throws on a malformed time", () => {
    expect(() => isWithinWindow(d("2026-06-30T14:00:00Z"), { ...NY, window_start: "9am" })).toThrow();
  });
});

describe("always-open window (Send now)", () => {
  const KOL = { ...ALWAYS_OPEN, send_days: [...ALWAYS_OPEN.send_days], timezone: "Asia/Kolkata" };
  it("is 00:00 to 24:00 on every day", () => {
    expect(ALWAYS_OPEN).toEqual({ window_start: "00:00", window_end: "24:00", send_days: [1, 2, 3, 4, 5, 6, 7] });
  });
  it("is open at local 00:00, 12:00 and 23:59:59 in Asia/Kolkata (UTC+5:30), every weekday", () => {
    // 2026-12-07 is a Monday; walk the whole week.
    for (let day = 7; day <= 13; day++) {
      const dd = String(day).padStart(2, "0");
      for (const t of ["00:00:00", "12:00:00", "23:59:59"]) {
        const now = fromZonedTime(`2026-12-${dd}T${t}`, "Asia/Kolkata");
        expect(isWithinWindow(now, KOL), `${dd} ${t}`).toBe(true);
        expect(nextWindowStart(now, KOL)).toEqual(now);
      }
    }
  });
  it("accepts 24:00 and 24:00:00 (Postgres time::text) as the end only", () => {
    const now = d("2026-06-30T03:59:59Z");
    expect(isWithinWindow(now, { ...KOL, window_end: "24:00:00", window_start: "00:00:00" })).toBe(true);
    expect(() => isWithinWindow(now, { ...KOL, window_start: "24:00" })).toThrow();
    expect(() => isWithinWindow(now, { ...KOL, window_end: "24:01" })).toThrow();
    expect(() => isWithinWindow(now, { ...KOL, window_end: "24:00:01" })).toThrow();
  });
  it("isAlwaysOpen recognises the stored and the text forms only", () => {
    expect(isAlwaysOpen(KOL)).toBe(true);
    expect(isAlwaysOpen({ ...KOL, window_start: "00:00:00", window_end: "24:00:00", send_days: [7, 1, 2, 3, 4, 5, 6] })).toBe(true);
    expect(isAlwaysOpen({ ...KOL, window_end: "23:59" })).toBe(false);
    expect(isAlwaysOpen({ ...KOL, send_days: [1, 2, 3, 4, 5] })).toBe(false);
    expect(isAlwaysOpen({ ...KOL, window_start: "09:00", window_end: "17:00" })).toBe(false);
  });
});

describe("nextWindowStart", () => {
  it("returns now when within the window", () => {
    const now = d("2026-06-30T14:00:00Z");
    expect(nextWindowStart(now, NY)).toEqual(now);
  });
  it("later the same day when before the window opens", () => {
    // Tue 08:00 EDT -> Tue 09:30 EDT = 13:30Z
    expect(nextWindowStart(d("2026-06-30T12:00:00Z"), NY)).toEqual(d("2026-06-30T13:30:00Z"));
  });
  it("Fri 18:00 NY -> Mon 09:30 NY", () => {
    // Fri 2026-06-26 18:00 EDT = 22:00Z ; Mon 06-29 09:30 EDT = 13:30Z
    expect(nextWindowStart(d("2026-06-26T22:00:00Z"), NY)).toEqual(d("2026-06-29T13:30:00Z"));
  });
  it("at the exact window end moves to the next day", () => {
    expect(nextWindowStart(d("2026-06-30T21:00:00Z"), NY)).toEqual(d("2026-07-01T13:30:00Z"));
  });
  it("is correct across spring-forward (2026-03-08)", () => {
    // Sat 2026-03-07 12:00 EST (17:00Z), sends Sunday only.
    // Sunday 09:30 is EDT (UTC-4) -> 13:30Z
    const c = { ...NY, send_days: [7] };
    expect(nextWindowStart(d("2026-03-07T17:00:00Z"), c)).toEqual(d("2026-03-08T13:30:00Z"));
    // Fri 2026-03-06 evening, Mon-Fri: Mon 03-09 09:30 EDT = 13:30Z
    expect(nextWindowStart(d("2026-03-06T23:00:00Z"), NY)).toEqual(d("2026-03-09T13:30:00Z"));
  });
  it("is correct across fall-back (2026-11-01)", () => {
    // Sat 2026-10-31 noon EDT (16:00Z), Sunday only: Sun 11-01 09:30 EST = 14:30Z
    const c = { ...NY, send_days: [7] };
    expect(nextWindowStart(d("2026-10-31T16:00:00Z"), c)).toEqual(d("2026-11-01T14:30:00Z"));
    // Fri 2026-10-30 22:00Z -> Mon 11-02 09:30 EST = 14:30Z
    expect(nextWindowStart(d("2026-10-30T22:00:00Z"), NY)).toEqual(d("2026-11-02T14:30:00Z"));
  });
  it("is correct in Europe/London across BST end (2026-10-25)", () => {
    const c = {
      timezone: "Europe/London",
      window_start: "09:00",
      window_end: "17:00",
      send_days: [1, 2, 3, 4, 5, 6, 7],
    };
    // Sat 2026-10-24 18:00 BST (17:00Z) -> Sun 10-25 09:00 GMT = 09:00Z
    expect(nextWindowStart(d("2026-10-24T17:00:00Z"), c)).toEqual(d("2026-10-25T09:00:00Z"));
    // Sat 2026-03-28 18:00 GMT -> Sun 03-29 09:00 BST = 08:00Z
    expect(nextWindowStart(d("2026-03-28T18:00:00Z"), c)).toEqual(d("2026-03-29T08:00:00Z"));
  });
  it("throws when send_days is empty", () => {
    expect(() => nextWindowStart(d("2026-06-30T14:00:00Z"), { ...NY, send_days: [] })).toThrow();
  });
  it("throws on invalid timezone", () => {
    expect(() => nextWindowStart(d("2026-06-30T14:00:00Z"), { ...NY, timezone: "Nope" })).toThrow(/timezone/i);
  });
  it("throws when no allowed day exists within the search horizon", () => {
    expect(() => nextWindowStart(d("2026-06-30T22:00:00Z"), { ...NY, send_days: [9] })).toThrow();
  });
});

describe("nextGapSeconds", () => {
  it("hits the bounds with injected rng", () => {
    expect(nextGapSeconds(90, 300, () => 0)).toBe(90);
    expect(nextGapSeconds(90, 300, () => 0.999999)).toBe(300);
  });
  it("is an integer in [min,max] over 10k samples and covers both ends", () => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < 10_000; i++) {
      const g = nextGapSeconds(90, 300);
      expect(Number.isInteger(g)).toBe(true);
      expect(g).toBeGreaterThanOrEqual(90);
      expect(g).toBeLessThanOrEqual(300);
      lo = Math.min(lo, g);
      hi = Math.max(hi, g);
    }
    expect(lo).toBeLessThan(100);
    expect(hi).toBeGreaterThan(290);
  });
  it("min === max returns that value", () => {
    expect(nextGapSeconds(120, 120)).toBe(120);
  });
  it("throws on invalid ranges", () => {
    expect(() => nextGapSeconds(-1, 10)).toThrow();
    expect(() => nextGapSeconds(10, 5)).toThrow();
    expect(() => nextGapSeconds(NaN, 5)).toThrow();
    expect(() => nextGapSeconds(1, Infinity)).toThrow();
  });
});

describe("canSend", () => {
  const now = d("2026-06-30T14:00:00Z");
  const base = { sentToday: 0, cap: 20, domainSentToday: 0, domainCap: 500, now, nextSendAt: null };
  it("ok when everything is clear", () => {
    expect(canSend(base)).toEqual({ ok: true });
  });
  it("cap when sentToday >= cap", () => {
    expect(canSend({ ...base, sentToday: 20 })).toEqual({ ok: false, reason: "cap" });
  });
  it("cap of 0 (paused) is cap", () => {
    expect(canSend({ ...base, cap: 0 })).toEqual({ ok: false, reason: "cap" });
  });
  it("domain_cap when domain at 500", () => {
    expect(canSend({ ...base, domainSentToday: 500 })).toEqual({ ok: false, reason: "domain_cap" });
  });
  it("gap when now < nextSendAt, ok at exactly nextSendAt", () => {
    expect(canSend({ ...base, nextSendAt: d("2026-06-30T14:00:01Z") })).toEqual({ ok: false, reason: "gap" });
    expect(canSend({ ...base, nextSendAt: now })).toEqual({ ok: true });
  });
  it("check order: cap, then domain_cap, then gap", () => {
    const all = { ...base, sentToday: 20, domainSentToday: 500, nextSendAt: d("2026-06-30T15:00:00Z") };
    expect(canSend(all)).toEqual({ ok: false, reason: "cap" });
    expect(canSend({ ...all, sentToday: 0 })).toEqual({ ok: false, reason: "domain_cap" });
    expect(canSend({ ...all, sentToday: 0, domainSentToday: 0 })).toEqual({ ok: false, reason: "gap" });
  });
});

describe("domainCapFromEnv", () => {
  it("defaults when unset or invalid", () => {
    expect(domainCapFromEnv({})).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "" })).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "abc" })).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "0" })).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "-5" })).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "NaN" })).toBe(500);
  });
  it("can only lower the cap, floored to an integer", () => {
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "200" })).toBe(200);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "200.9" })).toBe(200);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "500" })).toBe(500);
    expect(domainCapFromEnv({ DOMAIN_DAILY_CAP: "800" })).toBe(500);
  });
  it("defaults to process.env", () => {
    expect(domainCapFromEnv()).toBeGreaterThan(0);
  });
});

describe("gapBounds (owner decision 2026-12-12: gap drawn 25-30 s + <=5 s tick latency ~ 25-35 s; never below 25 or above 300)", () => {
  it("the default drawn range is 25-30 s and passes through unchanged", () => {
    expect(DEFAULT_MIN_GAP_S).toBe(25);
    expect(DEFAULT_MAX_GAP_S).toBe(30);
    expect(gapBounds(25, 30)).toEqual({ lo: 25, hi: 30 });
    expect(gapBounds(90, 300)).toEqual({ lo: 90, hi: 300 });
    expect(gapBounds(120, 200)).toEqual({ lo: 120, hi: 200 });
  });
  it("raises the lower bound to the 25 s floor (no longer 90)", () => {
    expect(MIN_GAP_FLOOR_S).toBe(25);
    expect(gapBounds(0, 300)).toEqual({ lo: 25, hi: 300 });
    expect(gapBounds(0, 10)).toEqual({ lo: 25, hi: 25 });
  });
  it("clamps the upper bound (and a too-high lower bound) to 300 s", () => {
    expect(MAX_GAP_CEIL_S).toBe(300);
    expect(gapBounds(25, 3600)).toEqual({ lo: 25, hi: 300 });
    expect(gapBounds(600, 900)).toEqual({ lo: 300, hi: 300 });
  });
  it("every drawn gap is within [25, 300]", () => {
    for (const [min, max] of [[0, 0], [0, 10_000], [500, 10_000], [25, 30]]) {
      const { lo, hi } = gapBounds(min, max);
      for (const r of [0, 0.5, 0.999999]) {
        const g = nextGapSeconds(lo, hi, () => r);
        expect(g).toBeGreaterThanOrEqual(25);
        expect(g).toBeLessThanOrEqual(300);
      }
    }
  });
  it("with the default range, every drawn gap is within [25, 30]", () => {
    const { lo, hi } = gapBounds(DEFAULT_MIN_GAP_S, DEFAULT_MAX_GAP_S);
    for (const r of [0, 0.1, 0.5, 0.9, 0.999999]) {
      const g = nextGapSeconds(lo, hi, () => r);
      expect(g).toBeGreaterThanOrEqual(25);
      expect(g).toBeLessThanOrEqual(30);
    }
    for (let i = 0; i < 1000; i++) {
      const g = nextGapSeconds(lo, hi);
      expect(g).toBeGreaterThanOrEqual(25);
      expect(g).toBeLessThanOrEqual(30);
    }
  });
  it("canSend refuses inside a 25 s gap and allows once it has passed", () => {
    const t0 = new Date("2026-12-14T10:00:00Z");
    const next = new Date(t0.getTime() + 25_000);
    const base = { sentToday: 1, cap: 100, domainSentToday: 1, domainCap: 500, nextSendAt: next };
    expect(canSend({ ...base, now: new Date(t0.getTime() + 24_999) })).toEqual({ ok: false, reason: "gap" });
    expect(canSend({ ...base, now: next })).toEqual({ ok: true });
  });
});
