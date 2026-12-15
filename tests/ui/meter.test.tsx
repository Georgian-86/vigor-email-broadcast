import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Meter, meterFill } from "@/components/ui/meter";

describe("Meter", () => {
  it("never shows finished progress in red", () => {
    expect(meterFill({ value: 17, max: 17, tone: "progress", state: "done" })).toBe("bg-success");
    expect(meterFill({ value: 3, max: 17, tone: "progress", state: "active" })).toBe("bg-accent");
    expect(meterFill({ value: 3, max: 17, tone: "progress", state: "stopped" })).not.toBe("bg-danger");
    const html = renderToStaticMarkup(<Meter value={17} max={17} label="Campaign progress" tone="progress" state="done" unit="sent" />);
    expect(html).not.toContain("bg-danger");
    expect(html).toContain('aria-valuetext="17 of 17 sent"');
  });
  it("still warns when a quota is full", () => {
    expect(meterFill({ value: 40, max: 40 })).toBe("bg-danger");
    expect(meterFill({ value: 33, max: 40 })).toBe("bg-warning");
  });
});
