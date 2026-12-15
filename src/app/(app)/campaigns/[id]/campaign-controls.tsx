"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ban, Pause, Play, UserPlus } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import type { CampaignStatus } from "@/lib/db/types";
import { cancelAction, pauseAction, resumeAction } from "../actions";

/** Pause / Resume and Cancel (AlertDialog with the consequence spelled out). */
export function CampaignControls({ id, status, queued }: { id: string; status: CampaignStatus; queued: number }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = React.useState<"pause" | "resume" | "cancel" | null>(null);

  async function act(kind: "pause" | "resume" | "cancel") {
    setBusy(kind);
    try {
      const res = await (kind === "pause" ? pauseAction(id) : kind === "resume" ? resumeAction(id) : cancelAction(id));
      if (!res.ok) {
        toast({ title: "Nothing changed", description: res.error, tone: "danger" });
        return;
      }
      const title =
        kind === "pause"
          ? "Campaign paused. Queued emails wait until you resume."
          : kind === "resume"
            ? "Campaign resumed"
            : `Campaign cancelled. ${"cancelled" in res ? res.cancelled : 0} queued emails will not be sent.`;
      toast({ title, tone: "success" });
      router.refresh();
    } catch {
      toast({ title: "Nothing changed", description: "Try again in a moment.", tone: "danger" });
    } finally {
      setBusy(null);
    }
  }

  const live = status === "scheduled" || status === "running";
  const cancellable = live || status === "paused" || status === "draft";
  // Task 13: a campaign is reusable; only a cancelled one takes no more contacts.
  const addable = status !== "cancelled";
  if (!live && status !== "paused" && !cancellable && !addable) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {addable && (
        <Button asChild variant={status === "paused" ? "secondary" : "primary"}>
          <Link href={status === "draft" ? `/campaigns/new?id=${id}` : `/campaigns/${id}/add`}>
            <UserPlus {...ICON} />
            Add people
          </Link>
        </Button>
      )}
      {live && (
        <Button icon={<Pause {...ICON} />} loading={busy === "pause"} onClick={() => act("pause")}>
          Pause sending
        </Button>
      )}
      {status === "paused" && (
        <Button variant="primary" icon={<Play {...ICON} />} loading={busy === "resume"} onClick={() => act("resume")}>
          Resume sending
        </Button>
      )}
      {cancellable && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" icon={<Ban {...ICON} />} loading={busy === "cancel"}>
              Cancel campaign
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent
            title="Cancel this campaign?"
            description={`The ${queued} ${queued === 1 ? "email" : "emails"} still waiting won't be sent. Emails already sent or saved as drafts stay as they are. This can't be undone.`}
            confirmLabel="Cancel campaign"
            cancelLabel="Keep campaign"
            onConfirm={() => act("cancel")}
          />
        </AlertDialog>
      )}
    </div>
  );
}
