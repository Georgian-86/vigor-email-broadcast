import { describe, expect, it } from "vitest";
import {
  CampaignError,
  UnresolvedPlaceholders,
  assertFollowupsRender,
  assertSendableFollowup,
  type FollowupStepTemplate,
} from "@/lib/campaign/schedule";

// Task 20 fix 1 (I1): follow-up templates get the first email's checks, body only.
const row = (email: string, over: Record<string, unknown> = {}) => ({
  seed: "0b5f6a3e-2f7c-4b7e-9a51-2a9c1d0e4f11",
  email,
  first_name: "Ana",
  last_name: null,
  company: null,
  domain: "example.org",
  custom: {},
  cc_vars: {},
  ...over,
});
const step = (step_no: number, body_text: string, over: Partial<FollowupStepTemplate> = {}): FollowupStepTemplate => ({
  step_no,
  name: `Nudge ${step_no}`,
  subject: "{{company}}", // never sent, never checked
  body_text,
  body_html: null,
  ...over,
});

describe("assertFollowupsRender", () => {
  it("passes when every body renders, ignoring the follow-up subject", () => {
    expect(() => assertFollowupsRender([step(1, "Hi {{first_name}}"), step(2, "Still keen?")], [row("a@example.org")])).not.toThrow();
  });

  it("names the follow-up whose body has a missing value, with example rows", () => {
    let err: unknown;
    try {
      assertFollowupsRender([step(1, "Hi {{first_name}}"), step(2, "About {{company}}")], [row("a@example.org"), row("b@example.org")]);
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(UnresolvedPlaceholders);
    const u = err as UnresolvedPlaceholders;
    expect(u.step).toBe(2);
    expect(u.total).toBe(2);
    expect(u.rows).toEqual([
      { email: "a@example.org", missing: ["company"] },
      { email: "b@example.org", missing: ["company"] },
    ]);
    expect(u.message).toBe("Follow-up 2: 2 contacts are missing a value its template needs.");
  });

  it("refuses malformed spintax in a follow-up body, naming the step", () => {
    expect(() => assertFollowupsRender([step(3, "Hi {there|you")], [row("a@example.org")])).toThrow(
      /Follow-up 3: Some placeholders or spintax groups are malformed/,
    );
  });
});

describe("assertSendableFollowup", () => {
  it("applies R25/R26 to the body and names the follow-up and template", () => {
    expect(() => assertSendableFollowup(step(1, "Plain note"))).not.toThrow();
    let err: unknown;
    try {
      assertSendableFollowup(step(2, "Hi", { body_html: '<p>Hi</p><img src="https://t.example/p.gif">' }));
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(CampaignError);
    expect((err as CampaignError).code).toBe("template_invalid");
    expect((err as Error).message).toContain("Follow-up 2 (Nudge 2):");
  });
});
