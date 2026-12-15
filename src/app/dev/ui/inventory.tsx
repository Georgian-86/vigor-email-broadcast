"use client";

import * as React from "react";
import { Download, FileText, Plus, Search, Send, Trash2, Upload, Users } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { QuotaCard } from "@/components/shell/quota-card";
import { AlertDialog, AlertDialogContent, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Disclosure } from "@/components/ui/disclosure";
import { Dropzone } from "@/components/ui/dropzone";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { ICON } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Meter } from "@/components/ui/meter";
import { OptionCards } from "@/components/ui/option-card";
import { GmailConnectionShort } from "@/components/gmail/gmail-status-line";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Stat, StatGroup } from "@/components/ui/stat";
import { StatusBadge } from "@/components/ui/status-badge";
import { Stepper } from "@/components/ui/stepper";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeletonRows,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";
import type { CampaignStatus, MailboxStatus, MessageStatus } from "@/lib/db/types";
import { MODE } from "@/lib/copy/plain";
import { cn } from "@/lib/utils";

const MESSAGE_STATUSES: MessageStatus[] = ["queued", "sending", "sent", "drafted", "failed", "cancelled", "unknown"];
const CAMPAIGN_STATUSES: CampaignStatus[] = ["draft", "scheduled", "running", "paused", "completed", "cancelled"];
const MAILBOX_STATUSES: MailboxStatus[] = ["warming", "active", "paused"];

// Clearly fictional agency prospects (design §6: no placeholder identities).
const ROWS = [
  { name: "Priya Raman", company: "Northfold Studio", email: "priya@northfold.example", sends: 3, status: "sent" as const },
  { name: "Tomás Ibarra", company: "Kestrel & Vane", email: "tomas@kestrelvane.example", sends: 1, status: "queued" as const },
  { name: "Hannah Lowe", company: "Brightwater Digital", email: "h.lowe@brightwater.example", sends: 2, status: "failed" as const },
];

const MAILBOXES = [
  { value: "maya", label: "maya.chen@vigorlaunchpad.example" },
  { value: "omar", label: "omar.haddad@vigorlaunchpad.example" },
  { value: "old", label: "archive@vigorlaunchpad.example", disabled: true },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`s-${title}`} className="flex flex-col gap-4">
      <h2 id={`s-${title}`} className="text-lg text-text">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid items-start gap-3 md:grid-cols-6">
      <p className="pt-2 text-xs text-faint md:col-span-1">{label}</p>
      <div className="flex flex-wrap items-center gap-3 md:col-span-5">{children}</div>
    </div>
  );
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-6 rounded-md bg-surface-1 p-6 shadow-raised", className)}>{children}</div>;
}

