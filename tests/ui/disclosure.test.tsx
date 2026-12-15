import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Disclosure } from "@/components/ui/disclosure";

// Native <details>/<summary>: the summary is focusable and Enter/Space toggle it in every browser,
// with no script. These checks pin the markup that makes that true.
//
// No DOM here: the unit suite runs in the node environment and jsdom is not installed, so the
// click/keyboard toggle is covered in a real browser instead. e2e/gmail-connect.spec.ts opens the
// "Signature and connection settings" disclosure by click (openSettings, which also asserts the
// <details> gains `open` and loses it on a second click) and by keyboard (focus the summary, Enter).
describe("Disclosure", () => {
  it("renders a native details with a focusable summary at least 44px tall", () => {
    const html = renderToStaticMarkup(<Disclosure summary="Show details">Body</Disclosure>);
    expect(html).toMatch(/^<details/);
    expect(html).toMatch(/<summary[^>]*class="[^"]*focus-ring[^"]*"/);
    expect(html).toMatch(/<summary[^>]*class="[^"]*min-h-11[^"]*"/);
    expect(html).toContain("Show details");
    expect(html).toContain("Body");
  });

  it("is closed by default and reflects defaultOpen as the open attribute", () => {
    expect(renderToStaticMarkup(<Disclosure summary="S">x</Disclosure>)).not.toMatch(/<details[^>]* open/);
    expect(renderToStaticMarkup(<Disclosure summary="S" defaultOpen>x</Disclosure>)).toMatch(/<details[^>]* open=""/);
  });

  it("passes the id through and hides the chevron from assistive tech", () => {
    const html = renderToStaticMarkup(<Disclosure summary="S" id="more">x</Disclosure>);
    expect(html).toMatch(/<details[^>]* id="more"/);
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  });
});
