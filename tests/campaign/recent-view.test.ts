import { describe, expect, it } from "vitest";
import { toRecentView } from "@/lib/campaign/recent-view";
import type { RecentContact } from "@/lib/campaign/recent";

const contact = (ownerId: string): RecentContact => ({
  contactId: "c1",
  email: "asha@acme.example",
  messages: [
    {
      messageId: "m1",
      kind: "drafted",
      sentAt: "2026-12-10T10:00:00.000Z",
      daysAgo: 3,
      senderName: "Maya Chen",
      campaignOwnerId: ownerId,
      mailboxEmail: "maya@vigor.test",
      campaignId: "camp1",
      campaignName: "Q1",
      subject: "Hello",
      bodyText: "Hi",
    },
  ],
});

describe("toRecentView (Task 13 review M2/M4)", () => {
  it("never carries internal ids (message id, sender or owner id) to the browser", () => {
    const [v] = toRecentView([contact("maya")], { id: "rita", role: "rep" });
    const json = JSON.stringify(v);
    expect(json).not.toContain("m1");
    expect(json).not.toContain("maya\"");
    expect(Object.keys(v.messages[0]).sort()).toEqual(
      ["bodyText", "campaignId", "campaignName", "daysAgo", "kind", "mailboxEmail", "senderName", "sentAt", "subject"].sort(),
    );
  });

  it("links the campaign only for its owner or an admin", () => {
    expect(toRecentView([contact("maya")], { id: "rita", role: "rep" })[0].messages[0].campaignId).toBeNull();
    expect(toRecentView([contact("rita")], { id: "rita", role: "rep" })[0].messages[0].campaignId).toBe("camp1");
    expect(toRecentView([contact("maya")], { id: "boss", role: "admin" })[0].messages[0].campaignId).toBe("camp1");
    expect(toRecentView([contact("maya")], { id: "rita", role: "rep" })[0].messages[0]).toMatchObject({
      campaignName: "Q1",
      kind: "drafted",
    });
  });
});
