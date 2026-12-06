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
            <TableHead>Campaign</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="max-md:hidden">Mode</TableHead>
            <TableHead className="max-sm:hidden">Progress</TableHead>
            <TableHead className="max-lg:hidden">Starts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableSkeletonRows columns={5} />
        </TableBody>
      </Table>
    </>
  );
}
