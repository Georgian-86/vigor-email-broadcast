import { describe, expect, it } from "vitest";
import { nextStep, type NextStepInput } from "@/lib/campaign/next-step";

const ready: NextStepInput = { isAdmin: false, hasMailbox: true, gmail: "ok", contacts: 10, templates: 2, draft: null };

describe("nextStep", () => {
  it("walks the setup in order, one step at a time", () => {
    expect(nextStep({ ...ready, hasMailbox: false, isAdmin: true }).action).toEqual({ label: "Add my Gmail", href: "/admin/mailboxes" });
    expect(nextStep({ ...ready, hasMailbox: false }).action).toBeNull();
    expect(nextStep({ ...ready, gmail: "not_connected" }).key).toBe("connect_gmail");
    expect(nextStep({ ...ready, gmail: "needs_reconnect" }).key).toBe("reconnect_gmail");
    expect(nextStep({ ...ready, contacts: 0 }).action).toEqual({ label: "Add contacts", href: "/contacts/import" });
    expect(nextStep({ ...ready, templates: 0 }).key).toBe("template");
    expect(nextStep(ready)).toMatchObject({ key: "new", action: { label: "New campaign", href: "/campaigns/new" } });
  });
  it("sends a half-made draft to its first missing step", () => {
    const draft = { id: "d1", name: "Spring", hasTemplate: true, contacts: 0 };
    expect(nextStep({ ...ready, draft }).action).toEqual({ label: "Finish setting up", href: "/campaigns/new?id=d1&step=people" });
    expect(nextStep({ ...ready, draft: { ...draft, contacts: 4 } }).title).toBe("Finish “Spring”");
  });
});
