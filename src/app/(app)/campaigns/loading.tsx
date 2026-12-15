import { Skeleton } from "@/components/ui/skeleton";

/** Matches the campaigns list (simple UI Task 6): rows of name, sentence and bar. */
export default function Loading() {
  return (
    <>
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton variant="text" className="h-6 w-40" />
        <Skeleton variant="text" className="w-96 max-w-full" />
      </div>
      <div className="flex flex-col divide-y divide-border rounded-md bg-surface-1 p-2 shadow-raised" aria-busy>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2 p-4">
            <Skeleton variant="text" className="h-5 w-56 max-w-full" />
            <Skeleton variant="text" className="w-80 max-w-full" />
            <Skeleton variant="text" className="h-1.5 w-full" />
          </div>
        ))}
      </div>
    </>
  );
}