export function UiInventory() {
  const toast = useToast();
  const [mailbox, setMailbox] = React.useState<string>();
  const [mode, setMode] = React.useState<"send" | "draft">("send");

  return (
    <main className="mx-auto flex max-w-300 flex-col gap-12 px-4 py-8 md:px-8">
      <PageHeader
        title="UI inventory"
        description="Every component in every state, in the current theme. Development only."
        actions={<Badge tone="warning">Dev only</Badge>}
      />

      <Section title="Button">
        <Panel>
          <Row label="Variants">
            <Button variant="primary" icon={<Plus {...ICON} />}>New campaign</Button>
            <Button variant="secondary" icon={<Download {...ICON} />}>Export CSV</Button>
            <Button variant="ghost">Skip row</Button>
            <Button variant="danger" icon={<Trash2 {...ICON} />}>Delete template</Button>
          </Row>
          <Row label="Small">
            <Button size="sm" variant="primary">Schedule</Button>
            <Button size="sm">Send test</Button>
            <Button size="sm" variant="ghost">Cancel</Button>
            <Button size="sm" variant="danger">Remove</Button>
          </Row>
          <Row label="Focus-visible">
            <Button variant="secondary" data-testid="focus-demo">Pause campaign</Button>
          </Row>
          <Row label="Disabled">
            <Button variant="primary" disabled>Import 214 contacts</Button>
            <Button disabled>Send test</Button>
            <Button variant="ghost" disabled>Skip row</Button>
            <Button variant="danger" disabled>Cancel campaign</Button>
          </Row>
          <Row label="Loading">
            <Button variant="primary" loading icon={<Upload {...ICON} />}>Import 214 contacts</Button>
            <Button loading>Send test</Button>
          </Row>
          <Row label="Icon only">
            <Tooltip content="Search contacts">
              <Button variant="ghost" size="icon" aria-label="Search contacts" data-testid="tooltip-demo">
                <Search {...ICON} />
              </Button>
            </Tooltip>
            <Tooltip content="Add contact">
              <Button size="icon" aria-label="Add contact">
                <Plus {...ICON} />
              </Button>
            </Tooltip>
          </Row>
        </Panel>
      </Section>

      <Section title="Form controls">
        <Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Campaign name" hint="Only your team sees this.">
              <Input placeholder="Q1 agency founders" />
            </Field>
            <Field label="Reply-to name" optional>
              <Input defaultValue="Maya Chen" />
            </Field>
            <Field label="Daily cap" error="Daily cap must be between 1 and 100 for a single mailbox.">
              <Input defaultValue="140" inputMode="numeric" />
            </Field>
            <Field label="Mailbox">
              <Select options={MAILBOXES} value={mailbox} onValueChange={setMailbox} placeholder="Choose a mailbox" />
            </Field>
            <Field label="Sending mailbox" error="Choose the mailbox this campaign sends from.">
              <Select options={MAILBOXES} placeholder="Choose a mailbox" />
            </Field>
            <Field label="Time zone" hint="Set by the mailbox owner.">
              <Input defaultValue="America/New_York" readOnly />
            </Field>
            <Field label="Company domain">
              <Input defaultValue="vigorlaunchpad.example" disabled />
            </Field>
            <Field label="Mode">
              <Select options={MAILBOXES} placeholder="Choose a mailbox" disabled />
            </Field>
            <Field label="Opening line" hint="Use {{first_name}} for personalisation." className="md:col-span-2">
              <Textarea defaultValue={"Hi {{first_name}},\n\nI run outbound at Vigor and noticed {{company}} just opened a second studio."} />
            </Field>
          </div>
        </Panel>
      </Section>

      <Section title="Badge and StatusBadge">
        <Panel>
          <Row label="Tones">
            <Badge>Neutral</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="danger">Danger</Badge>
            <Badge tone="info">Info</Badge>
          </Row>
          <Row label="Message">
            {MESSAGE_STATUSES.map((s) => (
              <StatusBadge key={s} kind="message" status={s} />
            ))}
          </Row>
          <Row label="Campaign">
            {CAMPAIGN_STATUSES.map((s) => (
              <StatusBadge key={s} kind="campaign" status={s} />
            ))}
          </Row>
          <Row label="Mailbox">
            {MAILBOX_STATUSES.map((s) => (
              <StatusBadge key={s} kind="mailbox" status={s} />
            ))}
          </Row>
          <Row label="Connection">
            <GmailConnectionShort authMode="oauth" oauthStatus="connected" />
            <GmailConnectionShort authMode="oauth" oauthStatus="needs_reconnect" />
            <GmailConnectionShort authMode="oauth" oauthStatus={null} />
            <GmailConnectionShort authMode="dwd" oauthStatus={null} />
          </Row>
        </Panel>
      </Section>

      <Section title="Table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Email</TableHead>
              <TableHead numeric>Sends</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r, i) => (
              <TableRow key={r.email} selected={i === 1}>
                <TableCell>{r.name}</TableCell>
                <TableCell className="text-muted">{r.company}</TableCell>
                <TableCell mono>{r.email}</TableCell>
                <TableCell numeric>{r.sends}</TableCell>
                <TableCell>
                  <StatusBadge kind="message" status={r.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Table aria-label="Loading contacts">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead numeric>Sends</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSkeletonRows rows={3} columns={3} numeric={[2]} />
            </TableBody>
          </Table>
          <Table aria-label="No contacts">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead numeric>Sends</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableEmpty columns={3}>
                <EmptyState
                  className="py-8"
                  icon={<Users {...ICON} />}
                  title="No contacts yet"
                  description="Import a CSV or XLSX sheet to add prospects."
                />
              </TableEmpty>
            </TableBody>
          </Table>
        </div>
      </Section>

      <Section title="Stat and Meter">
        <StatGroup>
          <Stat label="Sent today" value="64" sub="of 100 today" />
          <Stat label="Replies" value="7" sub="in the last 7 days" />
          <Stat label="Bounce rate" value="—" loading />
        </StatGroup>
        <Panel>
          <Row label="Default">
            <Meter className="max-w-xs" value={64} max={100} label="Sent today" />
            <span className="tabular font-mono text-sm text-muted">64 / 100</span>
          </Row>
          <Row label="Warning">
            <Meter className="max-w-xs" value={86} max={100} label="Sent today" />
            <span className="tabular font-mono text-sm text-muted">86 / 100</span>
          </Row>
          <Row label="Danger">
            <Meter className="max-w-xs" value={100} max={100} label="Sent today" />
            <span className="tabular font-mono text-sm text-muted">100 / 100</span>
          </Row>
          <Row label="Paused">
            <Meter className="max-w-xs" value={31} max={70} label="Sent today" paused />
            <span className="tabular font-mono text-sm text-muted">31 / 70</span>
          </Row>
          <Row label="Progress, sending">
            <Meter className="max-w-xs" value={12} max={17} label="Campaign progress" tone="progress" state="active" />
            <span className="tabular font-mono text-sm text-muted">12 / 17</span>
          </Row>
          <Row label="Progress, finished">
            <Meter className="max-w-xs" value={17} max={17} label="Campaign progress" tone="progress" state="done" />
            <span className="tabular font-mono text-sm text-muted">17 / 17</span>
          </Row>
          <Row label="Progress, stopped">
            <Meter className="max-w-xs" value={9} max={17} label="Campaign progress" tone="progress" state="stopped" />
            <span className="tabular font-mono text-sm text-muted">9 / 17</span>
          </Row>
        </Panel>
      </Section>

      <Section title="Quota card">
        <div className="grid max-w-3xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuotaCard quota={null} />
          <QuotaCard quota={{ sent: 64, cap: 100, status: "active" }} />
          <QuotaCard
            quota={{ sent: 36, cap: 40, status: "warming", help: "Your Gmail is new to sending, so the daily limit grows each week." }}
          />
          <QuotaCard quota={{ sent: 12, cap: 70, status: "paused" }} />
        </div>
      </Section>

      <Section title="Disclosure">
        <Panel>
          <Disclosure summary="Show details">
            <p className="text-sm text-muted">Detail tables and exact times live here, out of the way.</p>
          </Disclosure>
          <Disclosure summary="Sending hours" defaultOpen>
            <p className="text-sm text-muted">Mon to Fri, 10:00 AM to 6:00 PM India time.</p>
          </Disclosure>
        </Panel>
      </Section>

      <Section title="OptionCard">
        <Panel>
          <OptionCards
            label="How to send"
            value={mode}
            onChange={setMode}
            options={[
              { value: "send", title: MODE.send.label, body: MODE.send.help, Icon: Send },
              { value: "draft", title: MODE.draft.label, body: MODE.draft.help, Icon: FileText },
            ]}
          />
        </Panel>
      </Section>

      <Section title="Stepper">
        <Panel>
          <Stepper
            steps={[
              { label: "Contacts", state: "complete" },
              { label: "Template", state: "complete" },
              { label: "Mode", state: "current" },
              { label: "Schedule", state: "upcoming" },
              { label: "Review", state: "upcoming" },
            ]}
          />
          <Stepper
            steps={[
              { label: "Contacts", state: "complete" },
              { label: "Template", state: "error" },
              { label: "Mode", state: "upcoming" },
              { label: "Schedule", state: "upcoming" },
              { label: "Review", state: "upcoming" },
            ]}
          />
        </Panel>
      </Section>

      <Section title="Tabs">
        <Panel>
          <Tabs defaultValue="new">
            <TabsList>
              <TabsTrigger value="new" count={214}>New</TabsTrigger>
              <TabsTrigger value="contacted" count={38}>Already contacted</TabsTrigger>
              <TabsTrigger value="suppressed" count={4}>Suppressed</TabsTrigger>
              <TabsTrigger value="invalid" count={0} disabled>Invalid</TabsTrigger>
            </TabsList>
            <TabsContent value="new" className="text-sm text-muted">214 contacts will be added to your list.</TabsContent>
            <TabsContent value="contacted" className="text-sm text-muted">38 contacts were emailed by your team before.</TabsContent>
            <TabsContent value="suppressed" className="text-sm text-muted">4 contacts unsubscribed or bounced.</TabsContent>
          </Tabs>
        </Panel>
      </Section>

      <Section title="Dropzone">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div data-testid="dropzone-idle">
            <Dropzone state={{ status: "idle" }} onFile={() => {}} accept=".csv,.xlsx" acceptLabel="CSV or XLSX" />
          </div>
          <div data-testid="dropzone-drag">
            <Dropzone state={{ status: "idle" }} onFile={() => {}} accept=".csv,.xlsx" acceptLabel="CSV or XLSX" />
          </div>
          <Dropzone
            state={{ status: "uploading", fileName: "agency-founders.csv", progress: 45 }}
            onFile={() => {}}
            accept=".csv,.xlsx"
            acceptLabel="CSV or XLSX"
          />
          <Dropzone
            state={{ status: "error", message: "agency-founders.xls is an old Excel file. Save as .xlsx or .csv." }}
            onFile={() => {}}
            accept=".csv,.xlsx"
            acceptLabel="CSV or XLSX"
          />
          <Dropzone
            state={{ status: "done", fileName: "agency-founders.csv", detail: "256 rows read. Review them below." }}
            onFile={() => {}}
            accept=".csv,.xlsx"
            acceptLabel="CSV or XLSX"
          />
          <div data-testid="dropzone-disabled">
            <Dropzone state={{ status: "idle" }} onFile={() => {}} accept=".csv,.xlsx" acceptLabel="CSV or XLSX" disabled />
          </div>
        </div>
      </Section>

      <Section title="Callout">
        <div className="flex flex-col gap-3">
          <Callout tone="info" title="Sending pauses outside the window">
            Emails queue overnight and resume at 09:30 (New York).
          </Callout>
          <Callout tone="warning" title="2 template warnings">
            The subject line is longer than 60 characters. &ldquo;Free&rdquo; can trigger spam filters.
          </Callout>
          <Callout tone="danger" title="Mailbox paused">
            3 bounced in the last 50 sends. Check the list, then resume from Admin → Mailboxes.
          </Callout>
        </div>
      </Section>

      <Section title="Empty state and Skeleton">
        <div className="grid gap-4 md:grid-cols-2">
          <Panel>
            <EmptyState
              className="py-6"
              icon={<Send {...ICON} />}
              title="No campaigns yet"
              description="Import a contact list and write a template to start your first campaign."
              action={<Button variant="primary">Import contacts</Button>}
            />
          </Panel>
          <Panel>
            <Row label="Text">
              <Skeleton variant="text" />
              <Skeleton variant="text" className="w-20" />
            </Row>
            <Row label="Row">
              <Skeleton variant="row" />
            </Row>
            <Row label="Stat">
              <Skeleton variant="stat" />
            </Row>
          </Panel>
        </div>
      </Section>

      <Section title="Overlays">
        <Panel>
          <Row label="Dialog">
            <Dialog>
              <DialogTrigger asChild>
                <Button>Rename campaign</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Rename campaign</DialogTitle>
                  <DialogDescription>Only your team sees campaign names.</DialogDescription>
                </DialogHeader>
                <Field label="Campaign name">
                  <Input defaultValue="Q1 agency founders" />
                </Field>
                <DialogFooter>
                  <Button>Cancel</Button>
                  <Button variant="primary">Save name</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Row>
          <Row label="Alert dialog">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="danger" data-testid="alert-demo">Cancel campaign</Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                title="Cancel this campaign?"
                description="Cancels 312 queued emails. Sent emails are not affected."
                confirmLabel="Cancel campaign"
                cancelLabel="Keep campaign"
                onConfirm={() => toast({ title: "Campaign cancelled", description: "312 queued emails will not be sent." })}
              />
            </AlertDialog>
          </Row>
          <Row label="Toast">
            <Button onClick={() => toast({ title: "Test email sent", description: "Check maya.chen@vigorlaunchpad.example." })}>
              Neutral toast
            </Button>
            <Button onClick={() => toast({ title: "Imported 214 contacts", tone: "success" })}>Success toast</Button>
            <Button
              onClick={() =>
                toast({ title: "Couldn't send test", description: "Gmail rejected the request. Try again in a minute.", tone: "danger" })
              }
            >
              Danger toast
            </Button>
          </Row>
        </Panel>
      </Section>
    </main>
  );
}
