import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Disclosure } from "@/components/ui/disclosure";

// Native <details>/<summary>: the summary is focusable and Enter/Space toggle it in every browser,
// with no script. These checks pin the markup that makes that true; e2e opens one by keyboard.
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
