import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableSkeletonRows } from "@/components/ui/table";

export default function Loading() {
  return (
    <>
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton variant="text" className="h-6 w-40" />
        <Skeleton variant="text" className="w-96 max-w-full" />
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead className="max-md:hidden">Subject</TableHead>
            <TableHead className="max-sm:hidden">Format</TableHead>
            <TableHead numeric className="max-sm:hidden">Campaigns</TableHead>
            <TableHead className="max-md:hidden">Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableSkeletonRows columns={5} />
        </TableBody>
      </Table>
    </>
  );
}
