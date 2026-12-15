import { PageHeader } from "@/components/shell/page-header";
import { requireUser } from "@/lib/auth/require";
import { ImportFlow } from "./import-flow";

// Server actions on this page share its budget; the MX check is capped well inside it.
export const maxDuration = 60;

export const metadata = { title: "Add contacts" };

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
        title="Add contacts"
        description="Upload a .csv or .xlsx file. We skip anyone on the do-not-email list or already emailed by your team."
      />
      <ImportFlow campaignId={campaign} />
    </>
  );
}
