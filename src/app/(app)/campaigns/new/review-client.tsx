"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, FileText, Send } from "lucide-react";
import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import { Callout } from "@/components/ui/callout";
import { Disclosure } from "@/components/ui/disclosure";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { OptionCards } from "@/components/ui/option-card";
import { Select } from "@/components/ui/select";
import type { ScheduleInput } from "@/lib/campaign/draft";
import { DAY_NAMES, TIMEZONES, sendingHours, tzLabel } from "@/lib/campaign/format";
import { MODE } from "@/lib/copy/plain";
import type { CampaignMode } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { saveModeAction, saveScheduleAction } from "../actions";

/** While a Review choice is saving, the start button waits (plan risk: save racing the start). */
const Pending = React.createContext<{ pending: boolean; setPending: (p: boolean) => void }>({
  pending: false,
  setPending: () => {},
});

export function ReviewProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = React.useState(false);
  return <Pending.Provider value={{ pending, setPending }}>{children}</Pending.Provider>;
}

export const useReviewPending = () => React.useContext(Pending).pending;

function useSave() {
  const router = useRouter();
  const { setPending } = React.useContext(Pending);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, startTransition] = React.useTransition();
  const save = React.useCallback(
    (fn: () => Promise<{ ok: boolean; error?: string }>) => {
      setPending(true);
      setError(null);
      startTransition(async () => {
        try {
          const res = await fn();
          if (!res.ok) setError(res.error ?? "We couldn't save that. Try again in a moment.");
          // Recompute the summary and the start button from what is saved now.
          router.refresh();
        } catch {
          setError("We couldn't save that. Nothing changed. Try again in a moment.");
        } finally {
          setPending(false);
        }
      });
    },
    [router, setPending],
  );
  return { save, error, busy };
}

/** "When": Start now (default) or a day and time, with sending hours one click further. */
export function WhenSection({ campaignId, initial, gapSeconds }: { campaignId: string; initial: ScheduleInput; gapSeconds: number }) {
  const [s, setS] = React.useState<ScheduleInput>(initial);
  const { save, error, busy } = useSave();
  const zones = [...new Set([...TIMEZONES, s.timezone])];
  const later = s.when === "later";
  const windowError =
    later && s.windowEnd <= s.windowStart ? "Sending hours must end after they start, on the same day." : undefined;
  const daysError = later && s.sendDays.length === 0 ? "Pick at least one day." : undefined;

  function update(next: ScheduleInput) {
    setS(next);
    const bad = next.when === "later" && (next.windowEnd <= next.windowStart || next.sendDays.length === 0 || !next.startDate || !next.startTime);
    if (!bad) save(() => saveScheduleAction(campaignId, next));
  }
  const set = <K extends keyof ScheduleInput>(k: K, v: ScheduleInput[K]) => update({ ...s, [k]: v });

  return (
    <section aria-labelledby="when-h" className="flex flex-col gap-4">
      <h3 id="when-h" className="text-base font-medium text-text">
        When should it start?
      </h3>
      <OptionCards
        label="When emails go out"
        value={s.when}
        disabled={busy}
        onChange={(v) => set("when", v)}
        options={[
          {
            value: "now",
            title: "Start now",
            body: `Begins within a minute, then about 1 every ${gapSeconds} seconds.`,
            icon: <Send {...ICON} />,
          },
          {
            value: "later",
            title: "Pick a day and time",
            body: "Start later, and send only during the hours you choose.",
            icon: <CalendarClock {...ICON} />,
          },
        ]}
      />
      {later && (
        <div className="flex flex-col gap-4 rounded-md bg-surface-1 p-6 shadow-raised">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Start date" hint="Nothing goes out before this.">
              <Input type="date" value={s.startDate} onChange={(e) => setS({ ...s, startDate: e.target.value })} onBlur={() => update(s)} />
            </Field>
            <Field label="Start time">
              <Input type="time" value={s.startTime} onChange={(e) => setS({ ...s, startTime: e.target.value })} onBlur={() => update(s)} />
            </Field>
          </div>
          <Disclosure summary={`Sending hours: ${sendingHours({ timezone: s.timezone, window_start: s.windowStart, window_end: s.windowEnd, send_days: s.sendDays })}`} className="bg-surface-2 shadow-none">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="From" hint="Emails go out only between these times.">
                <Input type="time" value={s.windowStart} onChange={(e) => setS({ ...s, windowStart: e.target.value })} onBlur={() => update(s)} />
              </Field>
              <Field label="Until" error={windowError}>
                <Input type="time" value={s.windowEnd} onChange={(e) => setS({ ...s, windowEnd: e.target.value })} onBlur={() => update(s)} />
              </Field>
              <fieldset className="flex flex-col gap-2 sm:col-span-2">
                <legend className="pb-2 text-sm font-medium text-text">On these days</legend>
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
                          set("sendDays", on ? s.sendDays.filter((d) => d !== day) : [...s.sendDays, day].sort((a, b) => a - b))
                        }
                        className={cn(
                          "focus-ring press h-11 w-14 cursor-pointer rounded-md border text-sm transition-colors",
                          on
                            ? "border-accent-text bg-accent-subtle text-text"
                            : "border-border bg-surface-1 text-muted hover:border-border-strong hover:text-text",
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                {daysError && <p className="text-xs text-danger">{daysError}</p>}
              </fieldset>
              <Field label="Time zone" hint="The start time and sending hours use this time zone." className="sm:col-span-2">
                <Select
                  value={s.timezone}
                  onValueChange={(v) => set("timezone", v)}
                  options={zones.map((z) => ({ value: z, label: z === "UTC" ? "UTC" : `${tzLabel(z)} (${z})` }))}
                />
              </Field>
            </div>
          </Disclosure>
        </div>
      )}
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
    </section>
  );
}

/** "How": Send for me (default) or Gmail drafts, behind "More options". Drafts drop follow-ups, so ask first. */
export function HowSection({ campaignId, mode, followups }: { campaignId: string; mode: CampaignMode; followups: number }) {
  const [value, setValue] = React.useState<CampaignMode>(mode);
  const [confirm, setConfirm] = React.useState(false);
  const { save, error, busy } = useSave();

  function choose(v: CampaignMode) {
    if (v === value) return;
    if (v === "draft" && followups > 0) {
      setConfirm(true);
      return;
    }
    setValue(v);
    save(() => saveModeAction(campaignId, v));
  }

  return (
    <Disclosure summary={`More options: ${MODE[value].label}`} defaultOpen={mode === "draft"}>
      <OptionCards
        label="How emails go out"
        value={value}
        disabled={busy}
        onChange={choose}
        options={[
          { value: "send", title: MODE.send.label, body: MODE.send.help, icon: <Send {...ICON} /> },
          { value: "draft", title: MODE.draft.label, body: MODE.draft.help, icon: <FileText {...ICON} /> },
        ]}
      />
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent
          title="Gmail drafts can't have follow-ups"
          description={`Remove your ${followups === 1 ? "follow-up" : `${followups} follow-ups`} and save as drafts instead?`}
          confirmLabel="Remove follow-ups"
          cancelLabel="Keep sending for me"
          onConfirm={() => {
            setConfirm(false);
            setValue("draft");
            save(() => saveModeAction(campaignId, "draft"));
          }}
        />
      </AlertDialog>
    </Disclosure>
  );
}
