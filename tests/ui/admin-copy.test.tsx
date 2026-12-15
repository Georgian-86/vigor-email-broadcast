import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QuotaCard } from "@/components/shell/quota-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GmailConnectionShort } from "@/components/gmail/gmail-status-line";

const html = (node: React.ReactNode) => renderToStaticMarkup(<TooltipProvider>{node}</TooltipProvider>);

describe("QuotaCard (simple UI Task 7)", () => {
  it("reads 'Today: {sent} of {cap} sent' and says Building up, never Warming up", () => {
    const out = html(<QuotaCard quota={{ sent: 12, cap: 40, status: "warming", help: "Grows each week." }} />);
    expect(out).toContain("Today: 12 of 40 sent");
    expect(out).toContain("Building up");
    expect(out).not.toContain("Warming up");
    expect(out).not.toContain("/ 40");
    // The badge is a tab stop so the help tooltip reaches keyboard users.
    expect(out).toContain('tabindex="0"');
  });

  it("shows Paused for a paused mailbox, and no badge when ready", () => {
    expect(html(<QuotaCard quota={{ sent: 0, cap: 0, status: "paused" }} />)).toContain("Paused");
    const ready = html(<QuotaCard quota={{ sent: 64, cap: 100, status: "active" }} />);
    expect(ready).toContain("Today: 64 of 100 sent");
    expect(ready).not.toContain("Building up");
  });

  it("with no Gmail says so in plain words", () => {
    const out = html(<QuotaCard quota={null} />);
    expect(out).toContain("No Gmail connected");
    expect(out).toContain("An admin adds it in Mailboxes.");
    expect(out).not.toContain("mailbox");
  });
});

describe("StatusBadge kind mailbox", () => {
  it("uses the MAILBOX_STATUS words with an icon", () => {
    expect(html(<StatusBadge kind="mailbox" status="warming" />)).toContain("Building up");
    expect(html(<StatusBadge kind="mailbox" status="active" />)).toContain("Ready");
    expect(html(<StatusBadge kind="mailbox" status="paused" />)).toContain("Paused");
    expect(html(<StatusBadge kind="mailbox" status="warming" />)).toContain("<svg");
  });
});

describe("GmailConnectionShort (Mailboxes Connection column)", () => {
  it("says Connected / Needs reconnecting / Not connected / Company-wide access", () => {
    expect(html(<GmailConnectionShort authMode="oauth" oauthStatus="connected" />)).toContain("Connected");
    expect(html(<GmailConnectionShort authMode="oauth" oauthStatus="needs_reconnect" />)).toContain("Needs reconnecting");
    expect(html(<GmailConnectionShort authMode="oauth" oauthStatus={null} />)).toContain("Not connected");
    expect(html(<GmailConnectionShort authMode="dwd" oauthStatus={null} />)).toContain("Company-wide access");
  });
});
