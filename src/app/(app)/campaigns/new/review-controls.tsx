"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, FileText, Send } from "lucide-react";
import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import { Callout } from "@/components/ui/callout";
import { Disclosure } from "@/components/ui/disclosure";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OptionCards, focusCheckedOption } from "@/components/ui/option-card";
import { Select } from "@/components/ui/select";
import type { ScheduleInput } from "@/lib/campaign/draft";
import { DAY_NAMES, TIMEZONES, tzLabel } from "@/lib/campaign/format";
import { IST_NOTE, MODE, sendingHoursPhrase } from "@/lib/copy/plain";
import type { CampaignMode } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { saveModeAction, saveScheduleAction } from "../actions";
import { ScheduleButton } from "./schedule-button";

/** What the "When" choice would save: the engine's rules for a window, checked before saving. */
export function scheduleErrors(s: ScheduleInput): { window?: string; days?: string } {
  if (s.when !== "later") return {};
  return {
    window: s.windowEnd <= s.windowStart ? "Sending hours must end after they start, on the same day." : undefined,
    days: s.sendDays.length === 0 ? "Pick at least one day." : undefined,
  };
}

/** "Sending hours: between 9:00 AM and 5:00 PM (IST), Mon to Fri" for the disclosure's summary. */
function hoursSummary(s: ScheduleInput): string {
  return `Sending hours: ${sendingHoursPhrase({ timezone: s.timezone, window_start: s.windowStart, window_end: s.windowEnd, send_days: s.sendDays })}`;
}

const key = (s: ScheduleInput) => JSON.stringify(s);

/**
 * Review & start's choices (plan 2026-12-15 simple UI, Task 4): "When" (Start now, the default, or
 * a day and time with sending hours behind a disclosure) and, under "More options", "How" (Send for
 * me, the default, or Gmail drafts). Each change saves with the same actions the old Mode and
 * Schedule steps called (saveScheduleAction, saveModeAction), then refreshes the page so the plan
 * above is recomputed on the server. `children` (the checklist and warnings) sit between the
 * choices and the start button, whose `prepare` saves a When choice not saved yet before
 * scheduling, as the old Schedule step's Continue did.
 */
