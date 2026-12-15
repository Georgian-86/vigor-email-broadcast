import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { OptionCards, focusCheckedOption, nextOptionValue } from "@/components/ui/option-card";

const OPTIONS = [
  { value: "now", title: "Start now", body: "The first email goes out within a minute." },
  { value: "later", title: "Pick a day and time" },
] as const;

describe("nextOptionValue (arrow keys in a radio group)", () => {
  it("Right and Down move forward, Left and Up move back, wrapping around", () => {
    expect(nextOptionValue(OPTIONS, "now", "ArrowRight")).toBe("later");
    expect(nextOptionValue(OPTIONS, "now", "ArrowDown")).toBe("later");
    expect(nextOptionValue(OPTIONS, "later", "ArrowRight")).toBe("now");
    expect(nextOptionValue(OPTIONS, "now", "ArrowLeft")).toBe("later");
    expect(nextOptionValue(OPTIONS, "later", "ArrowUp")).toBe("now");
  });
  it("ignores other keys (Tab, Space and Enter keep their native meaning)", () => {
    for (const key of ["Tab", " ", "Enter", "a"]) expect(nextOptionValue(OPTIONS, "now", key)).toBeNull();
  });
  it("skips disabled cards", () => {
    const three = [{ value: "a" }, { value: "b", disabled: true }, { value: "c" }];
    expect(nextOptionValue(three, "a", "ArrowRight")).toBe("c");
    expect(nextOptionValue(three, "c", "ArrowLeft")).toBe("a");
  });
});

describe("OptionCards markup", () => {
  const html = renderToStaticMarkup(<OptionCards label="When" value="later" onChange={() => {}} options={OPTIONS} />);
  it("is a named radiogroup of radios with aria-checked", () => {
    expect(html).toContain('role="radiogroup" aria-label="When"');
    expect(html.match(/role="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/aria-checked="false"[^>]*data-value="now"/);
    expect(html).toMatch(/aria-checked="true"[^>]*data-value="later"/);
  });
  it("only the chosen card is in the tab order", () => {
    expect(html).toMatch(/tabindex="-1"[^>]*data-value="now"/);
    expect(html).toMatch(/tabindex="0"[^>]*data-value="later"/);
  });
  it("shows each card's title and help", () => {
    expect(html).toContain("Start now");
    expect(html).toContain("The first email goes out within a minute.");
  });
});

describe("focusCheckedOption (focus back after a dialog closes)", () => {
  it("focuses the checked card in the group", () => {
    const focus = vi.fn();
    const querySelector = vi.fn(() => ({ focus }));
    focusCheckedOption({ querySelector } as unknown as HTMLElement);
    expect(querySelector).toHaveBeenCalledWith('[role="radio"][aria-checked="true"]');
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("does nothing without a group", () => {
    expect(() => focusCheckedOption(null)).not.toThrow();
  });
});
