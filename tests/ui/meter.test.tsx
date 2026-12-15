import * as React from "react";
import { describe, expect, it } from "vitest";
import { Meter, campaignProgressState, type MeterProps } from "@/components/ui/meter";

// No DOM in the unit suite: render the function component and inspect the returned tree.
type El = React.ReactElement<{ className?: string; children?: React.ReactNode; [k: string]: unknown }>;
const render = (props: MeterProps) => Meter(props) as El;
const fill = (el: El) => (React.Children.toArray(el.props.children) as El[])[0];

describe("Meter tone=quota (default)", () => {
  it("is danger at 100% and when paused", () => {
    expect(fill(render({ value: 100, max: 100, label: "Sent today" })).props.className).toContain("bg-danger");
    expect(fill(render({ value: 10, max: 100, label: "Sent today", paused: true })).props.className).toContain("bg-danger");
    expect(fill(render({ value: 85, max: 100, label: "Sent today" })).props.className).toContain("bg-warning");
    expect(fill(render({ value: 10, max: 100, label: "Sent today" })).props.className).toContain("bg-accent");
  });
  it("keeps today's value text", () => {
    expect(render({ value: 31, max: 70, label: "Sent today", paused: true }).props["aria-valuetext"]).toBe("31 of 70, paused");
  });
});

describe("Meter tone=progress", () => {
  it("is never red, even when complete", () => {
    const done = fill(render({ value: 17, max: 17, label: "Campaign progress", tone: "progress", state: "done" }));
    expect(done.props.className).not.toContain("bg-danger");
    expect(done.props.className).toContain("bg-success");
    const full = fill(render({ value: 17, max: 17, label: "Campaign progress", tone: "progress" }));
    expect(full.props.className).not.toContain("bg-danger");
    expect(full.props.className).not.toContain("bg-warning");
  });
  it("is accent while active and muted when stopped", () => {
    expect(fill(render({ value: 12, max: 17, label: "p", tone: "progress", state: "active" })).props.className).toContain("bg-accent");
    const stopped = fill(render({ value: 12, max: 17, label: "p", tone: "progress", state: "stopped" }));
    expect(stopped.props.className).not.toMatch(/bg-(accent|danger|warning|success)\b/);
  });
  it("reads as sentences for screen readers", () => {
    expect(render({ value: 12, max: 17, label: "p", tone: "progress" }).props["aria-valuetext"]).toBe("12 of 17 sent");
    expect(render({ value: 2, max: 5, label: "p", tone: "progress", unit: "drafts made" }).props["aria-valuetext"]).toBe(
      "2 of 5 drafts made",
    );
  });
});

describe("campaignProgressState", () => {
  it("maps finished to done, stopped to stopped and everything else to active", () => {
    expect(campaignProgressState("completed")).toBe("done");
    expect(campaignProgressState("cancelled")).toBe("stopped");
    for (const s of ["draft", "scheduled", "running", "paused"] as const) expect(campaignProgressState(s)).toBe("active");
  });
});
