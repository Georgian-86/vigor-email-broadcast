/**
 * Home's single next step (simple-UI Task 2): the first thing in this order that is not done yet.
 * Pure, so every branch is unit-tested; the card only renders what this returns.
 */
export type NextStepInput = {
  isAdmin: boolean;
  /** Owns a mailbox of any kind. */
  hasMailbox: boolean;
  /** An OAuth mailbox that still needs Connect (or Reconnect) Gmail. */
  gmail: "ok" | "not_connected" | "needs_reconnect";
  contacts: number;
  templates: number;
  draft: { id: string; name: string; hasTemplate: boolean; contacts: number } | null;
};

export type NextStep = {
  key: "add_gmail" | "ask_admin" | "connect_gmail" | "reconnect_gmail" | "contacts" | "template" | "draft" | "new";
  title: string;
  body: string;
  action: { label: string; href: string } | { label: string; connect: true; reconnect?: boolean } | null;
};

export function nextStep(i: NextStepInput): NextStep {
  if (!i.hasMailbox) {
    return i.isAdmin
      ? {
          key: "add_gmail",
          title: "Connect your Gmail",
          body: "Vigor sends from your own Gmail. Add it once and you're set.",
          action: { label: "Add my Gmail", href: "/admin/mailboxes" },
        }
      : {
          key: "ask_admin",
          title: "Ask an admin to add your Gmail",
          body: "Vigor sends from your own Gmail. An admin adds it for you, then you connect it here.",
          action: null,
        };
  }
  if (i.gmail === "needs_reconnect") {
    return {
      key: "reconnect_gmail",
      title: "Reconnect your Gmail",
      body: "Gmail signed us out. Reconnect so your emails can keep going out.",
      action: { label: "Reconnect Gmail", connect: true, reconnect: true },
    };
  }
  if (i.gmail === "not_connected") {
    return {
      key: "connect_gmail",
      title: "Connect your Gmail",
      body: "Vigor sends from your own Gmail. Connect it once so your emails can go out.",
      action: { label: "Connect Gmail", connect: true },
    };
  }
  if (i.contacts === 0) {
    return {
      key: "contacts",
      title: "Add the people you want to email",
      body: "Upload a spreadsheet with at least an email column.",
      action: { label: "Add contacts", href: "/contacts/import" },
    };
  }
  if (i.templates === 0) {
    return {
      key: "template",
      title: "Write your first email",
      body: "Write it once. Vigor fills in each person's name and company.",
      action: { label: "Write an email", href: "/templates/new" },
    };
  }
  if (i.draft) {
    const step = !i.draft.hasTemplate ? "email" : i.draft.contacts === 0 ? "people" : "review";
    return {
      key: "draft",
      title: `Finish “${i.draft.name}”`,
      body: "You started this campaign but haven't sent it yet.",
      action: { label: "Finish setting up", href: `/campaigns/new?id=${i.draft.id}&step=${step}` },
    };
  }
  return {
    key: "new",
    title: "Start a campaign",
    body: "Pick an email, choose who gets it, and Vigor sends it for you.",
    action: { label: "New campaign", href: "/campaigns/new" },
  };
}
