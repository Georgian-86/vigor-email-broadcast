import { Download } from "lucide-react";
import { ICON } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** A ready-made sheet with the columns the import understands (public/sample-contacts.csv). */
export function SampleSheetLink({ children = "Download a sample sheet", className }: { children?: string; className?: string }) {
  return (
    <a
      href="/sample-contacts.csv"
      download
      className={cn(
        "focus-ring inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-accent-text hover:underline",
        className,
      )}
    >
      <Download {...ICON} />
      {children}
    </a>
  );
}
