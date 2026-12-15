"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import type { MailboxAuthMode, MailboxStatus } from "@/lib/db/types";
import { AUTH_MODE, MAILBOX_STATUS } from "@/lib/copy/plain";
import { addMailboxAction, changeAuthModeAction, testMailboxAction } from "./actions";

/** Runs the connection test and reports the readable result inline (the row stays put). */
export function TestMailboxButton({ id }: { id: string }) {
  const toast = useToast();
  const [busy, setBusy] = React.useState(false);
  async function run() {
    setBusy(true);
    try {
      const res = await testMailboxAction(id);
      if (res.ok)
        toast({
          title: res.dryRun ? "Test passed" : "Test message sent",
          description: res.dryRun
            ? "Test mode: the message was built and checked, but nothing was sent."
            : "Check the owner's inbox for “Vigor Outreach connection test”.",
          tone: "success",
        });
      else toast({ title: "Connection test failed", description: res.error, tone: "danger" });
    } catch {
      toast({ title: "Connection test failed", description: "Try again in a moment.", tone: "danger" });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button size="sm" icon={<Send {...ICON} />} loading={busy} onClick={run}>
      Test connection
    </Button>
  );
}

/**
 * Switches the row between "person connects their own Gmail" (OAuth) and "company-wide access"
 * (domain-wide delegation) after a confirm. The server
 * refuses OAuth -> DWD while Gmail is connected and the readable reason is shown in a toast.
 */
export function ChangeAuthModeButton({
  id,
  email,
  mode,
  activeCampaigns,
}: {
  id: string;
  email: string;
  mode: MailboxAuthMode;
  /** Scheduled or running campaigns on this mailbox (review I2). */
  activeCampaigns: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const to: MailboxAuthMode = mode === "oauth" ? "dwd" : "oauth";
  const toLabel = AUTH_MODE[to].switchTo;
  async function run() {
    setBusy(true);
    try {
      const res = await changeAuthModeAction(id, to);
      if (res.ok) {
        toast({
          title: "Connection method changed",
          description:
            to === "oauth"
              ? "The person now sees Connect Gmail on Home. Sending waits until they connect."
              : "This Gmail now sends through company-wide access. Run a connection test.",
          tone: "success",
        });
        setOpen(false);
        router.refresh();
      } else {
        toast({ title: "Connection method not changed", description: res.error, tone: "danger" });
      }
    } catch {
      toast({ title: "Connection method not changed", description: "Try again in a moment.", tone: "danger" });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
          icon={<ArrowLeftRight {...ICON} />}
          aria-label={`Change connection method for ${email}`}
        >
          Change connection method
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change connection method?</DialogTitle>
          <DialogDescription>
            Switch <span className="font-mono">{email}</span> to {AUTH_MODE[to].label}.{" "}
            {to === "oauth"
              ? "The person must then choose Connect Gmail on Home before anything sends."
              : "Disconnect their Gmail first. IT must have set up company-wide access for your domain."}
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-text">
          {activeCampaigns === 0
            ? "No scheduled or running campaigns use this Gmail."
            : `${activeCampaigns} scheduled or running ${activeCampaigns === 1 ? "campaign uses" : "campaigns use"} this Gmail.${
                to === "oauth" ? " Their emails wait until the person connects Gmail." : ""
              }`}
        </p>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Cancel</Button>
          </DialogClose>
          <Button type="button" variant="primary" loading={busy} onClick={run}>
            Switch to {toLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const STATUS_OPTIONS = (["warming", "active", "paused"] as const).map((value) => ({ value, label: MAILBOX_STATUS[value] }));

const AUTH_OPTIONS = (["oauth", "dwd"] as const).map((value) => ({ value, label: AUTH_MODE[value].label }));

export function AddMailboxDialog({ owners, allowedDomain }: { owners: { id: string; email: string }[]; allowedDomain: string }) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [ownerId, setOwnerId] = React.useState("");
  const [status, setStatus] = React.useState<MailboxStatus>("warming");
  const [warmup, setWarmup] = React.useState("");
  const [authMode, setAuthMode] = React.useState<MailboxAuthMode>("oauth");
  const [maxDaily, setMaxDaily] = React.useState("100");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const res = await addMailboxAction({
        email,
        ownerId,
        status,
        warmupStartedOn: warmup || null,
        authMode,
        maxDaily: maxDaily.trim() === "" ? Number.NaN : Number(maxDaily),
      });
      if (res.ok) {
        toast({
          title: "Gmail account added",
          description:
            authMode === "oauth"
              ? "Ask the person to open Home and choose Connect Gmail, then run a connection test."
              : "Run a connection test before its first campaign.",
          tone: "success",
        });
        setOpen(false);
        setEmail("");
        router.refresh();
      } else {
        setErrors(res.errors ?? {});
        if (!res.errors) setError(res.error ?? "Could not add the Gmail account.");
      }
    } catch {
      setError("We could not add the Gmail account. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" icon={<Plus {...ICON} />}>
          Add a Gmail account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Add a Gmail account</DialogTitle>
            <DialogDescription>A company Gmail that one person on your team sends from.</DialogDescription>
          </DialogHeader>
          {error && (
            <Callout tone="danger" title="Not added">
              {error}
            </Callout>
          )}
          <Field label="Gmail address" hint={`Must be on @${allowedDomain}.`} error={errors.email}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
          </Field>
          <Field label="Person" hint="Only people who have signed in once appear here." error={errors.ownerId}>
            <Select
              value={ownerId}
              onValueChange={setOwnerId}
              placeholder="Choose a person"
              options={owners.map((o) => ({ value: o.id, label: o.email }))}
            />
          </Field>
          <Field
            label="Connection method"
            hint={
              authMode === "oauth"
                ? "The person connects their own Gmail from Home. Nothing sends until they do."
                : "Uses the access IT set up for the whole company. The person doesn't need to do anything."
            }
            error={errors.authMode}
          >
            <Select value={authMode} onValueChange={(v) => setAuthMode(v as MailboxAuthMode)} options={AUTH_OPTIONS} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Status" error={errors.status}>
              <Select value={status} onValueChange={(v) => setStatus(v as MailboxStatus)} options={STATUS_OPTIONS} />
            </Field>
            <Field label="Daily limit" hint="1 to 100." error={errors.maxDaily}>
              <Input inputMode="numeric" value={maxDaily} onChange={(e) => setMaxDaily(e.target.value)} />
            </Field>
          </div>
          {status === "warming" && (
            <Field label="Build-up started" hint="Leave empty to start today." optional error={errors.warmupStartedOn}>
              <Input type="date" value={warmup} onChange={(e) => setWarmup(e.target.value)} />
            </Field>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button">Cancel</Button>
            </DialogClose>
            <Button type="submit" variant="primary" loading={busy}>
              Add Gmail account
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
