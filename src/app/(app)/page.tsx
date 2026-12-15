import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { CampaignRow } from "@/components/campaigns/campaign-row";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";
import { Meter } from "@/components/ui/meter";
import { Tooltip } from "@/components/ui/tooltip";
import { requireUser } from "@/lib/auth/require";
import { homeSummary } from "@/lib/campaign/queries";
import { DAILY_LIMIT_TOTAL, GLOSSARY_TOOLTIP, IST_NOTE, WARMUP_HELP } from "@/lib/copy/plain";
import { RAMP } from "@/lib/engine/pacing";
import { myOauthMailboxes } from "@/lib/gmail/my-gmail";
import { gmailNotice } from "@/lib/gmail/result-copy";
import { MyGmailCard } from "./my-gmail-card";
import { NextStepCard } from "./next-step-card";
import { NoMailboxCard } from "./no-mailbox-card";

export const metadata = { title: "Home" };

/** "Maya Chen" → "Maya"; with no profile name, the first part of the address: "maya.chen@…" → "Maya". */
function firstName(fullName: string | null, email: string): string {
  const raw = fullName?.split(/\s+/)[0] || email.split("@")[0].split(/[._+-]/)[0] || "there";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

/**
 * The second half of the "of {capToday}" help. With several mailboxes the number is a total, so
 * no single limit is claimed. With one, WARMUP_HELP gets that mailbox's own cap and 1-based week;
 * past the ramp (or not warming) it states the full limit.
 */
function dailyLimitHelp(s: Awaited<ReturnType<typeof homeSummary>>): string {
  if (s.mailboxCount > 1) return DAILY_LIMIT_TOTAL(s.capToday);
  if (s.warmup) return WARMUP_HELP(s.warmup.cap, s.warmup.week);
  return WARMUP_HELP(s.capToday, RAMP.length);
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gmail?: string | string[] }> }) {
  const user = await requireUser();
  const [mailboxes, summary] = await Promise.all([myOauthMailboxes(user.id), homeSummary(user.id)]);
  const { gmail } = await searchParams;
  // Fixed vocabulary only; unknown values render nothing. The mailbox shown is the user's own.
  const notice = gmailNotice(gmail, mailboxes[0]?.email);
  const now = new Date();
  const limitHelp = `${GLOSSARY_TOOLTIP.dailyLimit} ${dailyLimitHelp(summary)}`;
  const people = summary.repliesLast7d === 1 ? "1 person" : `${summary.repliesLast7d} people`;

  return (
    <>
      <PageHeader title="Home" description={`Hi ${firstName(summary.fullName, user.email)}. Here's where things stand.`} />
      {notice && (
        <Callout tone={notice.tone === "success" ? "info" : notice.tone} title={notice.title}>
          {notice.body}
        </Callout>
      )}

      <NextStepCard
        isAdmin={user.role === "admin"}
        hasMailbox={summary.hasMailbox}
        gmailAccess={summary.gmailAccess}
        contacts={summary.contacts}
        templates={summary.templates}
        drafts={summary.drafts}
      />

      {summary.hasMailbox && (
        <section aria-labelledby="today-title" className="flex flex-col gap-3">
          <h2 id="today-title" className="text-lg text-text">
            Today
          </h2>
          <div className="flex flex-col gap-3 rounded-md bg-surface-1 p-6 shadow-raised">
            <p className="text-sm text-text">
              You&rsquo;ve sent {summary.sentToday}{" "}
              <Tooltip content={limitHelp}>
                <span
                  tabIndex={0}
                  className="focus-ring cursor-help rounded-sm underline decoration-faint decoration-dotted underline-offset-4"
                >
                  of {summary.capToday}
                </span>
              </Tooltip>{" "}
              emails today.
            </p>
            <Meter value={summary.sentToday} max={summary.capToday} label="Sent today" />
            {summary.repliesLast7d > 0 && <p className="text-sm text-muted">{people} replied this week.</p>}
          </div>
        </section>
      )}

      <section aria-labelledby="campaigns-title" className="flex flex-col gap-3">
        <h2 id="campaigns-title" className="text-lg text-text">
          Your campaigns
        </h2>
        <div className="rounded-md bg-surface-1 shadow-raised">
          {summary.live.length > 0 ? (
            <ul className="flex flex-col divide-y divide-border p-2">
              {summary.live.map((c) => (
                <CampaignRow key={c.id} campaign={c} now={now} />
              ))}
            </ul>
          ) : (
            <p className="p-6 text-sm text-muted">
              No campaigns running. When you start one, you&rsquo;ll see how it&rsquo;s going here.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/campaigns"
            className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-accent-text hover:underline"
          >
            See all campaigns
            <ArrowRight {...ICON} />
          </Link>
          {summary.live.length > 0 && <p className="text-xs text-faint">{IST_NOTE}</p>}
        </div>
      </section>

      {summary.hasMailbox ? (
        <MyGmailCard mailboxes={mailboxes} delegated={summary.delegated} />
      ) : (
        <NoMailboxCard email={user.email} isAdmin={user.role === "admin"} />
      )}
    </>
  );
}
