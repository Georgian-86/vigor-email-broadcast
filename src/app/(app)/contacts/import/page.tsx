import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/require";
import { getCampaign } from "@/lib/campaign/queries";
import { ImportFlow } from "./import-flow";

// Server actions on this page share its budget; the MX check is capped well inside it.
export const maxDuration = 60;

export const metadata = { title: "Import contacts" };

export default async function ImportContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string }>;
}) {
  const user = await requireUser();
  const { campaign } = await searchParams;
  // Adding to a live campaign: this batch gets its own CC and BCC, starting from the campaign's last.
  const camp = campaign ? await getCampaign(user.id, campaign) : null;
  const copies =
    camp && camp.status !== "draft" && camp.status !== "cancelled"
      ? { ...camp.copies, senderEmail: camp.mailbox.email || undefined }
      : undefined;
  return (
    <>
      <PageHeader
        title="Import contacts"
        description="Upload a CSV or XLSX of prospects. We check each address against your team's history and the suppression list before anything is saved."
      />
      <ImportFlow campaignId={campaign} copies={copies} />
    </>
  );
}
