"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ICON } from "@/components/ui/icon";

/** Error state for every page in the app shell. Details stay in the server log. */
export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <Callout tone="danger" title="This page could not load">
        Something went wrong on our side. Nothing was changed. Try again, and if it keeps happening, tell your admin
        what you were doing.
      </Callout>
      <div>
        <Button icon={<RotateCcw {...ICON} />} onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
