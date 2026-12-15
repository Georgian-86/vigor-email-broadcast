import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/require";
import { ELIGIBLE_LIMIT, listAddableContacts } from "@/lib/campaign/draft";
import { getCampaign } from "@/lib/campaign/queries";
import { AddContactsForm } from "./add-contacts-form";

export const metadata = { title: "Add contacts" };

/** Task 13: add more contacts to an existing campaign (drafts use the wizard's contacts step). */
export default async function AddContactsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const camp = await getCampaign(user.id, id);
  if (!camp) notFound();
  if (camp.status === "draft") redirect(`/campaigns/new?id=${camp.id}`);
  if (camp.status === "cancelled") redirect(`/campaigns/${camp.id}`);
  const contacts = await listAddableContacts(user.id, camp.id);

  return (
    <>
      <PageHeader
        title={`Add contacts to ${camp.name}`}
        description="They get the campaign's template and are sent from the same mailbox, with the same pacing and window. Contacts already in it get a fresh email of their own."
      />
      <AddContactsForm
        campaignId={camp.id}
        campaignName={camp.name}
        contacts={contacts}
        limited={contacts.length >= ELIGIBLE_LIMIT}
        copies={camp.copies}
        senderEmail={camp.mailbox.email || undefined}
      />
    </>
  );
}
