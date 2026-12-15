import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { buttonVariants } from "@/components/ui/button";

describe("Table stack (simple UI Task 5)", () => {
  const html = (stack: boolean) =>
    renderToStaticMarkup(
      <Table stack={stack}>
        <TableHeader>
          <TableRow>
            <TableHead>Person</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>ada@example.com</TableCell>
            <TableCell label="Status">Sent</TableCell>
            <TableCell label="Mode" hideOnMobile>
              Send for me
            </TableCell>
            <TableCell actions>buttons</TableCell>
          </TableRow>
          <TableEmpty columns={2}>Nothing yet</TableEmpty>
        </TableBody>
      </Table>,
    );

  it("marks a stacked table for the phone layout and labels each cell", () => {
    const out = html(true);
    expect(out).toContain("data-stack");
    expect(out).toMatch(/<td[^>]*data-label="Status"[^>]*>Sent<\/td>/);
    expect(out).toMatch(/<td[^>]*data-hide-mobile="true"[^>]*>Send for me<\/td>/);
    expect(out).toMatch(/<td[^>]*data-actions="true"[^>]*>buttons<\/td>/);
    expect(out).toMatch(/<tr[^>]*data-empty/);
  });

  it("keeps explicit table roles, so a restyled table still reads as one", () => {
    const out = html(true);
    expect(out).toMatch(/<table[^>]*role="table"/);
    expect(out).toMatch(/<thead[^>]*role="rowgroup"/);
    expect(out).toMatch(/<tbody[^>]*role="rowgroup"/);
    expect(out).toMatch(/<tr[^>]*role="row"/);
    expect(out).toMatch(/<th[^>]*role="columnheader"/);
    expect(out).toMatch(/<td[^>]*role="cell"/);
  });

  it("leaves a plain table unmarked", () => {
    expect(html(false)).not.toContain("data-stack");
  });
});

describe("touch targets on phones (Task 5)", () => {
  it("every button size is 44px below sm", () => {
    expect(buttonVariants({ size: "sm" })).toContain("max-sm:h-11");
    expect(buttonVariants({ size: "md" })).toContain("max-sm:h-11");
    expect(buttonVariants({ size: "icon" })).toContain("max-sm:size-11");
    expect(buttonVariants({ size: "icon-sm" })).toContain("max-sm:size-11");
  });

  it("the switch is a 44px target around the same 44 x 24 track", () => {
    const out = renderToStaticMarkup(<Switch checked onCheckedChange={() => {}} aria-label="Follow-ups" />);
    expect(out).toMatch(/<button[^>]*role="switch"[^>]*class="[^"]*max-sm:h-11/);
    expect(out).toContain("h-6 w-11");
  });
});
