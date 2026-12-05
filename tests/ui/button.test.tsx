import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, type ButtonProps } from "@/components/ui/button";

// No DOM in the unit suite: call the forwardRef render function and inspect the element it returns.
type RenderFn = (props: ButtonProps, ref: React.Ref<HTMLButtonElement>) => React.ReactElement<Record<string, unknown>>;
const render = (props: ButtonProps) =>
  (Button as unknown as { render: RenderFn }).render(props, null);

describe("Button asChild", () => {
  it("forwards onClick to the slotted child", () => {
    const onClick = vi.fn();
    const el = render({ asChild: true, onClick, children: <a href="/contacts/import">Import contacts</a> });
    expect(el.props.onClick).toBe(onClick);
    expect(el.props["aria-disabled"]).toBeUndefined();
  });

  it("marks a disabled slotted child aria-disabled and swallows its clicks", () => {
    const onClick = vi.fn();
    const el = render({ asChild: true, disabled: true, onClick, children: <a href="/x">Go</a> });
    expect(el.props["aria-disabled"]).toBe(true);
    const preventDefault = vi.fn();
    (el.props.onClick as (e: { preventDefault: () => void }) => void)({ preventDefault });
    expect(preventDefault).toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Button", () => {
  it("defaults to type=button and blocks clicks while loading", () => {
    const onClick = vi.fn();
    expect(render({ children: "Send test" }).props.type).toBe("button");
    const el = render({ loading: true, onClick, children: "Send test" });
    expect(el.props["aria-busy"]).toBe(true);
    expect(el.props.onClick).not.toBe(onClick);
  });
});
