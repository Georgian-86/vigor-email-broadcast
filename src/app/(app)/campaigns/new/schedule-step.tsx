"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ScheduleInput } from "@/lib/campaign/draft";
import { DAY_NAMES, TIMEZONES, dayList, tzLabel } from "@/lib/campaign/format";
import { cn } from "@/lib/utils";
import { saveScheduleAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

const CHOICES: {
  value: ScheduleInput["when"];
  title: string;
  body: string;
  Icon: typeof Send;
}[] = [
  {
    value: "now",
    title: "Send now",
    body: "Emails go out one at a time, about half a minute apart, within today's limit.",
    Icon: Send,
  },
  {
    value: "later",
    title: "Schedule for later",
    body: "Pick a start time, working hours and days.",
    Icon: CalendarClock,
  },
];

export function ScheduleStep({
  campaignId,
  initial,
  detectTimezone,
}: {
  campaignId: string;
  initial: ScheduleInput;
  /** True for a fresh draft: use the browser's timezone if it is one we list. */
  detectTimezone: boolean;
}) {
  const router = useRouter();
  const [s, setS] = React.useState<ScheduleInput>(initial);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const set = <K extends keyof ScheduleInput>(k: K, v: ScheduleInput[K]) => setS((x) => ({ ...x, [k]: v }));

  React.useEffect(() => {
    if (!detectTimezone) return;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if ((TIMEZONES as readonly string[]).includes(tz)) setS((x) => ({ ...x, timezone: tz }));
  }, [detectTimezone]);

  const zones = [...new Set([...TIMEZONES, s.timezone])];
  const later = s.when === "later";
  const windowError =
    later && s.windowEnd <= s.windowStart ? "The window must end after it starts, on the same day." : undefined;
  const daysError = later && s.sendDays.length === 0 ? "Pick at least one day." : undefined;

  async function next() {
    if (windowError || daysError) return;
    setBusy(true);
    setError(null);
    try {
      const res = await saveScheduleAction(campaignId, s);
      if (!res.ok) setError(res.error);
      else router.push(stepHref(campaignId, "review"));
    } catch {
      setError("We could not save the schedule. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Schedule" className="flex flex-col gap-6">
      {error && (
        <Callout tone="danger" title="Not saved">
          {error}
        </Callout>
      )}
      <div
        role="radiogroup"
        aria-label="When emails go out"
        className="grid max-w-3xl gap-4 md:grid-cols-2"
        onKeyDown={(e) => {
          // Roving focus: arrow keys move the choice, as in a native radio group.
          if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
          e.preventDefault();
          const i = CHOICES.findIndex((o) => o.value === s.when);
          const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
          const nextChoice = CHOICES[(i + step + CHOICES.length) % CHOICES.length];
          set("when", nextChoice.value);
          e.currentTarget.querySelector<HTMLButtonElement>(`[data-value="${nextChoice.value}"]`)?.focus();
        }}
      >
        {CHOICES.map((o) => {
          const on = s.when === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-value={o.value}
              onClick={() => set("when", o.value)}
              className={cn(
                "focus-ring flex cursor-pointer flex-col gap-3 rounded-md border bg-surface-1 p-6 text-left shadow-raised transition-colors hover:bg-surface-2",
                on ? "border-accent-text bg-accent-subtle hover:bg-accent-subtle" : "border-border",
              )}
            >
              <span className="flex items-center gap-2">
                <o.Icon {...ICON} className={on ? "text-accent-text" : "text-muted"} />
                <span className="text-base font-medium text-text">{o.title}</span>
              </span>
              <span className="text-sm text-muted">{o.body}</span>
            </button>
          );
        })}
      </div>
      {later && (
        <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <Field label="Start date" hint="Nothing goes out before this.">
            <Input type="date" value={s.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </Field>
          <Field label="Start time">
            <Input type="time" value={s.startTime} onChange={(e) => set("startTime", e.target.value)} />
          </Field>
          <Field label="Timezone" hint="The window and start time are read in this zone." className="sm:col-span-2">
            <Select
              value={s.timezone}
              onValueChange={(v) => set("timezone", v)}
              options={zones.map((z) => ({
                value: z,
                label: z === "UTC" ? "UTC" : `${tzLabel(z)} (${z})`,
              }))}
            />
          </Field>
          <Field label="Window opens" hint="Send only during working hours.">
            <Input type="time" value={s.windowStart} onChange={(e) => set("windowStart", e.target.value)} />
          </Field>
          <Field label="Window closes" error={windowError}>
            <Input type="time" value={s.windowEnd} onChange={(e) => set("windowEnd", e.target.value)} />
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
                      set(
                        "sendDays",
                        on ? s.sendDays.filter((d) => d !== day) : [...s.sendDays, day].sort((a, b) => a - b),
                      )
                    }
                    className={cn(
                      "focus-ring press h-9 w-14 cursor-pointer rounded-md border text-sm transition-colors",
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
            {daysError && <p className="text-xs text-danger">{daysError}</p>}
          </fieldset>
        </div>
      )}
      {later && !windowError && !daysError && (
        <p className="max-w-3xl text-sm text-muted">
          Emails go out between <span className="tabular font-mono text-text">{s.windowStart}</span> and{" "}
          <span className="tabular font-mono text-text">{s.windowEnd}</span> ({tzLabel(s.timezone)}),{" "}
          {dayList(s.sendDays)}, starting <span className="tabular font-mono text-text">{s.startDate}</span> at{" "}
          <span className="tabular font-mono text-text">{s.startTime}</span>.
        </p>
      )}
      <WizardFooter back={{ href: stepHref(campaignId, "mode"), label: "Mode" }}>
        <Button variant="primary" loading={busy} disabled={!!windowError || !!daysError} onClick={next}>
          Continue
        </Button>
      </WizardFooter>
    </section>
  );
}
