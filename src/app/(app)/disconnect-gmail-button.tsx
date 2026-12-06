"use client";

import * as React from "react";
import { Unlink } from "lucide-react";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ICON } from "@/components/ui/icon";

/** Confirms, then submits the unchanged form POST to /api/gmail/disconnect (Origin and session checked there). */
export function DisconnectGmailButton({ id, email, size }: { id: string; email: string; size?: "sm" | "md" }) {
  const form = React.useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action="/api/gmail/disconnect" method="post" className="inline">
      <input type="hidden" name="mailboxId" value={id} />
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button type="button" size={size} variant="ghost" icon={<Unlink {...ICON} />} aria-label={`Disconnect Gmail for ${email}`}>
            Disconnect
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent
          title="Disconnect Gmail?"
          description="Sending from this mailbox stops and Google access is revoked. Queued emails wait until you reconnect."
          confirmLabel="Disconnect"
          cancelLabel="Keep connected"
          onConfirm={() => form.current?.requestSubmit()}
        />
      </AlertDialog>
    </form>
  );
}
