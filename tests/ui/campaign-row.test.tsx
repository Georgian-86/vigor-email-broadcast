import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CampaignRow } from "@/components/campaigns/campaign-row";
import type { HomeCampaignRow } from "@/lib/campaign/queries";

const NOW = new Date("2026-12-15T06:00:00Z");
const row: HomeCampaignRow = {
  id: "c1",
  name: "Spring outreach",
  status: "running",
  mode: "send",
  created_at: NOW,
  start_at: new Date("2026-12-14T03:30:00Z"),
  timezone: "Asia/Kolkata",
  window_start: "00:00",
  window_end: "24:00",
  send_days: [1, 2, 3, 4, 5, 6, 7],
  send_now: true,
  mailbox_email: "rita@example.com",
  contacts: 6,
  messages: 6,
  done: 3,
  cancelled: 2,
  min_gap_s: 25,
  max_gap_s: 30,
  counts: { sent: 3, cancelled: 2, queued: 1 },
  access: "ok",
  daily: { sent: 3, cap: 100 },
};

describe("CampaignRow: the bar counts what the sentence counts", () => {
  it("leaves cancelled emails out of the bar's total while the campaign runs", () => {
    const html = renderToStaticMarkup(<CampaignRow campaign={row} now={NOW} />);
    expect(html).toContain("3 of 4 emails sent");
    expect(html).toContain('aria-valuemax="4"');
    expect(html).toContain('aria-valuetext="3 of 4 sent"');
  });

  it("counts every email once the campaign is stopped, as its sentence does", () => {
    const html = renderToStaticMarkup(<CampaignRow campaign={{ ...row, status: "cancelled" }} now={NOW} />);
    expect(html).toContain("Stopped. 3 of 6 emails were sent.");
    expect(html).toContain('aria-valuemax="6"');
  });
});
