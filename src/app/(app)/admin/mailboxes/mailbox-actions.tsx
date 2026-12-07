"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pause, Play, Plus, Send } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import type { MailboxAuthMode, MailboxStatus } from "@/lib/db/types";
import { addMailboxAction, setMailboxStatusAction, testMailboxAction } from "./actions";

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
          title: res.dryRun ? "Test passed in dry-run" : "Test message sent",
          description: res.dryRun
            ? "Sending is off here, so nothing reached Gmail. The message was built and checked."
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

const STATUS_OPTIONS = [
  { value: "warming", label: "Warming up" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
];

const AUTH_OPTIONS = [
  { value: "dwd", label: "Domain-wide delegation" },
  { value: "oauth", label: "Connect Gmail (owner)" },
];

export function AddMailboxDialog({
  owners,
  allowedDomain,
}: {
  owners: { id: string; email: string }[];
  allowedDomain: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [ownerId, setOwnerId] = React.useState("");
  const [status, setStatus] = React.useState<MailboxStatus>("warming");
  const [warmup, setWarmup] = React.useState("");
  const [authMode, setAuthMode] = React.useState<MailboxAuthMode>("dwd");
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
          title: "Mailbox added",
          description:
            authMode === "oauth"
              ? "Ask the owner to open Overview and choose Connect Gmail, then run a connection test."
              : "Run a connection test before its first campaign.",
          tone: "success",
        });
        setOpen(false);
        setEmail("");
        router.refresh();
      } else {
        setErrors(res.errors ?? {});
        if (!res.errors) setError(res.error ?? "Could not add the mailbox.");
      }
    } catch {
      setError("We could not add the mailbox. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" icon={<Plus {...ICON} />}>
          Add mailbox
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Add mailbox</DialogTitle>
            <DialogDescription>A Google Workspace mailbox the app may send from, owned by one rep.</DialogDescription>
          </DialogHeader>
          {error && (
            <Callout tone="danger" title="Not added">
              {error}
            </Callout>
          )}
          <Field label="Mailbox address" hint={`Must be on @${allowedDomain}.`} error={errors.email}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
          </Field>
          <Field label="Owner" hint="Only people who have signed in once appear here." error={errors.ownerId}>
            <Select
              value={ownerId}
              onValueChange={setOwnerId}
              placeholder="Choose an owner"
              options={owners.map((o) => ({ value: o.id, label: o.email }))}
            />
          </Field>
          <Field
            label="Auth"
            hint={
              authMode === "oauth"
                ? "The owner connects their own Gmail. Campaigns can send or create Gmail drafts; the app reads replies, bounces and unsubscribe requests."
                : "Uses the workspace's domain-wide delegation. No action needed from the owner."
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
            <Field label="Warm-up started" hint="Leave empty to start today." optional error={errors.warmupStartedOn}>
              <Input type="date" value={warmup} onChange={(e) => setWarmup(e.target.value)} />
            </Field>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button">Cancel</Button>
            </DialogClose>
            <Button type="submit" variant="primary" loading={busy}>
              Add mailbox
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Pause a mailbox, or resume a paused one. A reason is required and goes into the audit log.
 * Resuming after the circuit breaker tripped starts its count afresh.
 */
export function MailboxStatusDialog({
  id,
  email,
  status,
  pausedReason,
}: {
  id: string;
  email: string;
  status: MailboxStatus;
  pausedReason: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const paused = status === "paused";
  const breaker = paused && (pausedReason ?? "").startsWith("breaker:");
  const [open, setOpen] = React.useState(false);
  const [target, setTarget] = React.useState<MailboxStatus>(paused ? "warming" : "paused");
  const [reason, setReason] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const res = await setMailboxStatusAction(id, { status: target, reason });
      if (res.ok) {
        toast({ title: paused ? "Mailbox resumed" : "Mailbox paused", tone: "success" });
        setOpen(false);
        setReason("");
        router.refresh();
      } else {
        setErrors(res.errors ?? {});
        if (!res.errors) setError(res.error ?? "Could not change the status.");
      }
    } catch {
      setError("We could not change the status. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" icon={paused ? <Play {...ICON} /> : <Pause {...ICON} />}>
          {paused ? "Resume" : "Pause"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{paused ? "Resume mailbox" : "Pause mailbox"}</DialogTitle>
            <DialogDescription className="font-mono">{email}</DialogDescription>
          </DialogHeader>
          {breaker && (
            <Callout tone="warning" title="Paused by the bounce circuit breaker">
              Too many hard bounces. Remove or fix the bad list first. Resuming starts the bounce count afresh.
            </Callout>
          )}
          {error && (
            <Callout tone="danger" title="Not changed">
              {error}
            </Callout>
          )}
          {paused && (
            <Field label="Resume as" error={errors.status}>
              <Select
                value={target}
                onValueChange={(v) => setTarget(v as MailboxStatus)}
                options={STATUS_OPTIONS.filter((o) => o.value !== "paused")}
              />
            </Field>
          )}
          <Field label="Reason" hint="Recorded in the audit log. No email addresses." error={errors.reason}>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={300} />
          </Field>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button">Cancel</Button>
            </DialogClose>
            <Button type="submit" variant={paused ? "primary" : "danger"} loading={busy}>
              {paused ? "Resume mailbox" : "Pause mailbox"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
