import Link from "next/link";
import { Send } from "lucide-react";
import { CampaignRow, type CampaignRowData } from "@/components/campaigns/campaign-row";
import { PageHeader } from "@/components/shell/page-header";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import { requireUser } from "@/lib/auth/require";
import { nextStep } from "@/lib/campaign/next-step";
import { followupAccess, getCampaign, homeSummary, type FollowupAccess } from "@/lib/campaign/queries";
import { campaignStatusSentence, shownCampaignStatus } from "@/lib/campaign/status-sentence";
import { myOauthMailboxes } from "@/lib/gmail/my-gmail";
import { gmailNotice } from "@/lib/gmail/result-copy";
import { repQuota } from "@/lib/quota";
import { GLOSSARY_TOOLTIP } from "@/lib/copy/plain";
import { MyGmailCard } from "./my-gmail-card";
import { NextStepCard } from "./next-step-card";
import { NoMailboxCard } from "./no-mailbox-card";

export const metadata = { title: "Home" };

function firstName(name: string | null | undefined, email: string): string {
  const n = (name ?? "").trim().split(/\s+/)[0];
  if (n) return n;
  const local = email.split("@")[0].split(/[._-]/)[0] ?? "";
  return local ? local[0].toUpperCase() + local.slice(1) : "there";
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gmail?: string | string[] }> }) {
  const user = await requireUser();
  // repQuota is null when the user owns no mailbox of any kind (DWD or OAuth).
  const [mailboxes, quota, summary] = await Promise.all([
    myOauthMailboxes(user.id),
    repQuota(user.id),
    homeSummary(user.id),
  ]);
  const { gmail } = await searchParams;
  // Fixed vocabulary only; unknown values render nothing. The mailbox shown is the user's own.
  const notice = gmailNotice(gmail, mailboxes[0]?.email);
  const now = new Date();

  const views = (await Promise.all(summary.campaigns.map((id) => getCampaign(user.id, id)))).filter(
    (c): c is NonNullable<typeof c> => c !== null,
  );
  const access = new Map<string, FollowupAccess>();
  for (const c of views) {
    if (!access.has(c.mailbox_id)) access.set(c.mailbox_id, await followupAccess(user.id, c.mailbox_id));
  }
  const rows: CampaignRowData[] = views.map((c) => ({
    id: c.id,
    name: c.name,
    status: shownCampaignStatus(c.status, c.start_at, now),
    mode: c.mode,
    counts: c.counts,
    sentence: campaignStatusSentence(c, access.get(c.mailbox_id) ?? "ok", now),
  }));

  const gmailState = mailboxes.some((m) => m.oauth_status === "needs_reconnect")
    ? "needs_reconnect"
    : mailboxes.some((m) => m.oauth_status !== "connected")
      ? "not_connected"
      : "ok";
  const step = nextStep({
    isAdmin: user.role === "admin",
    hasMailbox: quota !== null,
    gmail: gmailState,
    contacts: summary.contacts,
    templates: summary.templates,
    draft: summary.draft,
  });

  return (
    <>
      <PageHeader title="Home" description={`Hi ${firstName(null, user.email)}. Here's where things stand.`} />
      {notice && (
        <Callout tone={notice.tone === "success" ? "info" : notice.tone} title={notice.title}>
          {notice.body}
        </Callout>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-8 lg:col-span-2">
          <NextStepCard step={step} />

          <section aria-labelledby="your-campaigns" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="your-campaigns" className="text-lg text-text">
                Your campaigns
              </h2>
              {rows.length > 0 && (
                <Link href="/campaigns" className="focus-ring rounded-sm text-sm text-accent-text hover:underline">
                  See all campaigns
                </Link>
              )}
            </div>
            <div className="rounded-md bg-surface-1 shadow-raised">
              {rows.length === 0 ? (
                <EmptyState
                  icon={<Send {...ICON} />}
                  title="No campaigns yet"
                  description="When you start one, you'll see how it's going here."
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border p-2">
                  {rows.map((r) => (
                    <CampaignRow key={r.id} c={r} />
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          {quota && (
            <section aria-label="Today" className="flex flex-col gap-3 rounded-md bg-surface-1 p-6 shadow-raised">
              <h2 className="text-base font-medium text-text">Today</h2>
              <p className="text-sm text-text">
                You&rsquo;ve sent <span className="tabular">{quota.sent}</span> of{" "}
                <span className="tabular">{quota.cap}</span> emails today.
              </p>
              <Meter value={quota.sent} max={quota.cap} label="Sent today" paused={quota.status === "paused"} />
              <p className="text-xs text-muted">
                {quota.status === "paused"
                  ? "Your Gmail is paused, so nothing goes out until an admin resumes it."
                  : quota.status === "warming"
                    ? "Your Gmail is new to sending, so its daily limit grows each week."
                    : GLOSSARY_TOOLTIP.dailyLimit}
              </p>
            </section>
          )}
          {quota === null ? (
            <NoMailboxCard email={user.email} isAdmin={user.role === "admin"} />
          ) : (
            <MyGmailCard mailboxes={mailboxes} />
          )}
        </div>
      </div>
    </>
  );
}
