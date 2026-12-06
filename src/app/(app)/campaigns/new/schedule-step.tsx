"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ScheduleInput } from "@/lib/campaign/draft";
import { DAY_NAMES, TIMEZONES, dayList, tzLabel } from "@/lib/campaign/format";
import { cn } from "@/lib/utils";
import { saveScheduleAction } from "../actions";
import { WizardFooter, stepHref } from "./wizard-footer";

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
  const windowError = s.windowEnd <= s.windowStart ? "The window must end after it starts, on the same day." : undefined;
  const daysError = s.sendDays.length === 0 ? "Pick at least one day." : undefined;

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
            options={zones.map((z) => ({ value: z, label: z === "UTC" ? "UTC" : `${tzLabel(z)} (${z})` }))}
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
                    set("sendDays", on ? s.sendDays.filter((d) => d !== day) : [...s.sendDays, day].sort((a, b) => a - b))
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
      {!windowError && !daysError && (
        <p className="max-w-3xl text-sm text-muted">
          Emails go out between <span className="tabular font-mono text-text">{s.windowStart}</span> and{" "}
          <span className="tabular font-mono text-text">{s.windowEnd}</span> ({tzLabel(s.timezone)}), {dayList(s.sendDays)}
          , starting <span className="tabular font-mono text-text">{s.startDate}</span> at{" "}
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