export function ReviewControls({
  campaignId,
  initial,
  saved,
  mode,
  followups,
  gapSeconds,
  paused = false,
  button,
  children,
}: {
  campaignId: string;
  initial: ScheduleInput;
  /** Whether `initial` is what the campaign already holds. */
  saved: boolean;
  mode: CampaignMode;
  /** Follow-up steps set: choosing Gmail drafts removes them, so it asks first. */
  followups: number;
  gapSeconds: number;
  /** The mailbox is paused: "Start now" promises no first-email time. */
  paused?: boolean;
  button: { label: string; startsNow: boolean; drafts: boolean; disabled: boolean; back: { href: string; label: string } };
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const [s, setS] = React.useState<ScheduleInput>(initial);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [confirmDrafts, setConfirmDrafts] = React.useState(false);
  // The plan above is recomputed by router.refresh(); keep Start disabled until it has settled.
  const [refreshing, startRefresh] = React.useTransition();
  const howRef = React.useRef<HTMLDivElement>(null);
  const lastSaved = React.useRef<string | null>(saved ? key(initial) : null);
  const queue = React.useRef<Promise<boolean>>(Promise.resolve(true));
  const errors = scheduleErrors(s);
  const invalid = !!errors.window || !!errors.days;
  const later = s.when === "later";

  /** Saves `next` unless it is invalid or already saved; one save at a time, in order. */
  const persist = React.useCallback(
    (next: ScheduleInput): Promise<boolean> => {
      const run = async () => {
        const e = scheduleErrors(next);
        if (e.window || e.days) return false;
        if (key(next) === lastSaved.current) return true;
        setSaving(true);
        setError(null);
        try {
          const res = await saveScheduleAction(campaignId, next);
          if (!res.ok) {
            setError(res.error);
            return false;
          }
          lastSaved.current = key(next);
          startRefresh(() => router.refresh());
          return true;
        } catch {
          setError("We could not save when it starts. Try again in a moment.");
          return false;
        } finally {
          setSaving(false);
        }
      };
      queue.current = queue.current.then(run, run);
      return queue.current;
    },
    [campaignId, router, startRefresh],
  );

  /** Change a field; `save` persists at once (cards, days, zone), otherwise on blur. */
  function change<K extends keyof ScheduleInput>(k: K, v: ScheduleInput[K], save = false) {
    const next = { ...s, [k]: v };
    setS(next);
    if (save) void persist(next);
  }

  async function setMode(next: CampaignMode) {
    if (next === mode) return;
    if (next === "draft" && followups > 0) {
      setConfirmDrafts(true);
      return;
    }
    await saveMode(next);
  }

  async function saveMode(next: CampaignMode) {
    setSaving(true);
    setError(null);
    try {
      const res = await saveModeAction(campaignId, next);
      if (!res.ok) setError(res.error);
      else startRefresh(() => router.refresh());
    } catch {
      setError("We could not save how it goes out. Try again in a moment.");
    } finally {
      setSaving(false);
    }
  }

  const zones = [...new Set([...TIMEZONES, s.timezone])];
  const blur = () => void persist(s);

  return (
    <>
      {error && (
        <Callout tone="danger" title="Not saved" className="max-w-3xl">
          {error}
        </Callout>
      )}
      <section id="when" aria-labelledby="when-heading" className="flex max-w-3xl scroll-mt-24 flex-col gap-4">
        <h3 id="when-heading" className="text-base font-medium text-text">
          When
        </h3>
        <OptionCards
          label="When"
          value={s.when}
          onChange={(v) => change("when", v, true)}
          options={[
            {
              value: "now",
              title: "Start now",
              body: paused
                ? "Nothing goes out until an admin resumes your Gmail."
                : `The first email goes out within a minute, then about 1 every ${gapSeconds} seconds.`,
              Icon: Send,
            },
            { value: "later", title: "Pick a day and time", body: "Choose when it starts and the hours it sends.", Icon: CalendarClock },
          ]}
        />
        {later && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Start date" hint="Nothing goes out before this.">
                <Input type="date" value={s.startDate} onChange={(e) => change("startDate", e.target.value)} onBlur={blur} />
              </Field>
              <Field label="Start time">
                <Input type="time" value={s.startTime} onChange={(e) => change("startTime", e.target.value)} onBlur={blur} />
              </Field>
            </div>
            <Disclosure summary={hoursSummary(s)} defaultOpen={invalid}>
              <div className="grid gap-6 pt-2 sm:grid-cols-2">
                <Field label="Window opens" hint="The first email of the day goes out from this time.">
                  <Input type="time" value={s.windowStart} onChange={(e) => change("windowStart", e.target.value)} onBlur={blur} />
                </Field>
                <Field label="Window closes" error={errors.window}>
                  <Input type="time" value={s.windowEnd} onChange={(e) => change("windowEnd", e.target.value)} onBlur={blur} />
                </Field>
                <fieldset className="flex flex-col gap-2 sm:col-span-2">
                  <legend className="pb-2 text-sm font-medium text-text">Send days</legend>
                  <div className="flex flex-wrap gap-2">
                    {DAY_NAMES.map((label, i) => {
                      const day = i + 1;
                      const on = s.sendDays.includes(day);
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={on}
                          onClick={() =>
                            change(
                              "sendDays",
                              on ? s.sendDays.filter((d) => d !== day) : [...s.sendDays, day].sort((a, b) => a - b),
                              true,
                            )
                          }
                          className={cn(
                            "focus-ring press h-11 w-14 cursor-pointer rounded-md border text-sm transition-colors",
                            on
                              ? "border-accent-text bg-accent-subtle text-text"
                              : "border-border bg-surface-2 text-muted hover:border-border-strong hover:text-text",
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  {errors.days && <p className="text-xs text-danger">{errors.days}</p>}
                </fieldset>
                <Field label="Time zone" hint={`The start and the sending hours are read in this zone. ${IST_NOTE}`} className="sm:col-span-2">
                  <Select
                    value={s.timezone}
                    onValueChange={(v) => change("timezone", v, true)}
                    options={zones.map((z) => ({ value: z, label: z === "UTC" ? "UTC" : `${tzLabel(z)} (${z})` }))}
                  />
                </Field>
              </div>
            </Disclosure>
          </div>
        )}
      </section>

      <Disclosure summary="More options" defaultOpen={mode === "draft"} className="max-w-3xl">
        <section aria-labelledby="how-heading" className="flex flex-col gap-4 pt-2">
          <h3 id="how-heading" className="text-base font-medium text-text">
            How
          </h3>
          <OptionCards
            label="How"
            groupRef={howRef}
            value={mode}
            onChange={(v) => void setMode(v)}
            options={[
              { value: "send", title: MODE.send.label, body: MODE.send.help, Icon: Send },
              { value: "draft", title: MODE.draft.label, body: MODE.draft.help, Icon: FileText },
            ]}
          />
        </section>
      </Disclosure>

      <AlertDialog open={confirmDrafts} onOpenChange={setConfirmDrafts}>
        <AlertDialogContent
          title={`Gmail drafts can't have follow-ups. Remove your ${followups} ${followups === 1 ? "follow-up" : "follow-ups"} and save as drafts?`}
          description="Follow-ups only work when Vigor sends for you. Your first email is not affected."
          confirmLabel="Remove follow-ups"
          cancelLabel="Keep sending for me"
          onConfirm={() => void saveMode("draft")}
          // No trigger element to return to: put focus back on the checked "How" card.
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            focusCheckedOption(howRef.current);
          }}
        />
      </AlertDialog>

      {children}

      <ScheduleButton
        campaignId={campaignId}
        label={button.label}
        startsNow={button.startsNow}
        drafts={button.drafts}
        back={button.back}
        disabled={button.disabled || invalid || saving || refreshing}
        // Await any save in flight, then save what is shown if it is not saved yet.
        prepare={() => persist(s)}
      />
    </>
  );
}
