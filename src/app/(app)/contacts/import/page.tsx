import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/require";
import { ImportFlow } from "./import-flow";

// Server actions on this page share its budget; the MX check is capped well inside it.
export const maxDuration = 60;

export const metadata = { title: "Import contacts" };

export default async function ImportContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string }>;
}) {
  await requireUser();
  const { campaign } = await searchParams;
  return (
    <>
      <PageHeader
        title="Import contacts"
        description="Upload a CSV or XLSX of prospects. We check each address against your team's history and the suppression list before anything is saved."
      />
      <ImportFlow campaignId={campaign} />
    </>
  );
}
