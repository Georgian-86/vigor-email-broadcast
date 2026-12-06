"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Ban, Pause, Play } from "lucide-react";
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
  if (!live && status !== "paused" && !cancellable) return null;

  return (
    <div className="flex items-center gap-2">
      {live && (
        <Button icon={<Pause {...ICON} />} loading={busy === "pause"} onClick={() => act("pause")}>
          Pause
        </Button>
      )}
      {status === "paused" && (
        <Button variant="primary" icon={<Play {...ICON} />} loading={busy === "resume"} onClick={() => act("resume")}>
          Resume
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
            description={`Cancels ${queued} queued ${queued === 1 ? "email" : "emails"}. Emails already sent or drafted are not affected. This cannot be undone.`}
            confirmLabel="Cancel campaign"
            cancelLabel="Keep campaign"
            onConfirm={() => act("cancel")}
          />
        </AlertDialog>
      )}
    </div>
  );
}
